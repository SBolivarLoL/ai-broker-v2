# Validation record

Last reviewed against `main` commit `a2c477c`: 2026-09-06.

This file records reproducible confidence evidence. It does not convert paper-only code, a report endpoint, or a checklist into production approval.

## Portfolio briefing and 13F disclosure tests · 2026-11-16

- `bun test tests/http/briefing-disclosures.test.ts` verifies the app routes,
  partial filing coverage, filing-date and receipt cutoffs, option exclusion,
  an early-close session, matched raw IEX minute prices, modeled costs,
  isolation by actor, and idempotent registration. The migration fixtures
  cover upgrading and restoring paper test records.
- A public EDGAR smoke read four submissions each for Berkshire Hathaway and
  ARK Investment Management and recorded an isolated forward TSLA vs SPY
  trial for accession `0001104659-26-126785`. It exercised the actual SEC
  information-table parser and registration path. The price comparison was
  verified with controlled market-data fixtures. A completed session using
  credentialed Alpaca data is outstanding.
- The local Windows full check reproduced eight failures on untouched
  `402187b`: four temporary SQLite cleanup locks and four POSIX shell CLI
  tests. TypeScript, time taxonomy, and the focused broker evaluation
  passed locally.

## Kronos shadow scorecard

The Kronos scorecard regression tests exercise authenticated HTTP composition
in the test environment, completed-bar selection, immutable forecast writes,
late/future data rejection, outcome linkage, matched baselines and cost stress.
Run them with `bun test tests/strategies/model-evidence.test.ts`. Run the
collector's `probe` separately to check real public bars and pinned inference
without writing a forecast. Check actual collection with `report`.

## Indicator lookbacks

On 2026-12-25, Bun 1.2.15 passed all 23 tests in
`bun test tests/strategies/strategy-backtest.test.ts`. The lookback regression
exercises moving average, mean reversion and volatility filtering with missing
valid prices inside the window. It rejects reads beyond the needed prefix
or after the evaluation bar. The full `bun run check` passed 500 tests with
97.74% function and 97.50% line coverage on the reviewed modules.
The overlapping `bun run eval` suite passed 44 tests. These checks use fixtures.

## Current automated evidence

Final integration used Bun 1.2.15 and `bun install --frozen-lockfile`. The checks
below passed on 2026-09-06 against the code now merged at `a2c477c`; this final
reconciliation changes documentation only. The Bun, focused eval, and browser
layers overlap and must not be added as independent coverage. The September
remediation made no credentialed provider/model request or real order.

| Check              | Result on 2026-09-06                                                              | Scope                                                                                             |
| ------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `bun run check`    | Pass: 495 tests, 0 failures, 2,777 assertions across 100 files                     | DTO time-taxonomy inventory, strict TypeScript with unused-local checking for `backend/`, `tests/`, and `scripts/`, all Bun tests, and the coverage floor |
| `bun run eval`     | Pass: 44 tests, 0 failures, 197 assertions across 7 files                         | Broker safety, order state, security, agent grounding, and research trust boundaries              |
| `bun run test:browser` | Pass on 2026-09-06: 7 tests, 0 failures across 1 Playwright file              | Chromium keyboard/focus, table/error, research refresh/retry, independent period-request and superseded-symbol handling, destructive confirmation, closed-beta attachment, and packet-export wiring |
| `bun run coverage` | Pass: 97.82% functions, 97.46% lines against 95% function and 96% line thresholds | Mean coverage across imported deterministic TypeScript modules                                    |
| `bun audit`        | Pass: no known vulnerabilities                                                    | Locked dependency graph at audit time                                                             |
| `bun test tests/scripts/alpaca.test.ts` | Pass: 4 tests, 0 failures, 57 assertions | Bun dotenv parsing with spaces, credential mapping, forced paper mode, inherited-control stripping, missing credentials, blocked mutations, help/version without credentials, and child exit propagation |
| `bun test tests/integrations/alpaca-stream-control.test.ts tests/markets/stock-stream.test.ts tests/markets/service.test.ts tests/orders/runtime.test.ts tests/http/app.test.ts` | Pass on 2026-09-06: 71 tests, 0 failures, 603 assertions across 5 files | Exact Alpaca SDK 0.2.0 send/ping race containment, unrelated-error propagation, real-SDK authentication and resubscription after reconnect, shared stock subscriptions, stream and timer teardown, composed scheduler ownership, and idempotent start/stop/restart behavior without stale symbols |

Coverage is not application-wide. `scripts/check-coverage.ts` averages Bun's per-module results for deterministic modules and excludes route composition, runtime/provider/model orchestration, process startup, and the browser. Those boundaries are covered through direct contracts, targeted integration tests, or separate browser validation instead of the percentage gate. `tsconfig.json` includes `backend/`, `tests/`, `scripts/`, and `playwright.config.ts`, but static checking does not execute credentialed provider or paper-order smoke behavior.

The 2026-09-05 dependency review found 19 transitive advisories (7 high, 11 moderate, and 1 low) below the optional MCP dependency installed by `@openai/agents-core`. The application imports the Agents SDK for typed research and advisor flows but does not configure MCP, Hono, or Express directly. Exact package overrides keep the existing `@openai/agents` API while resolving `@hono/node-server`, `fast-uri`, `hono`, `ip-address`, and `qs` to patched releases; the resulting frozen lockfile passes `bun audit` with no known vulnerabilities.

The September order-price contracts exercise explicit symbol/feed selection, separate observation/retrieval times, the exact 60-second cutoff, invalid values/timestamps, future evidence, confirmation-time drift, missing basket-leg observations, durable receipt evidence, and pending-order valuation. Invalid market evidence returns `409 market_price_unavailable` with `refresh_preview` before broker mutation. Fixtures and in-memory SQLite only; no real order or provider request was performed.

The 2026-09-05 research-loading fixtures exercised the production browser scripts without provider or model calls. After a successful initial GDELT result, an explicit refresh failed only that provider; reactivating Research retried GDELT while retaining the other successful provider loads. A failed company-period request likewise retried only company market data after reactivation. A delayed SEC response remained renderable while a company-period request completed, and a separate delayed company response could not overwrite a newer MSFT selection.

## Historical live Alpaca and Strategy Lab evidence (2026-07-13)

The 2026-07-13 11:47 CEST review used the local ignored `.env` without printing a credential, account identifier, balance, position, order, or market price.

| Check | Result | What it establishes | What it does not establish |
| --- | --- | --- | --- |
| Configuration presence | `.env` exists; Alpaca key/secret, 32+-character `PREVIEW_SECRET`, SEC identity containing an email, and OpenAI key are configured | Required local values are present; FRED, BEA, Finnhub, OpenFIGI, and production vault keys remain optional/missing | Secret validity beyond the calls below, external terms approval, or a recoverable copy in Git |
| `bun run smoke:read` | Pass | Current paper account, position list, and open-order list are readable with the configured Alpaca credentials | Crypto order permission or mutation behavior |
| `/ready` through real Alpaca plus in-memory SQLite | HTTP 200, `status:"ready"`, `paper:true` | Preview, SEC identity, development security, and current paper-account readiness gates pass | Production proxy/vault readiness or long-running scheduler health |
| BTC/USD asset read | Active, crypto, tradable, and fractionable | The current Alpaca asset master exposes BTC/USD as an eligible paper-order symbol | That a specific future order will be accepted or filled |
| Seven-day BTC/USD historical probe | 168 `1Hour` bars, from `2026-07-06T10:00:00.000Z` through `2026-07-13T09:00:00.000Z`, source `Alpaca crypto historical bars`, feed `us` | Current real crypto history is reachable and non-empty | Completeness beyond the returned window, independent corroboration, or future availability |
| Real-data Strategy Lab flow with in-memory SQLite | Backtest HTTP 201 and persisted; linked shadow run HTTP 201; manual shadow tick HTTP 200; one current snapshot; decision `hold`; zero orders | The actual Alpaca history/snapshot path composes end to end with persistence and shadow evaluation without mock operator data | Paper approval, broker order submission, a profitable result, or a scheduled/long-duration run |

