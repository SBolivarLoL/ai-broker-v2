import { expect, test } from "bun:test";
import { breakoutMomentumStrategy, btcEthRelativeStrengthStrategy, buildReturnUncertainty, buyAndHoldStrategy, cashStrategy, donchianAtrBreakoutStrategy, evaluateStrategyPlugin, meanReversionStrategy, movingAverageTrendStrategy, orderBookLiquidityScoutStrategy, parseStrategyParams, regimeFilteredMeanReversionStrategy, runBacktest, STRATEGY_IDS, strategyFromId, strategyPluginFromId, timeSlicedAccumulationStrategy, volatilityFilterStrategy, volatilityTargetedTrendStrategy, walkForwardWindows } from "../../backend/features/strategies/strategy-backtest";
import { strategySupportsPaperAutomation } from "../../backend/features/strategies/strategy-paper-readiness";

const bars = [
  { timestamp: "2026-01-01T00:00:00Z", close: 100 },
  { timestamp: "2026-01-02T00:00:00Z", close: 110 },
  { timestamp: "2026-01-03T00:00:00Z", close: 105 },
  { timestamp: "2026-01-04T00:00:00Z", close: 120 },
];

test("backtests cash and buy-and-hold baselines with costs", () => {
  const cash = runBacktest({ strategyId: "cash", bars, strategy: cashStrategy, initialCash: 1000 });
  expect(cash).toMatchObject({
    finalEquity: 1000,
    totalReturnPercent: 0,
    turnover: 0,
    exposureTimePercent: 0,
    tradeMetrics: {
      tradeCount: 0,
      positionEpisodeCount: 0,
      roundTripCount: 0,
      grossReturnPercent: 0,
      netReturnPercent: 0,
      hitRatePercent: null,
    },
    uncertainty: {
      status: "insufficient_data",
      method: "moving_block_bootstrap",
      sampleSize: 4,
      minimumSampleSize: 20,
      totalReturnPercent: null,
      maxDrawdownPercent: null,
      rankingUse: "not_rankable",
    },
  });

  const hold = runBacktest({ strategyId: "buy-and-hold", bars, strategy: buyAndHoldStrategy, initialCash: 1000, feeBps: 10, slippageBps: 0 });
  expect(hold.finalEquity).toBeCloseTo(1198.907947);
  expect(hold.totalCost).toBeCloseTo(1);
  expect(hold.turnoverPercent).toBeCloseTo(100.1001);
  expect(hold.maxDrawdownPercent).toBeGreaterThan(0);
  expect(hold.tradeMetrics).toMatchObject({
    tradeCount: 2,
    positionEpisodeCount: 1,
    roundTripCount: 0,
    hitRatePercent: null,
    netReturnPercent: hold.totalReturnPercent,
    turnoverPercent: hold.turnoverPercent,
    exposureTimePercent: 100,
    capacityWarnings: ["high_exposure_capacity_risk"],
  });
  expect(hold.tradeMetrics.grossReturnPercent).toBeGreaterThan(
    hold.tradeMetrics.netReturnPercent,
  );
  expect(hold.tradeMetrics.averageHoldingBars).toBe(4);
  expect(hold.tradeMetrics.averageHoldingDays).toBe(3);
});

test("backtest uncertainty ranges use deterministic moving-block bootstrap", () => {
  const trend = Array.from({ length: 30 }, (_, index) => ({
    timestamp: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
    close: 100 + index + (index % 5 === 0 ? -3 : 2),
  }));
  const result = runBacktest({
    strategyId: "buy-and-hold",
    bars: trend,
    strategy: buyAndHoldStrategy,
    initialCash: 1_000,
    feeBps: 0,
    slippageBps: 0,
  });

  expect(result.uncertainty).toMatchObject({
    status: "available",
    method: "moving_block_bootstrap",
    confidenceLevel: 0.9,
    lowerPercentile: 5,
    upperPercentile: 95,
    sampleSize: 30,
    minimumSampleSize: 20,
    resamples: 500,
    blockLength: 6,
    rankingUse: "not_rankable",
  });
  expect(result.uncertainty.totalReturnPercent?.pointEstimate).toBeCloseTo(
    result.totalReturnPercent,
  );
  expect(result.uncertainty.totalReturnPercent!.lowerPercentile).toBeLessThanOrEqual(
    result.uncertainty.totalReturnPercent!.median,
  );
  expect(result.uncertainty.totalReturnPercent!.median).toBeLessThanOrEqual(
    result.uncertainty.totalReturnPercent!.upperPercentile,
  );
  expect(result.uncertainty.maxDrawdownPercent?.pointEstimate).toBeCloseTo(
    result.maxDrawdownPercent,
  );

  expect(buildReturnUncertainty([0.01, -0.02])).toMatchObject({
    status: "insufficient_data",
    sampleSize: 2,
    blockLength: null,
    totalReturnPercent: null,
    maxDrawdownPercent: null,
  });
});

