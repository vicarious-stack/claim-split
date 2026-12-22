# Claim Split: A Stellar receipt is not the whole caption

**Date:** 2026-12-22 UTC.
**Project:** Claim Split shows student exhibit reviewers which caption statements match a Stellar receipt, which conflict, and which the record cannot support.
**Scope:** One local browser application, Stellar Testnet only. Single Full Orbit open pool; non-financial education. Team: solo + AI.
**Budget (locked field 5):** $0 total; free-tier tools only; no paid API, RPC, dataset or hosting.
**Event deadline:** 2026-12-29T20:00:00Z. **Hard campaign cutoff:** 2026-12-22T22:54:35Z.
**Design approval:** Independently approved design presentation SHA-256 `e9146242e39bc77b616b842f4efab69ee2ff866550bdba13f0f696dbb4787809`. This written spec requires separate campaign approval before planning.
**Inputs:** [Locked campaign contract](../../autopilot/2026-12-22-campaign-contract.md), [approved Claim Split brief](../../idea-forge/2026-12-22-claim-split-brief.md), [event resource pack](../../resources/2026-12-16-stellar-hacks-full-orbit/event.md), [DoraHacks Details](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail).

### Kickoff constraints (verbatim)

```text
CONSTRAINTS: Stellar Testnet only, public read-only Horizon, TypeScript and Node at least 22.12; Stellar JavaScript SDK 17.4.0 if used, pin and verify in spec, hard deadline
2026-12-29T20:00:00Z, team =
solo + AI. Target track(s): single open pool, non-financial education. Must land the demo money shot. Out of scope: general text parsing, new transactions, wallet/signing, financial verification, funds, mainnet, externally hosted dependencies, real-world fact inference.
```

## Goal and boundaries

A reviewer facing a persuasive-looking receipt can separate what to keep, what to correct, and what needs different evidence. The product reviews one fixed fictional teaching caption. One click reads two exact public Stellar Testnet records and completes both checkable clauses together; a third, physical assertion shows what this source cannot establish. The caption is not testimony, and these pre-existing public records are attributed teaching inputs, not transactions created by Claim Split.

The cost is $0, with no paid or hosted application dependencies. The only live data dependency is the public, unauthenticated read-only Stellar Horizon Testnet API. No arbitrary caption parsing or form inputs; no wallet, private key, signing, faucet, funds, account signup, payments, settlement, asset or identity verification, new transaction, RPC, contract deployment, or mainnet. No real-world fact inference, event adjudication, identification of a person, or claim about who won or received anything. No demand, adoption, uptime, winning, deployment, organizer eligibility or submission claims.

## What the reviewer sees

- One page with **Claim Split**, **Stellar Testnet · Teaching example**, and “A receipt can support one sentence without proving the whole label.” A simple green-seal receipt illustration is captioned **Illustration, not evidence**. It is neither a captured receipt nor a pre-validated live result.
- Show all three rows on first render with **Not checked yet**. Provide one keyboard-operable **Check against Testnet** button. The transaction and operation rows have distinct, exact labeled links at all times; unavailable or unchecked links are references, not successful lookups.
- On activation, clear earlier verdicts and observed facts immediately, show **Checking Testnet…** and prevent concurrent activation while preserving keyboard focus. Use a polite status announcement and written result labels; color is secondary. At narrow widths stack the rows and wrap identifiers so all proof is readable. Content, illustration, CSS and script are local; no analytics, external fonts, embeds or trackers.
- After a usable pair, render the two factual results and the scope result together. A separate compact line identifies that these are **Live Stellar Testnet · Horizon** reads, and lists the full transaction hash, reported success status, exact operation ID and observed operation name/type. Do not show account, amount, fees, XDR, memo, or holdings.