Those read-only checks resolved the earlier local “account unavailable” symptom at the time. They do not establish current credential validity or provider availability. No order was submitted. A credentialed strategy paper-order smoke remains deliberately unperformed because it is mutating and needs an explicit strategy, protocol, budget, and approval decision.

A separate deterministic probe compared sequential plugin evaluation with the fresh-plugin-per-runtime-tick boundary. For one controlled history, legacy `mean-reversion` and `breakout-momentum` each held target exposure `1` in sequential evaluation but returned `0` from a fresh instance at the same final bar. `time-sliced-accumulation` returned full target `1` on a first prospective evaluation over a 20-bar history with ten slices. `order-book-liquidity-scout` returned target `0` and `waiting for order-book liquidity snapshot` when given the same bar-only market context used by ordinary backtests. These are demonstrated behavioral gaps, not hypothetical risks.

The reconciliation slice adds ten focused service contracts plus direct
operations-handler and composed-application API coverage. They prove healthy
and degraded runs, account/position arithmetic, malformed values, same-time bar
revisions, 20-symbol/25-order bounds, newer versus ambiguous order evidence,
local recovery verification, overlap coalescing, sanitized unexpected-failure
events, GET reporting, POST execution, authorization-family placement, and
scheduler configuration. A separate order-runtime regression proves that a
stale REST snapshot rejected by the tracker also cannot update durable receipt
or strategy-order state.

The provider-contract slice adds 14 fixture-backed contracts and a versioned
manifest covering all 15 external governance source IDs. The committed payloads
exercise malformed values and envelopes, partial endpoint/series responses,
HTTP 429 handling, conflicting bar and FRED vintage revisions, SEC filing-date
cutoffs, UTC/DST timestamp boundaries, unsafe URLs, provider allow-lists,
entitlement fallback, and application-owned OpenAI output schemas. Integrity
checks require every case payload to exist, require a raw digest or an explicit
omission reason (but never both), distinguish live redactions from official-doc
and application contracts, and reject credential, email, and account-identity
fields. Private Alpaca state and licensed market/news values were not committed.

The retention slice adds three isolated SQLite service contracts plus direct
operations-handler and composed-application scheduler coverage. They prove
transactional bounded pruning, overlap coalescing, manual and scheduled durable
events, preview inventory, decision-linked and latest-active snapshot
protection, exact order-book compaction hashes and level counts, latest metric
protection, span/research-event expiry, provider-evidence parent/child lineage,
multi-run convergence, malformed-lineage rollback, sanitized failure evidence,
startup policy validation, GET/POST response shapes, and unavailable-service
handling. The tests use disposable databases; validation deliberately did not
run pruning against the real local `data/app.db`.

The company-research replay slice adds one deterministic verifier contract and
one direct API/SQLite contract. They prove canonical manifest creation, frozen
generated output and source persistence, zero provider/model replay requests,
schema/citation/numeric/safe-language/coverage recomputation, preserved runtime
metrics, unique source IDs, per-source payload hashes, run/symbol identity,
missing-run 404 behavior, and fail-closed 409 behavior for legacy artifacts.
Tests also re-hash deliberately changed source data, numeric output, and symbol
identity so the verifier—not only the outer digest comparison—rejects them. No
live OpenAI or provider request was made.

The research-provider coverage slice adds three focused builder contracts and
one direct GDELT route contract, and extends the existing SEC, macro, Finnhub,
and OpenFIGI route contracts. They prove complete and partial expected/received/
omitted counts for SEC filing/fact/trend/section/hash/time sets; required and
optional macro providers, indicators, five regime dimensions, sources, and
time; bounded GDELT query/publication/source evidence; Finnhub configuration,
three endpoint datasets, and time; and OpenFIGI query/mapping/candidate/source/
time evidence. Adapter regressions prove GDELT publication, Finnhub profile/
earnings/news, and OpenFIGI retrieval are not relabeled as provider observation.
Both changed browser scripts pass `node --check`.

The explicit time-taxonomy inventory extends the required canonical-evidence
constructor contract to a repository-level static gate. It currently finds 10
normalized exported DTO type literals and classifies 13 reviewed inputs, leaves,
persistence records, or taxonomy types; new unclassified time-bearing exports
and stale exceptions fail `bun run check`. Focused local-response contracts prove
trade-journal, decision-audit, operations, strategy-list, and stock-stream status
envelopes report unavailable provider retrieval without inventing observation or
publication time, and use one identical `asOf`, server-response field, and nested
server-response timestamp. Together with the provider and canonical-evidence
contracts, this closes the normalized DTO and browser-facing time inventory.

The closed-beta operator-workflow slice adds five deterministic packet/parser
contracts, one transactional persistence contract, one strategy-system
regression, and direct operations-handler and composed-application API
coverage. They prove bounded input parsing; a minimum 30-day, one-to-five-
participant window; newest-recorded correction selection; exact event-to-audit
hash membership and exact subject/kind/actor/timestamp/payload binding; in-window target, receipt, decision, review, authentication,
and drill evidence; explicit backup-export, restore, kill-switch, and incident-
response drill semantics; append-only incident resolution; orphan, duplicate,
pre-incident, malformed, future, undated, stale, and truncated evidence failure;
admin-only writes; operator reads; stable 400/404/409 behavior; and a versioned,
non-cacheable packet download. An ordinary backup or kill-switch event cannot
masquerade as a completed drill. The strongest local result is
`ready_for_external_review` with `externallyApproved:false`; these tests do not
prove a real participant beta, a performed drill, or external approval.

The volatility-targeted-trend slice adds a deterministic plugin/schema
regression and extends direct composed-application and maintained browser
contracts. The plugin test proves warm-up behavior, a one-complete-bar
volatility lag, low-volatility scaling, a hard exposure ceiling, bounded
upward exposure changes, immediate high-volatility reduction, and explicit
non-leverage thresholds. Direct API coverage proves strict invalid-parameter
rejection before provider work, stored-dataset execution without another
provider read, immutable direct backtest-to-shadow lineage, and fail-closed
409 responses at both paper-protocol and paper-approval routes. The runtime
repeats the shadow-only gate before paper drafting or account/broker work. The
browser contract verifies all new bounded fields and conservative presets.
These checks do not establish profitability, a suitable cross-timeframe target,
paper evidence, or promotion readiness.

The Donchian-ATR slice adds one deterministic plugin/schema regression, one
direct composed-application contract, and maintained browser assertions. The
plugin regression proves strict positive/coherent OHLC, completed-bar channel
and ATR inputs, exact ATR true ranges, identical sequential and isolated-tick
state reconstruction, a hard exposure cap, non-loosening trailing stops,
gap-through precedence, intrabar stop detection, and fail-closed malformed
OHLC. The direct API contract proves invalid configuration fails before a
provider call, a reviewed backtest can create an exact shadow run, and both
paper-protocol and paper-approval routes return 409. A deliberately malformed
persisted paper state is also blocked by the runtime with
`strategy_shadow_only` before any order attempt. The browser contract verifies
all four bounded controls and the conservative ATR/exposure preset. Backtest
target changes still execute at close: gap/open and intrabar-low evidence
identifies a stop condition but does not claim a fill at the opening or stop
price. These checks do not establish profitability, paper evidence, or
promotion readiness.

The regime-filtered-mean-reversion slice adds one deterministic plugin/schema
regression, one direct composed-application contract, and maintained browser
assertions. The plugin regression proves that trend return, realized
volatility, and average dollar volume all end one complete bar before the
current-close z-score; the decision bar's extreme volume cannot enter its own
liquidity filter. It separately proves compatible entry, incompatible-regime
exit, close-based stop loss, mean-threshold exit, exact maximum holding period,
minimum liquidity, missing-volume failure, a bounded exposure cap, and
identical sequential/isolated-tick state reconstruction. Direct API coverage
proves invalid holding configuration fails before provider work, exact reviewed
backtest-to-shadow lineage, 409 paper-protocol/approval responses, and a runtime
`strategy_shadow_only` block before any order attempt even when persisted state
is tampered into paper mode. The browser contract verifies the lagged regime,
liquidity, stop, holding, and conservative-preset controls. These checks do not
establish that the regime improves returns, paper evidence, or promotion
readiness.