test("backtest strategy records decisions, features and bounded exposure", () => {
  const result = runBacktest({
    strategyId: "threshold",
    bars,
    initialCash: 1000,
    slippageBps: 0,
    strategy(history, index) {
      const price = history[index]!.close;
      return { targetExposure: price < 108 ? 2 : 0, reason: price < 108 ? "risk on" : "risk off", features: { price } };
    },
  });
  expect(result.points[0]).toMatchObject({ targetExposure: 1, reason: "risk on", features: { price: 100 } });
  expect(result.points[1]).toMatchObject({ targetExposure: 0, reason: "risk off" });
});

test("regression: backtest sorts valid bars and ignores malformed bars", () => {
  const result = runBacktest({
    strategyId: "data-hygiene",
    initialCash: 1_000,
    bars: [
      { timestamp: "not-a-date", close: 999 },
      { timestamp: "2026-01-03T00:00:00Z", close: 120 },
      { timestamp: "2026-01-01T00:00:00Z", close: 100 },
      { timestamp: "2026-01-02T00:00:00Z", close: -5 },
      { timestamp: "2026-01-02T00:00:00Z", close: 110 },
    ],
    strategy(history, index) {
      return { targetExposure: 0, reason: `bar-${index}`, features: { close: history[index]!.close } };
    },
  });

  expect(result.points.map(point => point.timestamp)).toEqual([
    "2026-01-01T00:00:00.000Z",
    "2026-01-02T00:00:00.000Z",
    "2026-01-03T00:00:00.000Z",
  ]);
  expect(result.points.map(point => point.features?.close)).toEqual([100, 110, 120]);
  expect(result).toMatchObject({ finalEquity: 1_000, turnover: 0 });
});

test("rejects invalid backtest inputs instead of producing metrics", () => {
  expect(() => runBacktest({ strategyId: "too-short", bars: [{ timestamp: "2026-01-01T00:00:00Z", close: 100 }], strategy: cashStrategy })).toThrow("At least two valid bars are required");
  expect(() => runBacktest({ strategyId: "bad-cash", bars, strategy: cashStrategy, initialCash: 0 })).toThrow("Invalid backtest assumptions");
  expect(() => runBacktest({ strategyId: "bad-costs", bars, strategy: cashStrategy, feeBps: -1 })).toThrow("Invalid backtest assumptions");
});

test("walk-forward windows split ordered samples without overlap inside a fold", () => {
  expect(walkForwardWindows([1, 2, 3, 4, 5, 6], 3, 1)).toEqual([
    { train: [1, 2, 3], test: [4], trainStart: 0, testStart: 3 },
    { train: [2, 3, 4], test: [5], trainStart: 1, testStart: 4 },
    { train: [3, 4, 5], test: [6], trainStart: 2, testStart: 5 },
  ]);
});

test("backtest evaluation warmup exposes history without scoring train bars", () => {
  const history = [100, 101, 102, 103, 104].map((close, index) => ({
    timestamp: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
    close,
  }));
  const result = runBacktest({
    strategyId: "moving-average-trend",
    bars: history,
    strategy: movingAverageTrendStrategy({ fast: 2, slow: 3 }),
    initialCash: 1_000,
    feeBps: 0,
    slippageBps: 0,
    evaluationStartIndex: 3,
  });
  expect(result.points).toHaveLength(2);
  expect(result.points[0]).toMatchObject({
    timestamp: "2026-01-04T00:00:00.000Z",
    features: { fastAverage: 102.5, slowAverage: 102 },
  });
  expect(() =>
    runBacktest({
      strategyId: "cash",
      bars: history,
      strategy: cashStrategy,
      evaluationStartIndex: 5,
    }),
  ).toThrow("evaluation start");
});