| Fixed caption clause | Result on the observed valid pair | Reason on that pair | Exact link |
|---|---|---|---|
| The cited transaction succeeded. | **Matches** | The transaction reports `successful: true`. | [Transaction JSON](https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd) |
| The cited operation type was Set Options. | **Conflicts** | Horizon reports Create Account (`create_account`), not Set Options. | [Operation JSON](https://horizon-testnet.stellar.org/operations/27442934055964673) |
| A student received a physical prize. | **Outside this source** | A Testnet receipt cannot show whether a physical prize was handed over. Verify that separately. | No evidence link |

A valid linked transaction with `successful: false` conflicts with the first clause and its reason reports false. A supported, valid linked operation of `set_options` matches the second clause and its reason reports Set Options. Each field comparison is independent **after** both records validate. Do not hardcode the expected outcomes. The third row becomes **Outside this source** once the first check resolves, and remains outside on any success/failure; during a recheck this scope conclusion does not change. This label neither supports nor contradicts the claim.

## Components and application flow

**Stack:** Node.js **22.12.0 or later** with a compatible npm, strict TypeScript ESM, native Node HTTP/fetch/abort/test, and plain browser HTML/CSS/DOM. Use exact dev pins `typescript@5.9.3` and `@types/node@22.19.0` with a committed npm lockfile; `undici-types@6.21.0` is a dev-only transitive dependency locked by npm. No third-party runtime packages. The optional Stellar JavaScript SDK is not used, so its supplied 17.4.0 baseline is not an application dependency. No Stellar CLI or Soroban SDK needed.

One product with three testable boundaries: a pure fixed-caption evaluator, a fixed Horizon reader, and the loopback application (local server plus one page). The initial visit to `http://127.0.0.1:4173/` is local only. The browser click makes one same-origin GET to `/api/check`. Production implements that exact path with no user-supplied source parameters: the adapter fetches the two pinned HTTPS URLs below in parallel. A checked result is the limited typed verdict and observed allowlisted fields, never raw Horizon JSON; unavailable conveys only a stable, non-sensitive category. It is not a general proxy. Bind to loopback only, never a public interface, and do not expose a replay route, test mode, browser-facing network override, credentials, or a second source. Module-level dependency injection is available only to automated tests.

Each upstream fetch is GET-only, time-bounded by the same **12-second** deadline through body read and decoding; refuse redirects and request no-store. Send no credentials. The local check response is no-store; the browser uses no-store and a **15-second** deadline to bound a lost local response. No polling, auto-retry, frontend or server cache, background prefetch, storage or last-known verdict. After completion or failure the user may check again. If a check fails after an earlier success, the previous success must disappear; do not keep a green live badge or an old status behind an error.

## Live input and acceptance rules

| Record | Fixed URL | Consumed fields and constraints |
|---|---|---|
| Transaction | `https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd` | `hash` and `id`: strings, each exactly `034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd`. `successful`: Boolean. `operation_count`: number exactly `1` (fixed example). |
| Operation | `https://horizon-testnet.stellar.org/operations/27442934055964673` | `id`: string exactly `27442934055964673`. `transaction_hash`: string exactly the fixed and validated transaction hash. `transaction_successful`: Boolean, equal to `successful`. `type`: string in this lesson’s supported set `create_account` or `set_options`. |

Both upstream responses must be HTTP 200 with JSON objects; accept `application/json` and `application/hal+json` media types with optional parameters. Reject invalid JSON, null, arrays and wrong types. Do not coerce Boolean, count, hash or operation ID; the cited operation ID exceeds the JS safe integer range. Treat the pair as indivisible: valid operation type alone is not enough. Unconsumed fields, including `ledger` and `type_i`, do not enter the verdict. Ignore response-provided URLs and never render upstream text as markup. An unexpected but syntactically named operation type is unsupported by this fixed lesson, not a conflict with the exhibit claim.

The [transaction object documentation](https://developers.stellar.org/docs/data/apis/horizon/api-reference/resources/transactions/object) specifies the JSON transaction fields; the [single-operation endpoint](https://developers.stellar.org/docs/data/apis/horizon/api-reference/retrieve-an-operation) shows string operation IDs and exact-ID GET. Use the latter and observed wire shape here; the generic Operation Object page’s numeric ID differs from the dedicated route. Live observations on 2026-12-22 before architecture approval found both sources HTTP 200, transaction success true and one operation, the exact operation’s parent matching and type `create_account`. A separate HTTP 200 pair-control record, operation `27442934055976961`, also reported `create_account` but belongs to `bd0dee17e53be3b6b4d775f691523390e1993729441eaaa346d76559aaee62d4`. It belongs only in a negative test, never in production networking. These are source observations, not a built app or application timing measurement.

## Result and failure semantics

| Category | Trigger | Reviewer-facing text |
|---|---|---|
| No usable live response | Local response lost/invalid, upstream transport/DNS error, timeout, redirect, any non-200 status including 404/429/5xx | **Unavailable** on both factual rows. “Both Testnet records couldn’t be read right now. Check again.” |
| Malformed or unsupported record | Wrong media type, invalid JSON or object shape, missing/wrong-type consumed field or an operation type outside the supported set | **Unavailable** on both factual rows. “Testnet returned a record this example can’t read. No verdict was made.” |
| Unlinked or inconsistent records | Different exact ID/hash/parent (even with the expected operation type), an unexpected operation count for the fixed pair, or unequal Boolean statuses | **Unavailable** on both factual rows. “The returned records didn’t match the cited pair. No verdict was made.” |

Check response transport/HTTP conditions before JSON/shape, then compare typed linkages; if failures in both records compete, prioritize unusable response, then malformed/unsupported, then inconsistent linkage. Do not expose raw bodies or internals. All failure categories suppress observed facts and the live marker for both checkable clauses; the third row is still **Outside this source**, never made unavailable by a fetch. Retry only from the button. [Stellar Testnet can reset](https://developers.stellar.org/docs/networks); the source IDs are fixed, and there is no fixture/capture fallback in the product. If the live evidence is no longer usable, report that outcome honestly and do not claim the demo succeeded.

## Acceptance and delivery

1. **Clean build and start:** a clean checkout installs from lockfile, builds in strict mode, runs deterministic tests without external network access, and starts locally with one documented demo command after setup. The README includes `How to run`, the precise Testnet links and the reason an unavailable pair produces no factual verdict. No secret/env setup.
2. **Deterministic proof:** test both HTTP 200 and exact typed linkage for the good pair. Valid false and Set Options alternatives change the expected row, not the other row. Test unknown operation type, numeric operation ID, invalid JSON/shape/field types, incorrect transaction hash and ID, wrong operation ID with the correct parent, wrong parent with the exact operation ID, the observed same-type wrong-ID/wrong-parent control, unexpected count and inconsistent success flags. Inject transport, redirect, non-200, and timeout (including body stall). Tests inject locally; production configuration cannot select these responses.
3. **Actual browser proof:** in a clean app run, see unchecked states, activate the visible control once, and observe all three expected text labels, identity/status/type and both exact source links from the real two-record read. Check keyboard action/state, no duplicate concurrent click and clearing an earlier good result on an injected failing run. Use a deterministic browser-run negative with an injected checker and observe both factual rows Unavailable and scope unchanged; that simulated failure is explicitly test-only. A curl command, source response, fixture or asset mock is not browser proof. Any supported browser may be used; the cloud lead verified a working Chromium 141 through exact test-only `playwright-core@1.56.1` and `@sparticuz/chromium@141.0.0` in a separate install. That verified browser control only, not Claim Split, recorder/audio, or a shipped app dependency.
4. **Demo:** before recording, re-run the actual live click. Show the illustration with unreviewed clauses, one click, then the result and both exact linked fields. The ~15-second money-shot target when responsive is not a measured guarantee. If the necessary browser/read fails, record the gap, never use a fabricated/live-labeled capture, and hold any unsupported claim. No wallet scene. The brief’s comparison with PROOF is limited to this caption workflow versus a documented payment form; no head-to-head win or classroom adoption was established.
5. **Platform boundary:** the event pack requires a public source repo, genuine Stellar functionality/evidence identifiers and clear run instructions; video is optional for the event but requested by the campaign. This spec requires no deployment. Repo visibility or a release/upload only via Hub after separately verified identity and content; no platform sign-in or submission. Do not represent the attributed Testnet teaching source as entrant-created evidence or assume that the organizer accepts this use.

## Design decisions

| Question | Answer | Source |
|---|---|---|
| Whose decision? | A student exhibit reviewer deciding which separate label clauses to keep, correct, or verify separately. It is a fixed fictional classroom example, not testimony. | Brief Problem, Solution, Out of scope |
| What qualifies as live? | One click must cause fresh read-only GETs to the two exact public Horizon Testnet endpoints, then display the observed fields only after the pair validates. No app cache/fixtures in the live route and no stale result after failure. | Brief Must-have 1–3 and Feasibility; Contract 3, 4, 6, 14 |
| What is the smallest working proof? | One local browser page, three fixed clauses, two inspectable exact links, clear source-unavailable handling and clean-clone positive/negative checks. No implementation split into independent products. | Brief Demo and Must-have; Contract 4, 8 |
| Must we submit or deploy? | No hosted dependency beyond the mandated read-only public Horizon API; no deployed app or contract claimed; do not log in or submit. All remote repo/publication operations stay Hub-only. | Kickoff constraints; Contract 2, 5, 7, 11–15 |
| Any funds, identity, accounts, or inputs? | $0, no key, wallet, faucet, signups, transaction construction/write, mainnet or RPC. No user IDs, custom caption, QR, amounts, personal or institutional identities. | Brief Out of scope; Contract 3, 5, 12–14 |
| Which stack? | Local Node ≥22.12, TypeScript strict ESM, built-in HTTP/fetch/test, local browser HTML/CSS; compiler/types dev-only. Stellar SDK deliberately not used: documented JSON reads need no SDK, signing stack or event CLI. | Kickoff, pack `event.md` and core, Contract 4–6; derived simplification |
| What may we claim about originality and students? | Only the documented distinction in the approved brief: this reviews three scopes in one caption, not payment verification. No adoption, need validation, first/best, or representation that we created the referenced Testnet records. | Brief Why it wins, Out of scope; pack `prior-art.md` and Rules §5 |
| What to do if Testnet resets or capture cannot run? | Keep the cited IDs; report unavailable rather than swapping records or using a snapshot. Recheck build and demo; if the live demo cannot be validated, do not label it live or release it as proof. | Brief Feasibility, Contract 4, 8, 14; Stellar Testnet lifecycle docs |

### Additional approved decisions

| Question | Answer | Authority |
|---|---|---|
| What deadlines drive the choice? | Project cutoff Dec 22 22:54:35 UTC governs work; event deadline Dec 29 20:00 UTC is distinct. | Contract 2; event pack; kickoff |
| Which tradeoff wins? | Single local browser app plus fixed Node adapter, not a terminal/capture and not browser-direct requests. A narrow working product is more valuable than a fragile broader system. | Contract 4, 6, 13; Brief Money Shot and Feasibility; derived component choice |
| Who may handle media or outward actions? | Contract’s local recording path only once approved/verified, no wallet scene; Hub alone handles remote repo/release/visibility after the required checks. The logged-out DoraHacks submission stays manual. | Contract 7–13, 15; event pack |
| Which checks are required before claiming success? | Actual clean app plus live browser click, deterministic failure cases and fresh live evidence before recording. Effective model/effort unverified under authorized routing fallback; it does not relax the evidence bar. | Contract 4, 8, 13–16; Brief Must-have Features and Feasibility; Rules §5 |