The in-app browser rendered all five new labeled coverage regions through the
production Company Research workspace at 1280×720. SEC was complete; OpenFIGI
was partial because mapping evidence is retrieval-only; GDELT was partial and
fail-closed after an unavailable bounded query; Finnhub was partial with its
optional key absent; and macro was partial with required Treasury/BLS evidence
but optional FRED/BEA and two regime dimensions absent. Each panel rendered its
domain rows and conclusion impact before provider results, with no console
error. The pass used configured read-only account/provider access but made no
OpenAI request, order, policy, retention, or broker mutation.

## Repository review evidence (2026-09-06)

| Inventory     | Reviewed result                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Documentation | Nine tracked Markdown files: project guidance, onboarding, six product/architecture records under `docs/`, and one historical design-options index |
| TypeScript | 111 backend modules, 14 TypeScript operational/test-support scripts, 101 TypeScript files under `tests/`, and one Playwright configuration |
| Concentration | `backend/app.ts` 458 lines; `backend/persistence/store.ts` 999 lines; `strategy-backtest.ts` 1,543 lines; browser behavior split across nine assets |
| Persistence   | 15 migrations; 23 tables including migration history                                                                               |
| Governance    | 17 sources; 13 stored-output categories; every table assigned once                                                                 |
| Git baseline | `main`, `dev`, `origin/main`, and `origin/dev` reconciled at `a2c477c`; no open pull request at this documentation change start |

## Test-layer policy

- Unit tests own deterministic calculations, schemas, policy, normalization, evidence, strategy plugins, and DTO behavior.
- Regression tests preserve specific failures such as malformed bars, missing lot basis, stale evidence, blocked strategy submissions, and post-fill accounting.
- System tests compose portfolio and strategy functions with in-memory SQLite without browser automation.
- Direct API tests own common authorization, origin, body-size, JSON-object envelope parsing, malformed percent-encoding, status, schema, 404 and error-sanitization contracts without starting streams or a server port. The focused `tests/shared/http.test.ts tests/http/app.test.ts` run passed 48 tests and 444 expectations on 2026-09-05, including null, primitive, and array body rejection before order/backtest route work, malformed dataset-path encoding, valid encoded dataset lookup, and the existing sanitized dataset-provider failure. Broker-backed happy paths still need incremental route coverage.
- Provider contract tests own versioned fixture provenance/redaction integrity and adapter behavior for malformed, partial, throttled, revised, and timestamp-edge responses. Restricted live values remain outside the committed fixtures.
- Browser/computer-use validation is reserved for rendering, layout, accessibility, responsive behavior, and interaction wiring. It should not be used to populate or verify backend state that can be exercised through functions or HTTP.
- The maintained Playwright suite owns stable keyboard/focus interaction wiring against committed assets and isolated API fixtures. It does not claim backend, provider, entitlement, or broker behavior.
- Credentialed real-data checks own current provider/account reachability and end-to-end integration evidence. They remain explicit and read-only by default. Deterministic CI fixtures remain necessary for malformed, stale, throttled, rejected, and mutation-boundary coverage; they must never be described as an operator backtest or current provider evidence.

The Alpaca CLI boundary is covered by `bun test tests/scripts/alpaca.test.ts`
using a temporary working directory and fake `alpaca` executable. The fixture
loads the example SEC contact containing spaces through Bun's dotenv parser,
checks APCA-to-CLI credential mapping without retaining the APCA names in the
child environment, forces `ALPACA_LIVE_TRADE=false`, strips inherited profile
and debug controls, blocks `order submit` before invocation, permits help and
version without credentials, and propagates a diagnostic child's exit code.
No broker endpoint or real order was contacted; the installed CLI version
inspected locally for command help was 0.0.11.

## Confidence by area

| Area                        | Current confidence                                 | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Open gap                                                                                                                                  |
| --------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Risk and portfolio math     | High at module level                               | Unit, regression, portfolio system tests, and scheduled account/position reconciliation contracts                                                                                                                                                                                                                                                                                                                                                                                                           | No credentialed scheduled reconciliation over a long account history                                                                      |
| Order policy and signatures | High for modules and primary order routes          | Direct primary order, mutation, option action, strategy paper, concurrent-capacity, recovery, and terminal stream-update contracts                                                                                                                                                                                                                                                                                                                                                                          | Credentialed real broker drills remain opt-in                                                                                             |
| Strategy decisions          | High for deterministic modules; mixed for prospective equivalence | Strict configuration/default tests plus immutable versioned datasets, walk-forward/holdout evidence, trade metrics, uncertainty, comparison, paper policy, observability, replay, direct API tests, and the fresh real-data backtest-to-shadow check | No long paper cohort or credentialed strategy order; time-sliced accumulation, legacy mean reversion, breakout momentum, and the order-book scout have documented prospective/backtest mismatches |
| Persistence and audit       | Good for current schema                            | Ordered transactional migrations through 0016, legacy upgrade fixture, account-activity and disclosure-test provenance restore, immutable dataset/backtest constraints, persisted historical valuation/scenario/company-research replay, rollback/mismatch checks, serialized restore, hash chains, ledger, journal, policy, and export tests | No production-sized restore timing or closed-beta operations drill                                                                        |
| Provider normalization      | Good with recorded/redacted fixtures and targeted live reads | A versioned manifest covers all 15 external governance source IDs; contract tests execute malformed, partial, throttled, revised, and timestamp-edge payloads across Alpaca, SEC, official macro, GDELT, Finnhub, OpenFIGI, and application-owned OpenAI schemas. Every canonical-evidence constructor must explicitly declare all five time meanings, the five provider research reports expose calculation-level coverage, and the static DTO inventory rejects unclassified time-bearing exports | CI fixtures and one read-only browser pass cannot prove current entitlement or long-term provider stability; historical classification remains unavailable |
| Data governance and quality | Complete code inventory, selective enforcement, external review open | Unit and direct API tests cover 17 sources, 13 output categories, all 23 SQLite tables, references, terms URLs, fail-closed live-use decisions, provider-health status, actor-scoped strategy dataset quality stats, and transactional retention for named high-growth records with lineage protection | Internal classifications and the local retention policy are not legal or data-entitlement approval; durable records outside the named high-growth categories remain deliberately unpruned |
| Agents                      | Guardrails tested, runtime partially covered       | Output schemas, citation/numeric checks, counter-thesis, Q&A validation, canonical cited-plan snapshots, provider/model-free company-research reevaluation, deterministic replay hashes, and SQLite/API persistence | Live model/tool orchestration paths have lower coverage and require credentials                                                           |
| HTTP/API composition        | Moderate                                           | Dependency-injected `createApp`, in-memory SQLite, fake Alpaca, exact post-PDT account DTO, watchlist mutation/workspace contracts, common contracts, strategy lineage flow, primary order routes, recovery retry, scheduled/manual reconciliation reporting, and selected concurrency tests                                                                                                                                                                                                                     | Stream callbacks and secondary provider mutation paths remain incomplete                                                                  |
| Operational scripts         | Good static confidence                             | Standard TypeScript/CI check plus a regression assertion that `scripts/` remains included; bounded smoke commands exist                                                                                                                                                                                                                                                                                                                                                                                     | Most provider behavior requires credentials and is not executed in CI                                                                     |
| Browser UI                  | Maintained interaction plus targeted responsive rendering confidence | CI runs seven isolated Chromium tests for keyboard navigation/current-page semantics, order-table filtering, error live regions, volatility-targeted, Donchian-ATR, and regime-filtered mean-reversion fields/presets, destructive-dialog focus wrapping, Escape cancellation, focus restoration, danger styling, explicit confirmation, closed-beta evidence attachment, packet export, research retry after provider/chart failures, independent chart requests, and superseded-symbol responses. Headed passes cover Company Research, Strategy comparison, and the closed-beta review at desktop/mobile widths without page-level overflow | No maintained visual-regression suite; the CI fixtures validate browser wiring rather than backend/provider behavior |
| Production operations       | Audited local workflow plus fixture restore proof   | Readiness, backup export, incident packet, policy, auth, governance, append-only closed-beta review/packet contracts, exact audit linkage, and serialized restore tests                                                                                                                                                                                                                                                                                                                                       | No production-sized or real closed-beta restore drill, deployment, participant cohort, authenticated supporting artifacts, or external approval |