test("backtest trade metrics summarize episodes, downside risk and capacity warnings", () => {
  const choppyBars = [100, 110, 90, 90, 100, 95].map((close, index) => ({
    timestamp: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
    close,
  }));
  const result = runBacktest({
    strategyId: "episode-metrics",
    bars: choppyBars,
    initialCash: 1_000,
    feeBps: 0,
    slippageBps: 0,
    strategy(_history, index) {
      return {
        targetExposure: [1, 1, 0, 1, 1, 0][index]!,
        reason: "test exposure schedule",
      };
    },
  });

  expect(result.tradeMetrics).toMatchObject({
    tradeCount: 4,
    positionEpisodeCount: 2,
    roundTripCount: 2,
    hitRatePercent: 50,
    averageHoldingBars: 3,
    averageHoldingDays: 2,
    turnoverPercent: result.turnoverPercent,
    exposureTimePercent: result.exposureTimePercent,
    capacityWarnings: ["high_turnover_capacity_risk", "high_trade_frequency_capacity_risk"],
  });
  expect(result.tradeMetrics.averageWinPercent).toBeCloseTo(5.555555);
  expect(result.tradeMetrics.averageLossPercent).toBeCloseTo(-10);
  expect(result.tradeMetrics.profitFactor).toBeCloseTo(0.555555);
  expect(result.tradeMetrics.downsideDeviationPercent).toBeGreaterThan(0);
  expect(result.tradeMetrics.sortinoRatio).toBeLessThan(1);
  expect(result.tradeMetrics.calmarRatio).not.toBeNull();
});

test("time-sliced accumulation ramps exposure deterministically", () => {
  const result = runBacktest({ strategyId: "time-sliced-accumulation", bars, strategy: timeSlicedAccumulationStrategy({ slices: 4 }), initialCash: 1000, slippageBps: 0 });
  expect(result.points.map(point => point.targetExposure)).toEqual([0.25, 0.5, 0.75, 1]);
  expect(result.points[0]?.reason).toBe("scheduled accumulation");
});

test("moving-average trend waits for confirmation then follows the trend", () => {
  const trendBars = [1, 2, 3, 4, 5, 6].map((close, index) => ({ timestamp: `2026-01-0${index + 1}T00:00:00Z`, close }));
  const strategy = movingAverageTrendStrategy({ fast: 2, slow: 3 });
  const decisions = trendBars.map((_, index) => strategy(trendBars, index));
  expect(decisions.slice(0, 2).map(decision => decision.targetExposure)).toEqual([0, 0]);
  expect(decisions.at(-1)).toMatchObject({ targetExposure: 1, reason: "fast average above slow average" });
});

test("volatility-targeted trend uses lagged volatility and bounds exposure increases", () => {
  const trendBars = [100, 101, 102, 200, 201].map((close, index) => ({
    timestamp: `2026-01-0${index + 1}T00:00:00Z`,
    close,
  }));
  const strategy = volatilityTargetedTrendStrategy({
    fast: 2,
    slow: 3,
    volatilityLookback: 2,
    targetVolatilityPercent: 2,
    maxExposure: 0.8,
    maxExposureIncreasePerBar: 0.25,
  });
  const decisions = trendBars.map((_, index) => strategy(trendBars, index));

  expect(decisions[2]).toMatchObject({
    targetExposure: 0,
    reason: "waiting for trend and lagged volatility history",
  });
  expect(decisions[3]).toMatchObject({
    targetExposure: 0.25,
    reason: "volatility target constrained by exposure ramp",
    features: {
      rawTargetExposure: 0.8,
      turnoverLimited: 1,
      volatilityReturnCount: 2,
    },
    thresholds: {
      volatilityLagBars: 1,
      leverageAllowed: false,
      maxExposure: 0.8,
      maxExposureIncreasePerBar: 0.25,
    },
  });
  expect(decisions[3]?.features?.laggedRealizedVolatilityPercent).toBeLessThan(
    0.01,
  );
  expect(decisions[4]?.features?.laggedRealizedVolatilityPercent).toBeGreaterThan(
    50,
  );
  expect(decisions[4]!.targetExposure).toBeLessThan(0.1);
  expect(decisions.every((decision) => decision.targetExposure <= 0.8)).toBe(
    true,
  );
});

