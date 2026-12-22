# Claim Split: Show what a Stellar receipt actually supports

## Problem
A student exhibit reviewer is about to approve a label that treats one successful Testnet receipt as proof of the whole caption. They could publish untrue or unsupported claims if they cannot tell what the receipt actually shows.

## Solution
Claim Split shows student exhibit reviewers which caption statements match a Stellar receipt, which conflict, and which the record cannot support.

## Must-have demo features
1. One fixed, clearly labeled exhibit example with three separate claim clauses and one public Stellar Testnet transaction receipt. A single check reads the actual transaction and its explicitly linked operation, then shows which field supports or contradicts each checkable clause.
2. Three visible statuses with short reasons: matches the referenced field, conflicts with the referenced field, and outside what this source can establish. A fetch, malformed payload, or receipt/operation identity mismatch must produce unavailable for the checkable clauses, never a factual verdict. Verify the known-good and failure paths in a clean-clone run.
3. Exact source links on the first two clauses; show transaction identity/status and observed operation type without declaring anything about funds, people, event winners or physical delivery.

## Target sponsor track(s)
The sole Full Orbit open pool, non-financial education and Testnet data literacy. Stellar Development Foundation is the event sponsor; no additional track is implied.

## Judging criteria (published)
Working product 30 (tiebreak), innovation 25, market fit 25, code quality 20. Judges verify runnable behavior and inspectable public Testnet references. [DoraHacks rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules).

## Why it wins
On the innovation criterion, Claim Split’s narrow task-coverage edge over [PROOF’s documented payment form](https://github.com/annatchijova/proof#how-it-works) is reviewing one exhibit label across three separate scopes: a supported transaction status, a conflicting non-payment operation type, and an explicitly unsupported physical assertion. PROOF documents inputs for payment propositions, not operation-type and physical-claim clauses; the exact Testnet fields for this example were observed, but the planned interface and any broader competitive edge remain unproven.

## Demo money shot
**Before:** The reviewer sees a reassuring green receipt image and three unreviewed clauses in a clearly labeled example (~4 s). **Action:** Press Check against Testnet (~3 s plus source latency). **After:** “The cited transaction succeeded” matches, “the cited operation type was Set Options” conflicts with returned Create Account, and “a student received a physical prize” is outside this receipt's scope (~8 s); the first two link to distinct exact sources. Target ~15 seconds when the endpoint is responsive, not a measured guarantee.

## Out of scope (explicit)
No general text parser, LLM, payments, settlement or asset-issuer checks, event adjudication, wallet or key handling, new transaction, hosting requirement, Mainnet, identifying people or inferring intent, legal proof, or proof of physical delivery. No claim to validate arbitrary real exhibit captions or establish demand. Other people's Testnet records are attributed public sources, not submissions or evidence created by this project. The exhibitor caption is a teaching fixture, not real testimony.

## Feasibility notes for the architect (primitives, not design)
- Extracted Stellar pack at docs/resources/2026-12-16-stellar-hacks-full-orbit/sponsors/stellar-sdf-core.md: “testnet Horizon https://horizon-testnet.stellar.org; testnet RPC https://soroban-testnet.stellar.org”; the event Resources tab names “JavaScript SDK 17.4.0 (Node 22.12 or later).”
- No-key public reads: Horizon GET /transactions/{transaction_hash}, GET /transactions/{transaction_hash}/operations; [Horizon transaction endpoints](https://developers.stellar.org/docs/data/apis/horizon/api-reference/resources/transactions), [retrieve operation](https://developers.stellar.org/docs/data/apis/horizon/api-reference/retrieve-an-operation). The RPC [getTransaction](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getTransaction) is a documented read, not a submit; optional corroboration only. On observed 2026-12-22 source, Horizon returned successful=true, ledger=6389556, operation_count=1; confirmed one create_account operation with matching parent hash and ID 27442934055964673. The RPC returned SUCCESS in a fresh direct request but an earlier client encountered 403.
- [Exact transaction](https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd) and [exact operation ID](https://horizon-testnet.stellar.org/operations/27442934055964673). Treat transaction and operation IDs as exact strings. A separate observed operation with ID 27442934055976961 belongs to a different transaction even though its operation type also reads create_account; it must not substitute for the cited operation. The observations establish no field that could confirm a real-world story.
- Day-1 external dependency: verify ordinary GET access to Stellar Horizon Testnet and recheck the chosen receipt at build and demo time; entries can disappear after a reset. Before reporting a live demo, verify status, exact operation ID and matching parent transaction hash using the supplied source links from a clean run. No credentials, deploy or paid dependency. If the public read fails, show an honest unavailable result; any retained public snapshot used for teaching must be explicitly labeled captured, never live.

## Assumptions
- assumed: team / build capacity = autonomous multi-agent pool plus builder.
- assumed: builder skill set = TypeScript with the primary Stellar SDK, no personal experience inferred.