## Full documentation and repository audit

The 2026-07-13 operability review rechecked the affected documentation against
merged `main` at `5d7eb32`, traced every strategy through historical backtest,
current-data shadow, approval, and broker-submission boundaries, and added fresh
read-only provider evidence. The broader 2026-07-07 command, path, environment,
inventory, link, and architecture audit remains applicable where no code changed.

| File                          | Audit disposition                                                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                   | User's explicit subagent restriction is preserved; review baseline now names merged PR #123                                                  |
| `README.md`                   | Setup now separates Alpaca strategy requirements from SEC/OpenAI and names the known paper-capability gaps                                   |
| `docs/FEATURES.md`            | Implemented real-data/paper boundaries and code-enabled-versus-operational strategy limitations are explicit                                |
| `docs/STRATEGY_LAB.md`        | Adds the real-data boundary, all-strategy capability matrix, PR #123 explanation, enablement requirements, and corrected protocol example     |
| `docs/VALIDATION.md`          | Records credential presence safely, account/readiness/asset/history results, real-data backtest-to-shadow evidence, and reproduced mismatches |
| `docs/roadmap.md`             | Adds only unresolved prospective-equivalence and credentialed-smoke work; existing external gates remain open                                |
| `docs/architecture/README.md` | Documents bar-only backtests, fresh-plugin prospective ticks, and the state/data equivalence requirement                                     |
| `output/design-options/README.md` | Selected workstation, unimplemented alternative, and superseded light-system descriptions still match the three tracked image artifacts   |

Additional mechanical checks:

- All eight tracked Markdown files were enumerated and all 11 relative links
  resolve to tracked files or directories.
- Twenty-six unique external Markdown links were requested with redirects.
  Eighteen returned HTTP success. Alpaca options returned a rate limit; SEC and
  BLS rejected the automated audit client; Treasury returned a decompression
  error; and two FRED requests timed out. These are request-policy/network
  results, not evidence that the documented URLs are obsolete. The newly relied
  upon Alpaca paper, market-data, and crypto-order references were separately
  confirmed through current official documentation.
- All 15 `package.json` scripts are represented accurately by the command
  reference or documented as internal composition (`start`, `coverage`, and
  the checks they invoke included).
- `.env.example` covers every runtime/server setting. The remaining source-read
  variables are deliberate command flags: `SMOKE_ORDER`, `SMOKE_SIDE`,
  `SMOKE_SYMBOL`, `SEC_SYMBOL`, and `RESEARCH_EVAL_SYMBOLS`.
- Fresh inventory checks found 109 backend TypeScript modules, 13 TypeScript operational
  and browser-test-support scripts, 98 TypeScript files under `tests/`, one
  coverage-gate test under `scripts/`, one Playwright browser file, 15
  ordered migrations, 23 SQLite tables, 16 governance sources, and 12
  stored-output categories. Every
  table is assigned exactly once.
- Strategy API examples were checked against route methods, paths, status
  codes, parsing, and the direct in-memory API contracts.
- The data-quality service and `/api/operations/data-quality` route were
  checked with unit and direct API contracts for provider health, throttling,
  last-success timestamps, and immutable dataset freshness/completeness/
  integrity/revision stats.
- Canonical evidence, official macro evidence, and crypto Strategy Lab market
  DTOs were checked for explicit observation, publication, effective-period,
  retrieval, and server-response time provenance.
- Strategy dashboard v2 empty, partial/stale, and complete contracts were
  checked through deterministic builders and a direct API request backed by a
  real in-memory persisted run. Expected, received, omitted, freshness,
  missing-evidence, and conclusion-impact fields cover immutable lineage,
  decisions, traces, per-symbol snapshots, observation times, and conditional
  paper execution evidence; persisted market observation, local retrieval, and
  server response time remain distinct.
- Portfolio-question v2 partial-time and unresolved-citation contracts plus a
  complete portfolio-plan v2 proposal/review/action-authority contract were
  checked through deterministic builders. Direct injected API requests prove
  both versioned route shapes without a model or provider call, and the saved
  plan retains its quality, root time, and exact replay contract through a
  SQLite round trip. Typed-tool evidence records
  preserve proposal, review, and question phases; cited provider records report
  observation/publication/effective time where exposed and keep retrieval-only
  states consequential instead of relabeling retrieval as observation. The
  governance regression also binds persisted Advisor plans reciprocally to
  Alpaca paper-account, IEX, Benzinga, OpenAI, and local-derived sources.
  Three replay regressions prove recursive JSON canonicalization and stable
  hashes across object and input ordering, selection of only cited
  phase-specific proposal/review snapshots, exclusion of uncited tool output,
  and explicit `missing` versus `ambiguous` snapshot states. Simulation replay
  stores its exact policy authority while the model-visible tool payload remains
  unchanged; a repeated evidence ID in one live phase fails closed.
- SEC point-in-time trend tests prove that a later 10-K amendment cannot replace
  the record available at an earlier date and that post-cutoff annual,
  quarterly, and instant facts are excluded before metric selection. A cached
  provider-projection test removes later filing metadata and extracted sections,
  returns empty facts/trends when nothing eligible remains, preserves retrieval
  provenance, reports exact exclusion counts, and keeps historical SIC
  unavailable. Direct API contracts accept `asOf=YYYY-MM-DD`, pass the normalized
  date into the provider boundary, and reject impossible or future dates before
  any provider call. SEC filed dates have day—not intraday—precision.
- Historical comparable valuation tests prove that v3 requests use a bounded
  31-day IEX-only daily-bar window, discard bars after the requested day, and
  exclude SEC valuation observations filed later before input selection. The
  response preserves the selected bar observation, SEC publication/effective
  periods, exact excluded valuation-observation count, retrieval/response times, and unavailable
  historical-classification state. Replay tests verify the canonical outer
  manifest and every source payload, reject both ordinary tampering and a
  correctly re-hashed source dated after either cutoff, and return the stored
  report with `providerRequests:0`. A direct API/SQLite contract validates 201
  creation, normalized request arguments, null model metrics, stored replay
  hash, provider-free replay, 404 lookup, 409 integrity failure, and invalid-date
  rejection before provider work.
- Historical scenario tests prove that v3 uses `referencePrice`, preserves the
  parent filing and market cutoff, labels a historical IEX close instead of a
  current price, and recomputes all three ordered assumption cases from the
  stored parent row, canonical sources, original assumptions, and original
  calculation time. Re-hashed output tampering still fails deterministic
  recomputation. Direct API/SQLite contracts prove 201 child creation, exact
  parent-run and parent-hash lineage, null model metrics, provider-free replay,
  invalid-assumption rejection, 404 lookup, and 409 integrity failure.
- Official Treasury/BLS/FRED/BEA macro root, provider-coverage, indicator,
  canonical-evidence, research-tool, and direct API DTOs were checked for
  Treasury publication dates, FRED observation dates, BLS monthly and BEA
  quarterly effective periods, provider retrieval, and per-response server
  time. Raw cache hits preserve provider retrieval and evidence hashes while
  refreshing response time; providers completing at different times retain
  their own retrieval timestamps; unqueried, misconfigured, or failed providers
  expose null retrieval. Canonical evidence preserves an explicitly unavailable
  observation as null.
- Single-symbol quote responses were checked for explicit `observedAt:null`,
  retrieval, server-response, and normalized time-provenance fields when the
  provider helper exposes no event timestamp.
- `GET /api/account` was checked through direct and deterministic DTO contracts
  using the post-PDT Alpaca account shape. The public account payload exposes
  only equity, cash, `buyingPower`, currency, status, and normalized time
  provenance and does not depend on deprecated PDT or day-trading-buying-power
  fields. Account and position observations remain null because Alpaca's
  current-state responses expose no event timestamp; the retrieval and server
  response times remain distinct.