test("Donchian ATR breakout uses coherent OHLC, prior-bar signals, and gap-aware exits", () => {
  const breakoutBars = [
    { timestamp: "2026-01-01T00:00:00Z", open: 100, high: 101, low: 99, close: 100 },
    { timestamp: "2026-01-02T00:00:00Z", open: 100, high: 102, low: 99, close: 101 },
    { timestamp: "2026-01-03T00:00:00Z", open: 101, high: 103, low: 100, close: 102 },
    { timestamp: "2026-01-04T00:00:00Z", open: 103, high: 108, low: 102, close: 107 },
    { timestamp: "2026-01-05T00:00:00Z", open: 100, high: 101, low: 95, close: 98 },
  ];
  const params = {
    channelLookback: 2,
    atrLookback: 2,
    atrMultiple: 2,
    maxExposure: 0.7,
  };
  const strategy = donchianAtrBreakoutStrategy(params);
  const decisions = breakoutBars.map((_, index) => strategy(breakoutBars, index));

  expect(decisions[2]).toMatchObject({
    targetExposure: 0,
    reason: "waiting for coherent OHLC and lagged channel/ATR history",
  });
  expect(decisions[3]).toMatchObject({
    targetExposure: 0.7,
    reason: "close broke above the prior Donchian channel",
    features: {
      ohlcValid: 1,
      upperChannel: 103,
      laggedAtr: 3,
      atrObservationCount: 2,
      breakout: 1,
      stopLevel: 101,
    },
    thresholds: {
      channelLagBars: 1,
      atrLagBars: 1,
      ohlcRequired: true,
      stopPolicy: "non_loosening_trailing_atr",
      gapStopAssumption: "open_at_or_below_stop_detected_close_execution",
      execution: "close",
    },
  });
  expect(decisions[4]).toMatchObject({
    targetExposure: 0,
    reason: "gap opened through the lagged ATR stop",
    features: {
      activeBefore: 1,
      activeAfter: 0,
      gapThroughStop: 1,
      stopTouched: 1,
      stopLevel: 101,
    },
  });

  const isolated = donchianAtrBreakoutStrategy(params)(breakoutBars, 4);
  expect(isolated).toMatchObject({
    targetExposure: 0,
    reason: "gap opened through the lagged ATR stop",
    features: { stopLevel: 101 },
  });

  const trailingBars = breakoutBars.slice(0, 4).map((bar) => ({ ...bar }));
  trailingBars.push({
    timestamp: "2026-01-05T00:00:00Z",
    open: 106,
    high: 110,
    low: 105,
    close: 109,
  });
  trailingBars.push({
    timestamp: "2026-01-06T00:00:00Z",
    open: 103,
    high: 105,
    low: 100,
    close: 102,
  });
  const trailing = donchianAtrBreakoutStrategy(params);
  const trailingDecisions = trailingBars.map((_, index) =>
    trailing(trailingBars, index),
  );
  expect(trailingDecisions[4]).toMatchObject({
    targetExposure: 0.7,
    reason: "holding above the non-loosening ATR stop",
    features: { stopLevel: 101, trailingHigh: 110 },
  });
  expect(trailingDecisions[5]).toMatchObject({
    targetExposure: 0,
    reason: "intrabar low touched the lagged ATR stop",
    features: { gapThroughStop: 0, stopTouched: 1, stopLevel: 101 },
  });

  const widerDecisionBar = breakoutBars.map((bar) => ({ ...bar }));
  widerDecisionBar[3] = { ...widerDecisionBar[3]!, high: 150 };
  const wider = donchianAtrBreakoutStrategy(params)(widerDecisionBar, 3);
  expect(wider).toMatchObject({
    targetExposure: 0.7,
    features: { upperChannel: 103, laggedAtr: 3 },
  });

  const incoherent = breakoutBars.map((bar) => ({ ...bar }));
  incoherent[3] = { ...incoherent[3]!, low: 109 };
  expect(donchianAtrBreakoutStrategy(params)(incoherent, 3)).toMatchObject({
    targetExposure: 0,
    reason: "waiting for coherent OHLC and lagged channel/ATR history",
    features: { ohlcValid: 0 },
  });
  expect(donchianAtrBreakoutStrategy({ ...params, maxExposure: 0 })(breakoutBars, 3)).toMatchObject({
    targetExposure: 0,
    reason: "breakout confirmed but exposure cap is zero",
  });
});

