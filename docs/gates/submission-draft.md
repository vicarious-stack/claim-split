# Claim Split · Stellar Hacks: Full Orbit submission draft

**Draft only. Do not submit.** Based on the organizer’s captured public [Details and requirements](../resources/2026-12-16-stellar-hacks-full-orbit/event.md) and [Official Rules capture](../resources/2026-12-16-stellar-hacks-full-orbit/_raw/dorahacks-rules.md), not an inspected or completed authenticated form. DoraHacks was logged out at the authorized campaign check; no sign-in, eligibility determination, or entry is represented. App build, local browser run and video are **not yet verified**. Revisit the descriptions against the actual verified result before any manual submission; say explicitly what did not work.

| Public submission information | Draft |
|---|---|
| Project name | Claim Split |
| One-liner | Claim Split shows student exhibit reviewers which caption statements match a Stellar receipt, which conflict, and which the record cannot support. |
| Event / category | Stellar Hacks: Full Orbit, single open pool; non-financial education and Testnet data literacy. No separate bounty claimed. |
| Team | Solo + AI. No individual eligibility or institutional affiliation is asserted. |
| Technology | Local browser UI and a loopback Node.js ≥ 22.12 / TypeScript 5.9.3 application. Native HTTPS fetch of public Stellar Horizon Testnet records; no Stellar SDK needed. |
| Event deadline | December 29, 2026, 20:00 UTC per the captured Details; the organizer’s countdown is authoritative. The separate campaign cutoff is December 22, 2026, 22:54:35 UTC. |

## Project description

A successful-looking receipt can make an entire exhibit caption seem trustworthy. Claim Split is designed to let a student exhibit reviewer check three statements in one fictional label. The cited transaction’s status can support the first statement, and the operation type can conflict with the second. Whether a student received a physical prize is outside what this source can show. The planned one-click check reads both exact linked public Testnet records; if either record is unavailable, malformed or fails linkage, neither factual row receives a verdict. There is no automatic caption parsing, wallet, payment verification, real-world inference or chain write.

## Source repository link

TBD-post-build:public source repository URL

The current repository is private and no open-source license has been added. Owner decision on license and public-source release is required before a manual submission can claim compliance. This draft grants no license. Any separately authorized visibility change is Hub-only and subject to identity and public-content review. Do not represent any private URL or prospective URL as a public-source submission.

## Stellar Testnet reference

Network: **Stellar Testnet**, public, read-only Horizon. [Transaction JSON](https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd), transaction hash `034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd`. [Operation JSON](https://horizon-testnet.stellar.org/operations/27442934055964673), operation ID `27442934055964673` under that exact parent hash. The design-time public source observation returned `successful: true` and `type: create_account`, compared to the fictional caption’s “Set Options.” These pre-existing third-party public records are attributed teaching inputs, not entrant-generated transactions, proof of an exhibit or evidence that this application runs. No contract address or deployment is planned. If Testnet becomes unavailable, disclose that rather than substituting a captured result as live.

## How to run

Planned judge path, to verify on a clean clone before submission:

```sh
npm ci --ignore-scripts
npm start
```

Use Node.js 22.12 or later with compatible npm. No environment variables or secrets are required. After setup, the one start command is `npm start`. Open `http://127.0.0.1:4173/` in a normal modern browser and select **Check against Testnet**. The app requires internet access to its two public Horizon Testnet endpoints. This is a planned local loopback URL, not a public live demo or a deployment. The build README will carry the exact **How to run** heading.

## Demo video

TBD-post-build:demo video URL

The event makes video optional; the campaign requests one only after actual product/source behavior and separate recording quality checks. No wallet scene. Any upload is Hub-only under the locked authority, with identity, asset digest and unauthenticated access checked.

## Manual submission boundary

Verify each public requirement against the finished build, confirm the owner’s licensing/public-source decision and resolve only genuine build outputs. The owner must review applicable eligibility rules and make any manual authenticated entry. Do not upload, flip repository visibility, sign in, publish or submit from this draft.