- `GET /api/account/activities` was checked through normalization, persistence,
  migration, serialized restore, direct route, and application contracts. Trade
  execution observation, provider record-creation publication, non-trade
  occurrence-or-settlement effective days, completed broker retrieval, 30-second
  cache reuse, and per-response server time remain separate. Pre-0015 rows expose
  null provenance until a later broker read returns them; no migration timestamp
  is substituted. Pure and direct contracts also prove exact expected,
  received, omitted, and freshness evidence; configured-bound truncation,
  unmatched sell basis, and unresolved corporate actions make FIFO P&L, basis,
  and replay impact explicitly partial.
- Managed orders and nested legs were checked to derive observation from the
  latest available broker `updatedAt`, `filledAt`, `submittedAt`, or `createdAt`
  timestamp while preserving local retrieval and server-response time. Direct
  order-list and cancel-all-preview paths use the same taxonomy. Tracker
  regressions prove older REST recovery cannot overwrite newer streamed state
  or its per-order receipt time.
- Market monitoring news, corporate-action, SEC alert, and route-root DTOs were
  checked for publication, effective-period, retrieval, and server-response
  time provenance; cached monitoring responses preserve provider retrieval time
  while refreshing server response time.
- Asset-search root/result DTOs were checked to keep unavailable provider
  observation explicit, preserve asset-master retrieval across the 15-minute
  cache, and refresh server response time without another provider read.
- Company-market root, company metadata, quote, session, derived-statistics,
  benchmark, bar, and news DTOs were checked for source-specific observation,
  publication, effective-window, retrieval, and server-response timestamps.
  Asset metadata leaves observation null because Alpaca exposes no per-record
  event time; quote/bar/clock observations and news publication remain distinct.
  Legacy browser compatibility fields are preserved.
- Portfolio-optimizer root, proposal, weight, coverage, input, and quality DTOs
  were checked through pure normalization and direct API contracts. Current
  account retrieval, IEX daily-bar observation/effective windows, market
  retrieval, and response time remain distinct. Exact duplicates are collapsed;
  malformed and conflicting bars are excluded; stale, future-dated, ineligible,
  and insufficient histories cannot enter proposals. Expected, received,
  omitted, rejected, freshness, and calculation-impact evidence stays visible.
  The response also states that IEX is a single-exchange feed rather than
  consolidated SIP market data.
- Portfolio-performance root, summary, 1D point, benchmark, current-position
  attribution, and quality DTOs were checked through pure and direct API
  contracts. Portfolio-history bucket observations/effective windows,
  portfolio retrieval, benchmark-bar observation/retrieval, position
  observation unavailability, and server response remain distinct. When no
  valid portfolio points exist, the benchmark is not queried and reports null
  retrieval rather than inheriting portfolio retrieval. Expected, received,
  omitted, observation coverage, missing inputs, and conclusion impact are
  explicit for portfolio history, aligned benchmark history, and current
  attribution positions.
- Portfolio-risk root, current account/position inputs, position-history and
  IEX-quote inputs, SPY benchmark, advanced-risk, liquidity, allocation,
  diversification, stress, and quality DTOs were checked through pure and
  direct API contracts. Current broker state keeps `observedAt:null`; bar and
  quote event times, historical effective windows, account retrieval, market
  retrieval, and server response remain distinct. The bounded historical reads
  report their actual SIP/IEX/delayed fallback, and partial evidence identifies
  expected, received, omitted, observation coverage, and conclusion impact
  without inventing observations or claiming one shared bar/quote age cutoff.
- Portfolio-exposure root, asset-class/SIC/factor aggregates, positions,
  provider inputs, sources, cache metadata, and quality DTOs were checked
  through pure, service, failure, malformed-data, cache-hit, non-equity, and
  direct API contracts. Current account/position observation stays null; IEX
  bar observations/effective windows/retrieval, SEC classification retrieval,
  cached external evidence, fresh current-state retrieval, and response time
  remain distinct. Rejected bars, failed/unqueried providers, unsupported
  position histories, and the 100-position bound remain explicit. Expected,
  received, omitted, observation coverage, and conclusion impact are exposed,
  including the point-in-time limitation of retrieval-time SEC SIC.
- Portfolio-scenario root, scenario, position, input, and quality DTOs were
  checked through pure and direct API contracts. Exposure observation,
  effective windows, retrieval, source/feed identity, and fresh response time
  remain distinct. Expected, received, upstream-omitted, and unmodeled position
  evaluations plus conclusion impact are explicit. Market history older than
  seven days, more than five minutes in the future, or without an observation
  time cannot enter the volatility shock; classification observation remains
  explicitly unavailable rather than inferred from retrieval.
- Constrained-rebalance root, summary, scale, tax, leg, projected-position,
  input, and quality DTOs were checked through pure and direct API contracts.
  Current account/position retrieval, rolling-order fill observations and
  effective window, activity retrieval/FIFO acquisition periods, policy update
  and retrieval, IEX latest-trade observation/retrieval, calculation time, and
  response time remain distinct. Stale, future-dated, unavailable, malformed,
  non-equity, and untradable target evidence fails closed; incomplete activity,
  tax-lot, or order evidence and its impact remain explicit.
- Mutation-origin regression coverage proves that blank or whitespace-only
  development `APP_ORIGIN` values use the actual request origin, accept a
  same-origin browser POST, and continue rejecting a cross-origin POST.
- Portfolio-snapshot current/history roots and account, position, risk,
  order-sync, source, input, and quality children were checked through pure,
  malformed-timestamp, legacy-fixture-shape, persistence, and direct API
  contracts. Modern rows preserve the persisted broker-read capture as
  retrieval while response time refreshes; current account/position observation
  remains null. Stream-event observation, unavailable stream receipt, REST
  recovery retrieval, UTC snapshot periods, and legacy/malformed coverage gaps
  remain distinct without changing the applied database schema. Collection and
  row quality expose exact omissions, original capture freshness, and replay or
  reconciliation impact without relabeling historical captures as current.
- Multi-asset index, FX, and crypto DTOs were checked for explicit provider
  observation, retrieval, and per-response server timestamps; the route cache
  preserves provider retrieval time while refreshing server response time.
- Market workspace root, watchlist, nested asset, discovery, session-guidance,
  and calendar DTOs were checked for explicit provider observation,
  effective-session periods, retrieval time, and per-response server
  timestamps. Watchlists use provider `updatedAt` as observation, asset
  metadata leaves observation null, collection retrieval is captured after all
  detail reads finish, and mutation responses preserve a separate response
  time. Discovery/calendar caches retain provider retrieval while refreshing
  server response time.
- GDELT media-signal root and article DTOs were checked for explicit
  publication, provider-retrieval, and per-response server timestamps; cached
  GDELT responses preserve provider retrieval time while refreshing server
  response time. Canonical media sources explicitly keep observation null, and
  the route quality contract exposes query, window, article-publication, source,
  omission, freshness, and no-event-inference impact.
- Finnhub root, endpoint, profile, earnings, news, and direct API DTOs were
  checked for explicit effective-period/publication, provider-retrieval, and
  per-response server timestamps. Cached endpoint data preserves provider
  retrieval while refreshing server response time, and missing/misconfigured
  keys expose `retrievedAt:null` because no provider request occurred. Canonical
  profile, earnings, and news sources keep observation null while retaining
  effective or publication time; route coverage distinguishes configuration,
  each endpoint dataset, source time, omissions, and SEC-authority impact.
- OpenFIGI root, selected/candidate instrument, canonical evidence, research
  projection, and direct API DTOs were checked for explicit provider-retrieval
  and per-response server timestamps. Cached mappings preserve provider
  retrieval and evidence content hashes while refreshing server response time.
  Mapping canonical evidence now explicitly keeps observation null; route
  coverage separates successful query, selected mapping, candidates, canonical
  sources, retrieval-only time, and cross-provider-join impact.
- SEC EDGAR classification, recent-filing, filing-evidence/section,
  company-facts-result, and material-alert DTOs were checked for applicable
  filing-date publication, report-date effective periods, provider retrieval,
  and per-response server timestamps. Cache hits preserve the original provider
  retrieval timestamp and extracted-content hashes; the SEC research route and
  comparable-valuation evidence preserve those adapter timestamps.