test("regime-filtered mean reversion enforces lagged regime liquidity stop and holding controls", () => {
  const regimeBars = [100, 102, 104, 106, 90, 89, 88].map((close, index) => ({
    timestamp: `2026-02-0${index + 1}T00:00:00Z`,
    close,
    volume: index === 4 ? 1_000_000 : 10,
  }));
  const baseParams = {
    lookback: 3,
    entryZScore: -1,
    exitZScore: 0.5,
    trendLookback: 3,
    minimumTrendReturnPercent: 0,
    volatilityLookback: 2,
    minVolatilityPercent: 0,
    maxVolatilityPercent: 100,
    liquidityLookback: 2,
    minimumAverageDollarVolume: 500,
    stopLossPercent: 8,
    maxHoldingBars: 10,
    exposure: 0.6,
  };
  const strategy = regimeFilteredMeanReversionStrategy(baseParams);
  const decisions = regimeBars.map((_, index) => strategy(regimeBars, index));

  expect(decisions[3]).toMatchObject({
    targetExposure: 0,
    reason: "waiting for signal and lagged regime/liquidity history",
  });
  expect(decisions[4]).toMatchObject({
    targetExposure: 0.6,
    reason: "oversold signal entered inside the eligible regime",
    features: {
      laggedAverageDollarVolume: 1050,
      trendCompatible: 1,
      volatilityCompatible: 1,
      liquidityCompatible: 1,
      regimeEligible: 1,
      entered: 1,
      entryPrice: 90,
      stopPrice: 82.8,
      holdingBars: 1,
    },
    thresholds: {
      regimeLagBars: 1,
      regimeDefinition: "lagged_trend_return_and_volatility_range_and_average_dollar_volume",
      maxHoldingBars: 10,
      execution: "close",
    },
  });
  expect(decisions[4]!.features!.laggedTrendReturnPercent).toBeCloseTo(6);
  expect(decisions[4]!.features!.laggedVolatilityPercent).toBeGreaterThan(0);
  expect(decisions[4]!.features!.laggedVolatilityPercent).toBeLessThan(0.1);
  expect(decisions[5]).toMatchObject({
    targetExposure: 0,
    reason: "trend volatility or liquidity regime no longer compatible",
    features: { activeBefore: 1, regimeExit: 1 },
  });
  expect(regimeFilteredMeanReversionStrategy(baseParams)(regimeBars, 5)).toMatchObject({
    targetExposure: 0,
    reason: "trend volatility or liquidity regime no longer compatible",
  });

  const permissive = { ...baseParams, minimumTrendReturnPercent: -50 };
  const holdingStrategy = regimeFilteredMeanReversionStrategy({
    ...permissive,
    maxHoldingBars: 2,
  });
  const holdingDecisions = regimeBars.map((_, index) =>
    holdingStrategy(regimeBars, index),
  );
  expect(holdingDecisions[5]).toMatchObject({
    targetExposure: 0.6,
    reason: "holding oversold position inside the eligible regime",
    features: { holdingBars: 2 },
  });
  expect(holdingDecisions[6]).toMatchObject({
    targetExposure: 0,
    reason: "maximum holding period reached",
    features: { holdingLimitReached: 1 },
  });

  const stoppedBars = regimeBars.map((bar) => ({ ...bar }));
  stoppedBars[5] = { ...stoppedBars[5]!, close: 80 };
  expect(regimeFilteredMeanReversionStrategy(permissive)(stoppedBars, 5)).toMatchObject({
    targetExposure: 0,
    reason: "mean-reversion stop loss reached",
    features: { stopped: 1, stopPrice: 82.8 },
  });

  const revertedBars = regimeBars.map((bar) => ({ ...bar }));
  revertedBars[5] = { ...revertedBars[5]!, close: 100 };
  expect(regimeFilteredMeanReversionStrategy({
    ...permissive,
    exitZScore: 0,
  })(revertedBars, 5)).toMatchObject({
    targetExposure: 0,
    reason: "price reverted through the exit threshold",
    features: { meanExit: 1 },
  });

  expect(regimeFilteredMeanReversionStrategy({
    ...baseParams,
    minimumAverageDollarVolume: 2_000,
  })(regimeBars, 4)).toMatchObject({
    targetExposure: 0,
    reason: "trend volatility or liquidity regime is incompatible",
    features: { liquidityCompatible: 0, regimeEligible: 0 },
  });
  expect(regimeFilteredMeanReversionStrategy({
    ...baseParams,
    maxVolatilityPercent: 0.01,
  })(regimeBars, 4)).toMatchObject({
    targetExposure: 0,
    reason: "trend volatility or liquidity regime is incompatible",
    features: { volatilityCompatible: 0, regimeEligible: 0 },
  });
  const missingLiquidity = regimeBars.map((bar) => ({ ...bar }));
  missingLiquidity[3] = { ...missingLiquidity[3]!, volume: Number.NaN };
  expect(regimeFilteredMeanReversionStrategy(baseParams)(missingLiquidity, 4)).toMatchObject({
    targetExposure: 0,
    reason: "waiting for signal and lagged regime/liquidity history",
    features: { regimeReady: 0 },
  });
});

test("mean reversion enters on oversold z-score and exits near mean", () => {
  const reversionBars = [100, 100, 100, 90, 100].map((close, index) => ({ timestamp: `2026-01-0${index + 1}T00:00:00Z`, close }));
  const strategy = meanReversionStrategy({ lookback: 3, entryZScore: -1, exitZScore: -0.1 });
  const decisions = reversionBars.map((_, index) => strategy(reversionBars, index));
  expect(decisions[3]?.targetExposure).toBe(1);
  expect(decisions[4]?.targetExposure).toBe(0);
});

