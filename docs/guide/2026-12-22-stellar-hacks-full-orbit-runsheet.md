# Stellar Hacks: Full Orbit — P2 runsheet

## Event
https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail • Deadline December 29, 2026, 20:00 UTC (December 30 at 01:30 IST). Working product 30/100 (tiebreaker), innovation 25, market fit 25, code quality 20. Personal project cutoff December 22 at 22:54:35 UTC.

## Project repo
New local main for P2; expected private remote under vicarious-stack to be created by Hub, not a confirmed remote yet. Credentials and machine access stay with Hub.

## Tollgate
[Report](../tollgate/2026-12-22-tollgate.md). Boot rows 1–4 passed via isolated checkout and verified Hub CLI. Optional native/extension features unavailable; external submission unavailable. Confirm new-session capabilities before use.

## Goal
Build one original, narrow, demonstrable Stellar Testnet application in the open pool. No testnet or delivery evidence may be claimed before it exists.

## Strategy decisions
Reuse the matching Dec 16 pack intact (6 days old, 17 files verified byte-for-byte). Single open pool; non-financial end-user workflow hint, no separate sponsor track. safe-feasible by the working-product tiebreak and three-hour campaign window. Sponsor depth follows the actual chosen workflow. Budget $0.

## Step status
- 0a: done by explicit full-pack reuse, not a new extract or audit. See docs/resources/2026-12-16-stellar-hacks-full-orbit/INDEX.md; older profile and SDK gaps remain identified there.
- 0: pending, no ideas generated. Serialized behind P1.
- 1 / 2 / 2.5 / 3: pending. No build, deployment, recording, release or submission claimed.
- Current seat: requested gpt-6.2-astra, xhigh. Not independently verifiable.

## Next action
Hub creates/pushes private project repo from this bundle. Then, when released, P2 refreshes its exclusion snapshot with P1’s chosen idea and dispatches Step 0. No project claim yet.

## Open blockers
No active DoraHacks account identity at Hub. Native cloud desktop/wallet increments unverified; headless browser-only path possible. No hard row for idea boot is failing.

## Decisions
- REUSE full per LEAD DOCTRINE §10: intact event pack copied, tested byte-for-byte, with event identity and date verified against Hub G1.
- Confirmed crowd, timeline and published judging: Working product is the largest factor. Choose safe-feasible as guide §Strategy directs because of clock and working-product weight.
- ADAPTER-GAP: separate worktrees on shared cloud host; no direct access to owner's desktop or GitHub. The Hub executes private repo operations; for outward publication it must independently clear content/privacy checks.
- ADAPTER-GAP: supplied immutable zip SHA replaces fetching another kit revision; project repo is independent. Observed environment is Codex, not Claude Code. No fake effort/model verification; see Routing.
- Native recording probes do not prove headless capture; deferred recorder check remains. No real wallet, funds or credentials are needed in boot.
- Private supplied prior-winner documents are prior art only; no external publication or copying the entire winner pack into the repo. Separate view-only first-party data and newly authored work.
- Contract: docs/autopilot/2026-12-22-campaign-contract.md.

## Parked
DoraHacks final submission is manual if and when a public, verified build exists. Owner would need to use their own eligible logged-in account to review the rules and any submission; no existing draft or entry is assumed. Native/wallet media or permissions will be reevaluated only if actually needed.

## Timing
| Work | UTC start | UTC end | Result / retries |
|---|---|---|---|
| First episode/boot | 19:54:35 | 19:55:40 | Verified exact kit, isolated repo, all 17 pack files, ledger snapshot, G1/G2 evidence and local capabilities. No idea selection. |
| Contract/tollgate/runsheet and handoff | 19:55:40 | 19:56:23 | Local bundle requests first Hub create/push; no worker or paid resource used. |
| Serialized idea-slot wait | 19:54:35 | open | P1 owns idea slot. No clock pause. |

## Kit receipts — boot (SHA-256)
- README.md: b7c4db7ed2076b9d8cfd88803c926298cb6429aec07854a41fd93db3d58cfba3
- references/roles.md: 56b76d354963c7792e246a668f6002f5f534c352686f58730471c5508a27660a
- references/conventions.md: 5a37677d693187220dae5d1e85f11002572e54c135b026800250b12784c93521
- references/repo-bootstrap.md: 3bb0da2a5407724ea97a13122e53c2a9099f8d849dd1e14905c419da7392750d
- references/campaign-contract.md: b8dfadd32572b7e5174c187064f9855304220f8813e62b71a38ca6c3028ea5ad
- references/tollgate.md: fa98367a3acac5eae7fbdf3304482327a4b9161e15b10a085dd75d6524700f21
- references/model-routing.md: 182a5ed58f12d4216972861461afb886c73da694365be65d30b6751e1522ff2c
- guide/SKILL.md: 5a1fb952de6228aad9d3361e103845c23f641088cae0e699f048619534abdac0
- autopilot/SKILL.md: 257b91f891ca7085d780b3f52d55c6f7d331315e40b0504c7b353ac55616f022
- prompts/INVOKE_AUTOPILOT.md: 39b28719068f97d8cdbde55f171744a426355aa17c3f379415f19d9c70fb010e

Boot sequence (autopilot/SKILL.md): **Resolve/sync the project repo** → **Load or run the intake.** → **Run the campaign tollgate** → **Open the runsheet**. Local artifacts committed; remote pushes pending Hub. No step claimed AUDIT PASS.