- Comparable and scenario valuation v3 roots, SEC/market/derived canonical
  sources, baselines, scenarios, and quality contracts were checked through
  pure and direct API tests. SEC filing publication and fundamental effective
  periods remain separate from SEC retrieval; the latest-price helper's missing
  provider timestamp stays `observedAt:null` while retrieval, local calculation,
  and response times remain explicit. Expected, received, omitted, freshness,
  missing-company/metric/output, and conclusion-impact evidence is preserved.
- Company-research v2 roots and quality contracts were checked through pure
  coverage tests and an injected direct API happy path. The contract counts all
  five required tools, four required and two supplemental evidence categories,
  cited claims, exactly grounded numeric metrics, and source records with
  observation/publication/effective time. Retrieval-only evidence stays
  consequential, report response time is separate, and SEC/news retrieval is
  explicitly not relabeled as provider observation. A separate replay contract
  canonicalizes the generated output, sources, metrics, identity, and evaluation
  time; verifies the manifest and each source payload; recomputes deterministic
  grounding and coverage with zero provider/model requests; and rejects missing,
  re-hashed source, output-metric, or symbol evidence through direct API and
  SQLite tests.
- Company-market route caching was checked to preserve cached provider
  retrieval time separately from per-response server time across the root
  snapshot, quote, bars, benchmark bars, and news entries.
- Option-chain and option-portfolio Greek DTOs were checked for explicit
  provider observation, retrieval, and per-response server timestamps; cached
  option-chain responses preserve provider retrieval time while refreshing
  server response time.

## Reproducible local gates

```sh
bun install --frozen-lockfile
bun run check
bun run eval
bun run coverage
bunx playwright install --only-shell chromium
bun run test:browser
bun audit
```

CI uses the Node 24-based `actions/checkout@v6`, pins Bun 1.2.15, installs dependencies plus Playwright's headless Chromium shell and required Linux libraries, and runs `bun run check`, `bun run eval`, and `bun run test:browser` on pushes and pull requests. Because `bun run check` invokes strict TypeScript with unused-local checking for `backend/`, `tests/`, `scripts/`, and the Playwright configuration plus `bun run coverage`, the static, coverage, and maintained browser-interaction checks are CI gates. Failed jobs retain Playwright screenshots/traces for seven days through `actions/upload-artifact@v5`; audit, live-provider smoke checks, and ad hoc headed rendering checks are not CI gates.

## Credentialed smoke checks

These commands exercise real external paper/read-only integrations and should be run deliberately from a configured environment:

```sh
bun run alpaca:doctor
bun run smoke:read
bun run smoke:sec
bun run smoke:macro
bun run smoke:gdelt
bun run smoke:finnhub
bun run smoke:openfigi
bun run smoke:comparables
bun run eval:research
```

This checkout has local Alpaca paper, SEC identity, and OpenAI credentials.
FRED, BEA, Finnhub, and OpenFIGI keys remain unconfigured. The complete
credentialed suite was not run; no availability claim is made for optional
key-gated providers or live OpenAI orchestration in this change.
`bun run smoke:comparables` now asserts the v3 schema, subject/peer evidence,
retrieval-only Alpaca price provenance, and calculation coverage while logging
only symbols, counts, statuses, and times rather than prices or fundamentals.
The script itself was not rerun; the same configured Alpaca/SEC endpoints were
exercised through the headed application pass recorded below.

The following read-only checks were run:

- A maintained 2026-07-13 Playwright 1.61.1 Chromium suite passed three tests
  against a loopback server that exposes only the nine committed frontend
  assets. Browser-level API routes use bounded in-test JSON fixtures. The suite
  activates Portfolio and Strategy Lab from focused navigation buttons, checks
  the single `aria-current="page"` state, changes the order filter through
  keyboard type-ahead, and verifies the resulting table status. It triggers a
  comparison validation error from the keyboard and verifies the visible live
  status without moving focus. It also selects volatility-targeted trend and
  verifies the lagged-volatility, per-bar target, exposure-ramp, hard-cap, and
  conservative-preset controls, then selects Donchian-ATR and verifies its
  channel, lagged ATR, stop-multiple, hard-cap, and conservative-preset
  controls. It then selects regime-filtered mean reversion and verifies lagged
  trend/volatility/liquidity, minimum dollar volume, stop, holding ceiling, and
  conservative-preset controls. A listed time-sliced run carries only the
  server-provided state-model readiness result; the suite verifies the visible
  `Shadow only` label, exact server reason, and disabled protocol/approval
  controls without a browser-maintained strategy list. The destructive kill-switch fixture verifies
  initial confirm focus, danger treatment, forward/reverse focus wrapping,
  Escape cancellation with zero mutation requests, trigger-focus restoration,
  and a second explicit keyboard confirmation before exactly one fixture POST.
  The closed-beta fixture opens the native review-details disclosure with the
  keyboard, then opens the supporting-record form, submits it through
  the shared confirmation dialog, verifies the exact bounded POST and rendered
  record, then downloads and verifies the versioned packet filename.
  The static server and fixtures read no `.env`, database, provider, account,
  or broker state; no real mutation or external request occurs.
- A 2026-07-13 headed in-app browser pass rendered the production closed-beta
  review against the configured local read-only server. At 1440×1000, all eight
  targets, four drill slots, the beta window, incidents, warnings, and four
  workflow forms rendered in three 380 CSS-pixel panels without page or card
  overflow. At 390×844 the panels and opened supporting-record form collapsed
  to one 330 CSS-pixel column while the document remained 390 pixels wide.
  Private values remained masked. The pass opened the form but did not submit
  a workflow record, resolve an incident, change policy, contact a broker for a
  mutation, or create execution authority.
- On 2026-07-12, the new reconciliation service ran once against the configured
  Alpaca paper account with an in-memory SQLite store. Account and IEX
  latest-versus-historical bar checks passed for three current symbols, no
  market symbols were omitted, there were no open orders to detail-check, and
  the run produced one completed event with zero discrepancy or recovery
  events. Output was restricted to schema/status/check/count/code fields; no
  credentials, balances, symbols, holdings, or order identifiers were logged.
  This proves one read-only endpoint-reconciliation sample, not long-running
  scheduled operation, a second-provider comparison, or entitlement approval.
- On 2026-07-11, `bun run alpaca:doctor` and `bun run smoke:read` passed against
  the configured paper account and data endpoints without creating or changing
  orders.
- The broker account/order, watchlist/workspace, asset-search, company-child,
  portfolio-performance, portfolio-risk, and portfolio-exposure time-provenance
  changes were validated with deterministic unit and direct API contracts. A 2026-07-11
  read-only portfolio-risk request through the real application boundary also
  returned HTTP 200 with `portfolio-risk-v2`, explicit unavailable current-state
  observation, IEX benchmark provenance, and a truthful `partial` quality state
  for provider quotes that were absent. Older provider-specific evidence below
  remains historical unless separately dated.
- A 2026-07-11 read-only portfolio-exposure request through the real application
  boundary returned HTTP 200 with `portfolio-exposure-v2`, explicit unavailable
  current-state observation, IEX benchmark/history provenance, normalized
  position evidence, no rejected bars, complete input coverage, and a
  fresh uncached response. No holdings or balances were written or logged.
- A 2026-07-11 portfolio-snapshot request used real paper-account reads with an
  in-memory SQLite store. It returned HTTP 200 with collection/current v2
  schemas, explicit unavailable account/position observation, preserved capture
  retrieval, unavailable unpersisted stream receipt, normalized history, and
  complete collection coverage. The temporary store was closed; no durable
  snapshot or order mutation occurred, and no account value was logged.
- A 2026-07-11 account-activity request used the real paper endpoint through the
  application boundary with in-memory SQLite. Two consecutive HTTP 200 responses
  returned `account-activities-v2`, complete time-provenance quality, normalized
  row time fields, stable broker retrieval across the 30-second cache, and fresh
  response times. Persisted temporary rows retained retrieval time; the store was
  closed, no account or order was mutated, and no activity details were logged.
- A 2026-07-11 portfolio-optimizer request used the real paper account and IEX
  history boundary with in-memory SQLite. It returned HTTP 200 with
  `portfolio-optimizer-v2`, complete source/time/coverage shapes, safe fresh
  histories for every used input, and normalized proposal/weight provenance.
  The temporary store was closed; no durable state or broker object was mutated,
  and no position, balance, symbol, history count, or proposal value was logged.