test("breakout momentum requires prior high and volume confirmation", () => {
  const breakoutBars = [
    { timestamp: "2026-01-01T00:00:00Z", high: 100, close: 95, volume: 100 },
    { timestamp: "2026-01-02T00:00:00Z", high: 101, close: 100, volume: 100 },
    { timestamp: "2026-01-03T00:00:00Z", high: 102, close: 101, volume: 100 },
    { timestamp: "2026-01-04T00:00:00Z", high: 104, close: 103, volume: 220 },
    { timestamp: "2026-01-05T00:00:00Z", high: 104, close: 94, volume: 120 },
  ];
  const strategy = breakoutMomentumStrategy({ lookback: 3, volumeLookback: 3, volumeMultiple: 1.5, stopLossPercent: 5, exposure: 0.8 });
  const decisions = breakoutBars.map((_, index) => strategy(breakoutBars, index));
  expect(decisions[2]).toMatchObject({ targetExposure: 0, reason: "waiting for breakout history" });
  expect(decisions[3]).toMatchObject({ targetExposure: 0.8, reason: "breakout and volume confirmed", features: { priorHigh: 102, volumeRatio: 2.2 }, thresholds: { lookback: 3, volumeMultiple: 1.5 } });
  expect(decisions[4]).toMatchObject({ targetExposure: 0, reason: "breakout stop hit" });
});

test("volatility filter enters only when realized volatility is inside the configured band", () => {
  const calmBars = [100, 101, 102, 103].map((close, index) => ({ timestamp: `2026-01-0${index + 1}T00:00:00Z`, close }));
  const jumpyBars = [100, 120, 90, 130].map((close, index) => ({ timestamp: `2026-02-0${index + 1}T00:00:00Z`, close }));
  const calm = volatilityFilterStrategy({ lookback: 3, maxVolatilityPercent: 2, exposure: 0.6 });
  const jumpy = volatilityFilterStrategy({ lookback: 3, maxVolatilityPercent: 2, exposure: 0.6 });

  expect(calm(calmBars, 2)).toMatchObject({ targetExposure: 0, reason: "waiting for volatility history" });
  expect(calm(calmBars, 3)).toMatchObject({ targetExposure: 0.6, reason: "realized volatility inside risk band" });
  expect(jumpy(jumpyBars, 3)).toMatchObject({ targetExposure: 0, reason: "realized volatility outside risk band" });
});

test("BTC/ETH relative strength compares primary and peer returns", () => {
  const btcBars = [100, 105, 120].map((close, index) => ({ timestamp: `2026-01-0${index + 1}T00:00:00Z`, close }));
  const ethBars = [100, 102, 104].map((close, index) => ({ timestamp: `2026-01-0${index + 1}T00:00:00Z`, close }));
  const strategy = btcEthRelativeStrengthStrategy({ lookback: 2, minRelativeStrengthPercent: 5, exposure: 0.7 }, { histories: { "BTC/USD": btcBars, "ETH/USD": ethBars } }, "BTC/USD");

  const strong = strategy(btcBars, 2);
  expect(strong).toMatchObject({
    targetExposure: 0.7,
    reason: "primary crypto outperforming BTC/ETH peer",
    thresholds: { lookback: 2, minRelativeStrengthPercent: 5, primarySymbol: "BTC/USD", peerSymbol: "ETH/USD" },
  });
  expect(strong.features?.primaryReturnPercent).toBeCloseTo(20);
  expect(strong.features?.peerReturnPercent).toBeCloseTo(4);
  expect(strong.features?.relativeStrengthPercent).toBeCloseTo(16);

  const weak = btcEthRelativeStrengthStrategy({ lookback: 2, minRelativeStrengthPercent: 5 }, { histories: { "BTC/USD": ethBars, "ETH/USD": btcBars } }, "BTC/USD");
  expect(weak(ethBars, 2)).toMatchObject({ targetExposure: 0, reason: "BTC/ETH peer stronger or edge below threshold" });
});

test("order-book liquidity scout requires tight spread and visible depth", () => {
  const scoutBars = [{ timestamp: "2026-01-01T00:00:00Z", close: 100 }];
  const liquid = orderBookLiquidityScoutStrategy({ exposure: 0.5, maxSpreadBps: 250, minVisibleAskNotional: 100, minVisibleBidNotional: 100 }, {
    snapshots: {
      "BTC/USD": {
        payload: {
          orderbook: {
            bids: [{ p: 99, s: 2 }],
            asks: [{ p: 101, s: 2 }],
          },
        },
      },
    },
  }, "BTC/USD");
  expect(liquid(scoutBars, 0)).toMatchObject({
    targetExposure: 0.5,
    reason: "order-book liquidity meets scout thresholds",
    features: { bid: 99, ask: 101, visibleAskNotional: 202, visibleBidNotional: 198 },
  });

  const thin = orderBookLiquidityScoutStrategy({ minVisibleAskNotional: 1_000, minVisibleBidNotional: 100 }, {
    snapshots: { "BTC/USD": { payload: { orderbook: { b: [{ p: 99, s: 2 }], a: [{ p: 101, s: 2 }] } } } },
  }, "BTC/USD");
  expect(thin(scoutBars, 0)).toMatchObject({ targetExposure: 0, reason: "order-book liquidity below scout thresholds" });

  expect(orderBookLiquidityScoutStrategy({}, {}, "BTC/USD")(scoutBars, 0)).toMatchObject({ targetExposure: 0, reason: "waiting for order-book liquidity snapshot" });
});

test("strategy factory exposes the initial crypto strategy catalog", () => {
  expect(strategyFromId("time-sliced-accumulation", { slices: 2 })(bars, 0).targetExposure).toBe(0.5);
  expect(typeof strategyFromId("moving-average-trend", { fast: 2, slow: 3 })).toBe("function");
  expect(typeof strategyFromId("volatility-targeted-trend", { fast: 2, slow: 3, volatilityLookback: 2 })).toBe("function");
  expect(typeof strategyFromId("donchian-atr-breakout", { channelLookback: 2, atrLookback: 2 })).toBe("function");
  expect(typeof strategyFromId("regime-filtered-mean-reversion", { lookback: 3, trendLookback: 3, volatilityLookback: 2, liquidityLookback: 2 })).toBe("function");
  expect(typeof strategyFromId("mean-reversion", { lookback: 3 })).toBe("function");
  expect(typeof strategyFromId("breakout-momentum", { lookback: 3 })).toBe("function");
  expect(typeof strategyFromId("volatility-filter", { lookback: 3 })).toBe("function");
  expect(typeof strategyFromId("btc-eth-relative-strength", { lookback: 2 })).toBe("function");
  expect(typeof strategyFromId("order-book-liquidity-scout", { maxSpreadBps: 100 })).toBe("function");
  expect(() => strategyFromId("unknown")).toThrow("Unknown strategyId");
  expect(strategySupportsPaperAutomation("volatility-targeted-trend")).toBe(false);
  expect(strategySupportsPaperAutomation("donchian-atr-breakout")).toBe(false);
  expect(strategySupportsPaperAutomation("regime-filtered-mean-reversion")).toBe(false);
  expect(strategySupportsPaperAutomation("time-sliced-accumulation")).toBe(false);
  expect(strategySupportsPaperAutomation("breakout-momentum")).toBe(false);
  expect(strategySupportsPaperAutomation("mean-reversion")).toBe(false);
  expect(strategySupportsPaperAutomation("order-book-liquidity-scout")).toBe(false);
  expect(strategySupportsPaperAutomation("moving-average-trend")).toBe(true);
});

test("strategy configuration applies one canonical set of defaults", () => {
  expect(parseStrategyParams("cash")).toEqual({});
  expect(parseStrategyParams("time-sliced-accumulation")).toEqual({ slices: 10, maxExposure: 1 });
  expect(parseStrategyParams("moving-average-trend")).toEqual({ fast: 5, slow: 20, exposure: 1 });
  expect(parseStrategyParams("volatility-targeted-trend")).toEqual({ fast: 5, slow: 20, volatilityLookback: 20, targetVolatilityPercent: 2, maxExposure: 1, maxExposureIncreasePerBar: 0.25 });
  expect(parseStrategyParams("donchian-atr-breakout")).toEqual({ channelLookback: 20, atrLookback: 14, atrMultiple: 3, maxExposure: 1 });
  expect(parseStrategyParams("regime-filtered-mean-reversion")).toEqual({ lookback: 20, entryZScore: -2, exitZScore: -0.25, trendLookback: 50, minimumTrendReturnPercent: 0, volatilityLookback: 20, minVolatilityPercent: 0, maxVolatilityPercent: 6, liquidityLookback: 20, minimumAverageDollarVolume: 100_000, stopLossPercent: 8, maxHoldingBars: 50, exposure: 1 });
  expect(parseStrategyParams("mean-reversion")).toEqual({ lookback: 20, entryZScore: -2, exitZScore: -0.25, exposure: 1 });
  expect(parseStrategyParams("breakout-momentum", { lookback: 12 })).toEqual({ lookback: 12, volumeLookback: 12, volumeMultiple: 1.25, stopLossPercent: 8, exposure: 1 });
  expect(parseStrategyParams("volatility-filter")).toEqual({ lookback: 20, minVolatilityPercent: 0, maxVolatilityPercent: 6, exposure: 1 });
  expect(parseStrategyParams("btc-eth-relative-strength")).toEqual({ lookback: 20, minRelativeStrengthPercent: 0, exposure: 1 });
  expect(parseStrategyParams("order-book-liquidity-scout")).toEqual({ exposure: 1, maxSpreadBps: 100, minVisibleAskNotional: 500, minVisibleBidNotional: 500, maxDepthLevels: 25 });
  for (const strategyId of STRATEGY_IDS) expect(strategyPluginFromId(strategyId).id).toBe(strategyId);
});