- A 2026-07-12 headed browser pass loaded the Portfolio workspace against the
  configured paper account, rendered `portfolio-scenarios-v2` as complete with
  separate input-retrieval/response times and per-card modeled-position counts,
  then submitted a held-symbol custom shock. The custom scenario rendered as a
  fourth card with 12/12 modeled evaluations. No broker order or live-trading
  action was created; the pass also exposed and verified the blank
  `APP_ORIGIN` same-origin regression above.
- A 2026-07-12 headed browser pass submitted a held-symbol target through the
  constrained planner against the configured paper account. The response used
  `portfolio-rebalance-plan-v2`, explicit IEX trade observation/retrieval,
  complete expected/received/freshness evidence, complete FIFO coverage, and a
  separate response time; the visible status and evidence lines rendered the
  same contract. The check created only the normal local plan-audit event and
  did not load a basket, preview an order, submit an order, or enable live
  trading. An initial pass also caught and fixed zero-filled broker orders being
  misclassified as malformed fills.
- A 2026-07-12 headed browser pass loaded the configured paper portfolio and
  rendered four labeled calculation-coverage regions for risk, exposure,
  snapshots, and performance. Each showed expected/received/omitted rows,
  observation or capture freshness, evaluation time, status, and conclusion
  impact. The real risk response visibly remained partial because two of three
  two-sided quotes were unavailable, while exposure, snapshot, and performance
  evidence were complete. The four panels produced no browser-console errors
  and no page-level horizontal overflow at 1440×1000 or 390×844. The pass was
  read-only: it created no basket, preview, order, policy mutation, or live
  trading authority.
- A second 2026-07-12 headed browser pass rendered the account-activity ledger
  coverage region against the configured paper account. It showed complete
  bounded history plus 29/29 stored activities, retrieval times, and provider
  time-taxonomy records with explicit FIFO interpretation impact. The region
  was labeled for assistive technology, produced no console errors, fit the
  desktop page, and after expanding the intentionally collapsed mobile ledger
  fit a 390×844 viewport with no page-level horizontal overflow. The read-only
  pass did not expose activity details in logs or create any broker, order,
  policy, or live-trading mutation.
- A 2026-07-12 headed browser pass loaded AAPL/MSFT comparable valuations and
  AAPL user-assumption scenarios through the configured read-only Alpaca/SEC
  boundary. The comparable panel showed 2/2 companies and 12/12 metrics; the
  scenario panel showed 3/3 assumption cases and outputs. Both correctly stayed
  partial because the latest-price helper returned retrieval time but no
  provider trade observation (0/2 and 0/1 price observations), and each panel
  explained the resulting freshness limitation. Both labeled regions rendered
  without console errors or page-level overflow at 390×844. No OpenAI run,
  broker mutation, order workflow, or live-trading authority was used, and no
  price or fundamental value was written to validation logs.
- A 2026-07-12 in-app headed browser pass loaded the production Company
  Research workspace through configured read-only local routes and rendered
  labeled Security identity, GDELT media signals, Finnhub enrichment, official
  macro context, and SEC EDGAR evidence coverage regions. The five panels
  contained 5, 4, 6, 6, and 6 evidence rows respectively, showed complete or
  partial status plus conclusion impact, and produced no console error. The
  selected OpenFIGI mapping correctly remained partial because its canonical
  source exposes retrieval rather than observation; unavailable GDELT remained
  partial and warned that missing coverage is not evidence of no event. The pass
  made no OpenAI request, order, policy, retention, or broker mutation.
- A 2026-07-12 headed browser pass rendered a local company-research v2 fixture
  through the production `renderResearch` path without submitting an OpenAI
  request. The labeled `Company research data coverage` region appeared before
  generated claims with all six expected/received/omitted rows, partial
  provider-time status, and both conclusion-impact messages. It produced no
  console errors; at 390×844 the panel was 330 CSS pixels wide, contained six
  rows, and the document remained exactly 390 pixels wide. Initial workspace
  loads were read-only; the pass created no order, policy, broker, or live-
  trading mutation.
- A 2026-07-12 headed browser pass rendered a local strategy-dashboard v2
  fixture through the production Strategy Lab view and `renderStrategyDashboard`
  path. The labeled `Strategy run data coverage` region appeared before the six
  existing run metrics with all nine expected/received/omitted rows, a partial
  status caused by one stale snapshot, and the resulting performance/promotion
  impact. It produced no console warnings or errors at 1200 CSS pixels; at
  390×844 the panel was 330 CSS pixels wide, retained all nine rows, and the
  document remained exactly 390 pixels wide. Every `/api/strategy/**` request
  was intercepted, so the pass could not tick, approve, pause, kill, review, or
  otherwise mutate a strategy run, paper order, broker object, policy, or live-
  trading authority; the initial workspace loads were read-only.
- A 2026-07-12 headed browser pass rendered comparison v2 through the production
  Strategy Lab against two locally persisted backtests created from one
  configured read-only Alpaca crypto dataset. Both 160-point equity-return and
  drawdown charts aligned, both experiment cards exposed walk-forward bands,
  holdout results, decision counts, and eight total promotion blockers, and the
  result region returned `aria-busy="false"`. At 1440×1000 the two charts and
  cards rendered side by side; at 768×1000 and 390×844 they collapsed to one
  column. The final mobile cards and charts were each 330 CSS pixels wide, with
  no page or result-region horizontal overflow; the browser console reported no
  errors. Dirty checkout provenance correctly made the artifacts non-rankable.
  The pass created only local dataset/backtest evidence and made no OpenAI,
  order, policy, broker-account, or live-trading mutation.
- A 2026-07-12 headed browser pass served the production browser assets locally
  and rendered intercepted portfolio-question v2 and portfolio-plan v2 fixtures
  through the real Advisor forms and `portfolio.js` render paths. The labeled
  `Portfolio Q&A data coverage` region appeared before the answer with five
  rows; `Guided rebalance data coverage` appeared before the plan summary and
  three independently reviewed ideas with eight rows. Both showed partial
  retrieval-only provider time and its conclusion impact, produced no console
  warnings or errors at 1200 CSS pixels, and at 390×844 were each 330 CSS
  pixels wide while the document remained exactly 390 pixels wide. Every API
  request was intercepted and no OpenAI, provider, account, broker, order,
  policy, journal, or live-trading mutation occurred.
- A 2026-07-10 read-only account-schema check returned HTTP 200, confirmed a
  usable `buying_power`, and confirmed that `pattern_day_trader`,
  `daytrade_count`, `last_daytrade_count`, `daytrading_buying_power`,
  `last_daytrading_buying_power`, and `bod_dtbp` were absent.
- A fresh 2026-07-12 `bun run smoke:read` pass completed account, position, and
  open-order reads against the configured Alpaca paper account without a
  broker mutation. This proves current read access, not order readiness or
  live-trading approval.
- A deliberate read-only crypto history check fetched 203 daily BTC/USD bars
  across three adjacent provider chunks spanning 2025-01-01 through 2025-07-20.
- A fresh 2026-07-12 `bun run smoke:sec` pass used the configured contact
  identity and returned AAPL filings, bounded 10-K/10-Q sections, eight
  financial-trend metrics, and material 8-K alerts with root and nested time
  provenance intact.
- A fresh 2026-07-12 `bun run smoke:macro` pass returned three Treasury and two
  BLS indicators while preserving explicit `missing_key` states with null
  retrieval for FRED and BEA.
- A fresh 2026-07-12 `bun run smoke:openfigi` pass anonymously mapped AAPL to
  canonical FIGI `BBG000B9XRY4` with one evidence record.
- A fresh 2026-07-12 `bun run smoke:finnhub` pass validated the configured
  `missing_key` contract without making a Finnhub request.
- GDELT returned a non-rate-limit temporary-unavailable response on 2026-07-12.
  The adapter failed closed with zero articles/evidence and warned that no
  absence of events may be inferred. The diagnostic now accepts either this
  explicit unavailable state or the existing explicit rate-limit state instead
  of incorrectly requiring every provider failure to be HTTP 429.

The isolated server/browser smoke used invalid placeholder broker credentials
and a separate temporary SQLite database. It verified `200 /health`, fail-closed
`503 /ready`, the browser shell and all eight mapped static assets,
provider-unavailable UI states, desktop and mobile workspace navigation, and a
clean browser console. It makes no live Alpaca claim and did not touch the
checkout's existing `data/app.db`.

The 2026-07-10 targeted UI pass used read-only Alpaca paper credentials and a
separate temporary SQLite database. It did not submit or mutate an order. It
rendered the implemented Strategy Lab at 1440×1000, 768×1000, and 390×844;
executed a persisted backtest to verify costs, trade/capacity metrics and
bootstrap uncertainty; loaded an AAPL option chain to verify the 120-contract
display cap and explicit 152/152 quote, 0/152 IV, and 0/152 Greek coverage; and
verified the global data-health drawer. The destructive confirmation was
opened without confirmation, kept Tab focus inside the dialog, closed on
Escape, and restored focus to the trigger. The console reported zero errors
and warnings.

The paper-order smoke test mutates only the Alpaca paper account and requires explicit opt-in:

```sh
SMOKE_ORDER=paper-confirm bun run smoke:order
SMOKE_ORDER=paper-confirm SMOKE_SIDE=sell SMOKE_SYMBOL=<owned-symbol> bun run smoke:order
```

It uses an intentionally unreachable limit, looks up the exact client order ID, cancels the returned broker order in `finally`, and fails unless cancellation reconciles. It must never target a live client.

## Verified invariants

- Alpaca clients are constructed with `paper: true`; no live client is available.
- Agents have no order submission, cancellation, credential, shell, CLI, or raw HTTP tool.
- Actionable advisor ideas require unexpired simulation authority matching symbol, side, quantity, policy, portfolio state, and the reviewed plan.
- Order confirmation reloads relevant broker and market state and rejects invalid signatures, expiry, drift, capacity, exposure, turnover, or incomplete evidence.
- Local reservations and working broker orders consume projected capacity, preventing concurrent order stacking.
- Failed equity placement releases the pending submission and reservation so the same idempotency key can retry; released and expired reservation rows no longer strand capacity.
- Every order and Strategy Lab 409 now carries exact `code`, `retryable`, and `nextAction` fields. Direct application contracts cover state drift, protocol absence, unsupported strategy evidence, and a pending duplicate. A trader/admin read-only submission-status route returns 202 while the original idempotent mutation is pending and the exact stored response after completion without making a broker call.
- `strategy-paper-readiness-v1` is derived on the server and returned with listed runs. Pure and direct API contracts prove five allow-listed paper-capability strategies, seven fail-closed backtest/shadow strategies, unknown-capability rejection, protocol-required/ready/state-blocked transitions, and exact unsupported-strategy 409 payloads. The maintained browser fixture proves controls use this server result and disable protocol/approval for a state-model-blocked run.
- Concurrent standard equity submissions are serialized through SQLite reservation validation and cannot cross the rolling-turnover limit.
- Basket submissions reserve every leg before placement, persist complete or partial receipts, preserve HTTP 207 on replay, and do not expose raw broker failure text.
- Strategy paper orders require explicit run approval, a server-owned supported capability, and passing strategy-specific plus global operations policy.
- Strategy parameters are canonicalized through one strict per-strategy schema before backtests or saved runs; malformed or contradictory configuration fails closed.
- Walk-forward evaluation supports rolling and anchored out-of-sample modes, rejects malformed or overlapping regime slices, keeps candidate selection train-only, excludes final holdouts from fold selection, scores holdouts once with pre-holdout-selected parameters, and reports validation and holdout regime observations separately.
- Backtests emit deterministic `tradeMetrics` covering material simulated order count, position episodes, closed round trips, average holding time, gross/net returns, downside deviation, Sortino, Calmar, profit factor, hit rate, average win/loss, turnover, exposure, and capacity warnings; the direct API contract persists the shape.
- Backtests and walk-forward out-of-sample aggregates emit deterministic moving-block-bootstrap uncertainty evidence for total return and max drawdown, fail visibly as `insufficient_data` below 20 scored returns, and mark the range `not_rankable`; unit and direct API contracts cover the shape.
- Strategy execution replay emits deterministic friction calibration from paper receipt fill quality and order-book replay evidence, including fee/slippage/spread/latency evidence, partial/missed/missing-book rates, conservative recommended assumptions, user-override policy, and `insufficient_evidence` status below 20 replayed paper orders; unit and direct API contracts cover the shape.
- Backtest comparison v2 reports metric rows only with explicit compatibility checks for period, symbols, timeframe, dataset hash, friction model, baseline set, code/provider identity, and feed. Pure unit and direct API contracts cover compatible and incompatible cohorts, shared endpoint-preserving downsampling to at most 160 chart points, exact timestamp alignment, normalized full-sample and walk-forward uncertainty, final-holdout/leakage evidence, decision counts, and fail-closed promotion blockers.
- Paper strategy approval requires a pre-registered experiment protocol with versioned immutable history, frozen parameters, hypothesis, start/stop window, minimum observations, maximum budget, invalidation criteria, and review cadence. Direct API and unit contracts cover missing protocol rejection, version append behavior, budget binding, parameter drift rejection, and order blocking outside the protocol window.
- Strategy promotion review now emits deterministic `strategy-promotion-evidence-v1` with `pass` or `needs_evidence`; promotion to `completed` requires paper status, at least 30 paper days, enough recorded decisions, and at least 20 filled orders. Direct API and unit contracts cover early rejection and pass evidence attached to review history.
- BTC/ETH relative strength derives the opposite peer from the ordered symbol pair; an ambiguous `peerSymbol` override is rejected at both the schema and direct API boundaries.
- Comparable strategy records require an immutable matching backtest and record exact Git/dirty state, plugin/feature/policy versions, query window, provider/feed, and normalized input hashes. Legacy or dirty records cannot be ticked or approved.
- Missing or stale strategy data cannot pass by absence.
- Decision and strategy audit verification fails when a stored hash chain is inconsistent.
- Migration identity drift stops startup, failed migration DDL and history roll back together, the 0011 fixture upgrades through 0016 without inventing activity provenance, and serialized restores preserve account-activity time fields, disclosure test inputs, and both audit chains.
- Every current SQLite table belongs to exactly one stored-output category; every external source is blocked or requires external review for live use.
- Provider-health and stored-dataset quality reports expose local event and immutable dataset evidence, but do not imply entitlement approval or successful live provider probes.
- Canonical evidence, crypto Strategy Lab market DTOs, asset-search and single-symbol quote responses, account-activity root/row/summary/quality DTOs, market monitoring DTOs, company-market root/child DTOs, market workspace root/watchlist/asset/discovery/calendar DTOs, portfolio-performance, portfolio-risk, portfolio-exposure, portfolio-scenario, portfolio-rebalance, portfolio-snapshot root/child, and portfolio-optimizer root/proposal/weight/input/quality DTOs, option-chain and option-portfolio Greek DTOs, equity quote/bar stream DTOs, and multi-asset market DTOs preserve retrieval/server-response timestamps separately from provider observation/publication/effective timestamps; official macro evidence records effective periods for dated, monthly, quarterly, and market-session calendar observations.
- Production readiness rejects incomplete proxy, secret-vault, preview-secret, or SEC identity configuration.
- Plaintext vault values are not returned by vault API reads.

## Remaining release gates

The following are not validated and remain open in `roadmap.md`:

1. A timed production-sized restore and a closed-beta operations restore drill.
2. Point-in-time research datasets and long paper strategy evidence.
3. At least 30 days of measured paper closed-beta evidence with all eight targets passing.
4. External legal/compliance and data-entitlement review.
5. Separate live deployment architecture and review. Live trading remains unavailable.

## Documentation-change validation

Documentation-only changes require:

- Internal links and referenced files exist.
- Commands match `package.json`.
- Environment variables match source reads and `.env.example`.
- Test counts and coverage claims come from a fresh run.
- Provider and table changes remain consistent with the data-governance registry.
- Implemented, validated, and externally approved states are not conflated.
- No browser validation is required unless visible UI files changed.