test("strategy configuration rejects malformed and contradictory parameters", () => {
  expect(() => parseStrategyParams("cash", { exposure: 0 })).toThrow("Unrecognized key");
  expect(() => parseStrategyParams("moving-average-trend", { fast: "5", slow: 20 })).toThrow("expected number");
  expect(() => parseStrategyParams("moving-average-trend", { fast: 20, slow: 20 })).toThrow("slow must be greater than fast");
  expect(() => parseStrategyParams("volatility-targeted-trend", { maxExposureIncreasePerBar: 0 })).toThrow("Too small");
  expect(() => parseStrategyParams("volatility-targeted-trend", { maxExposure: 1.1 })).toThrow("Too big");
  expect(() => parseStrategyParams("donchian-atr-breakout", { channelLookback: 1 })).toThrow("Too small");
  expect(() => parseStrategyParams("donchian-atr-breakout", { atrMultiple: Number.POSITIVE_INFINITY })).toThrow("expected number");
  expect(() => parseStrategyParams("regime-filtered-mean-reversion", { entryZScore: 1, exitZScore: 0 })).toThrow("entryZScore must be less than exitZScore");
  expect(() => parseStrategyParams("regime-filtered-mean-reversion", { minVolatilityPercent: 5, maxVolatilityPercent: 4 })).toThrow("maxVolatilityPercent must be at least minVolatilityPercent");
  expect(() => parseStrategyParams("regime-filtered-mean-reversion", { maxHoldingBars: 0 })).toThrow("Too small");
  expect(() => parseStrategyParams("mean-reversion", { entryZScore: 0, exitZScore: -1 })).toThrow("entryZScore must be less than exitZScore");
  expect(() => parseStrategyParams("volatility-filter", { minVolatilityPercent: 10, maxVolatilityPercent: 5 })).toThrow("maxVolatilityPercent must be at least minVolatilityPercent");
  expect(() => parseStrategyParams("breakout-momentum", { volumeMultiple: Number.NaN })).toThrow("expected number");
  expect(() => parseStrategyParams("btc-eth-relative-strength", { peerSymbol: "BTC/USD" })).toThrow("Unrecognized key");
  expect(() => parseStrategyParams("order-book-liquidity-scout", { exposure: 1.1 })).toThrow("Too big");
  expect(() => parseStrategyParams("order-book-liquidity-scout", { maxDepthLevels: 101 })).toThrow("Too big");
  expect(() => parseStrategyParams("unknown", {})).toThrow("Unknown strategyId");
});

test("strategy plugins expose deterministic prepare features decide risk orders and attribution steps", () => {
  const trendBars = [1, 2, 3, 4].map((close, index) => ({ timestamp: `2026-01-0${index + 1}T00:00:00Z`, close }));
  const plugin = strategyPluginFromId("moving-average-trend", { fast: 2, slow: 3, exposure: 0.75 });
  const evaluation = evaluateStrategyPlugin(plugin, trendBars, trendBars.length - 1, "BTC/USD");

  expect(plugin).toMatchObject({ id: "moving-average-trend", version: "strategy-plugin-v1" });
  for (const step of ["prepare", "features", "decide", "riskAdjust", "orders", "attribution"] as const) expect(typeof plugin[step]).toBe("function");
  expect(evaluation).toMatchObject({
    targetExposure: 0.75,
    reason: "fast average above slow average",
    features: { fastAverage: 3.5, slowAverage: 3 },
    weights: { trend: 1 },
    thresholds: { fast: 2, slow: 3, exposure: 0.75 },
    risk: { allowed: true, rawTargetExposure: 0.75, riskAdjustedSignal: 0.75, reasons: [] },
    orders: [{ type: "target_exposure", targetExposure: 0.75 }],
    attribution: { windows: ["1h", "1d", "7d"], baselines: ["cash", "buy-and-hold"] },
  });
});

test("indicator lookbacks skip invalid closes without reading the whole prefix or future bars", () => {
  const inputs = [
    movingAverageTrendStrategy({ fast: 2, slow: 3 }),
    meanReversionStrategy({ lookback: 3 }),
    volatilityFilterStrategy({ lookback: 3 }),
  ];
  const history = [10, 20, 30, 40, 50, 60, NaN, -3, 70, 0, 80, 90].map((close, timestamp) => ({
    timestamp,
    get close() {
      if (timestamp < 4 || timestamp > 10) throw new Error("read outside the necessary history");
      return close;
    },
  }));
  const valid = [50, 60, 70, 80].map((close, timestamp) => ({ close, timestamp }));
  for (const strategy of inputs) {
    expect(strategy(history, 10).features).toEqual(strategy(valid, 3).features);
  }
});
