# Stellar Hacks: Full Orbit — P2 runsheet

## Event
https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail • Deadline December 29, 2026, 20:00 UTC (December 30 at 01:30 IST). Working product 30/100 (tiebreaker), innovation 25, market fit 25, code quality 20. Personal project cutoff December 22 at 22:54:35 UTC.

## Project repo
Hub verified private canonical boot at vicarious-stack/stellar-hacks-full-orbit-2026-2; Hub must push the brief then rename to claim-split (collision handling and origin update are Hub-only). Credentials and machine access stay with Hub.

## Tollgate
[Report](../tollgate/2026-12-22-tollgate.md). Boot rows 1–4 passed via isolated checkout and verified Hub CLI. Optional native/extension features unavailable; external submission unavailable. Confirm new-session capabilities before use.

## Goal
Build one original, narrow, demonstrable Stellar Testnet application in the open pool. No testnet or delivery evidence may be claimed before it exists.

## Strategy decisions
Reuse the matching Dec 16 pack intact (6 days old, 17 files verified byte-for-byte). Single open pool; non-financial end-user workflow hint, no separate sponsor track. safe-feasible by the working-product tiebreak and three-hour campaign window. Sponsor depth follows the actual chosen workflow. Budget $0.

## Step status
- 0a: done by explicit full-pack reuse, not a new extract or audit. See docs/resources/2026-12-16-stellar-hacks-full-orbit/INDEX.md; older profile and SDK gaps remain identified there.
- 0: selected and independently approved; local conformance AUDIT PASS on exact reviewed brief, pending Hub fast-forward push/rename and verified remote main before architecture.
- 1 / 2 / 2.5 / 3: pending. No build, deployment, recording, release or submission claimed.
- Current seat: requested gpt-6.2-astra, xhigh. Not independently verifiable.

## Next action
Hub fast-forward pushes and renames the private project to claim-split, updates description and verifies exact remote main, then Step 1 can start.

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
| Serialized idea-slot wait | 19:54:35 | 20:24:35 | Maximum wait elapsed by doctrine. Cursor Clinic included before start; no clock pause. |
| Step 0 intake, independent lenses, gate packet | 20:24:35 | 20:31:30 approx. | Exact kit, documented current-quarter augment, separate lens seats 9/12/12, seven rewrites, two knockouts; no candidate work before release. |
| Blind judging and reconciliation | 20:31:30 approx. | 20:37:30 approx. | Two independent tables, reverse-order second judge, pairwise checks and fresh exact B-only reconciliation. |
| Prior-art comparisons, two head-to-head passes, pressure test | 20:37:30 approx. | 20:44:30 approx. | No decisive win; one retry, decline to overclaim, J28 highest supportable fallback. |
| Cold read, panel, re-check and independent quality signoff | 20:44:30 approx. | 20:47:50 | Round 1 cold read; written panel objections and public exact-source check; approved with known weakness. |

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

## Step 0 exact kit receipts and stage ledger

- README.md: b7c4db7ed2076b9d8cfd88803c926298cb6429aec07854a41fd93db3d58cfba3
- references/roles.md: 56b76d354963c7792e246a668f6002f5f534c352686f58730471c5508a27660a
- references/conventions.md: 5a37677d693187220dae5d1e85f11002572e54c135b026800250b12784c93521
- references/repo-bootstrap.md: 3bb0da2a5407724ea97a13122e53c2a9099f8d849dd1e14905c419da7392750d
- references/campaign-contract.md: b8dfadd32572b7e5174c187064f9855304220f8813e62b71a38ca6c3028ea5ad
- references/tollgate.md: fa98367a3acac5eae7fbdf3304482327a4b9161e15b10a085dd75d6524700f21
- references/model-routing.md: 182a5ed58f12d4216972861461afb886c73da694365be65d30b6751e1522ff2c
- references/web3-seed-pack.md: cd4b53fac590cd23fcdfb1e93c85c2718d4ad96db170e2cbd8377c799194cbb1
- references/idea-forge-diverge.md: d713cd8e6d2303cdd91fb0ff4440d540de7183459f3ef288b5a48f324fdc996d
- references/idea-forge-cliches.md: ed8527d235a29470b8a555cdd5a8d5a7606c52ccfc212c08c31f783a8813072d
- references/ideation-rubric.md: b3d523f05d0ad9664948e2eac7d8cdbe97a6997f7aa6520f1d23000f459f8a71
- references/idea-forge-framing.md: 46c0691dc34734b0c33bb4b2e81b09042b2e60fa204ad9ba378a6a3e467fcc1b
- guide/SKILL.md: 5a1fb952de6228aad9d3361e103845c23f641088cae0e699f048619534abdac0
- autopilot/SKILL.md: 257b91f891ca7085d780b3f52d55c6f7d331315e40b0504c7b353ac55616f022
- idea-forge/SKILL.md: 3320984f9b301b589df3cdfacbe6c823604ddbd7b22d370625115d8278572e8d
- prompts/INVOKE_IDEA_FORGE.md: e097a79e60273344d68b10de8f9811cbfd082df22f41303f9914dd2caebc7a25

`## Step 1 — Elicit the inputs (before generating anything)` — Committed pack + contract; five inputs confirmed, event/rules official; 0a reuse not repeated.

`## Step 2 — Diverge (quantity and variety first, no filtering)` — Three separate lenses, merged 27 originals after six overlaps; low floor 14; seven high/cliché rewrites kept. Neutral shuffled field and two external prerequisite knockouts.

`## Step 3 — Converge on the external rubric (never on preference)` — Two blind weighted means with ten pairwise per judge; two axis disputes independently reconciled; five bounded prior-art comparisons; first and one retry H2H found no decisive win. Pressure of tied top three verified public source for selected fallback at 422.5. Novelty stays incremental.

`## Step 3.5 — Framing pass (before writing the brief)` — Cold reader round 1 understood user, output and track; independent panel's external concerns re-checked with exact source and wrong-parent negative pair, clean-clone/live results remain not run. Positive competitive framing check not met and explicitly retained as weakness.

`## Step 4 — Commit to one brief and hand off to the architect` — One exact self-contained brief with all required fields; §7 approved, architecture kickoff emitted outside repo; hub GH-OPS queued before any architecture.

Calendar-fit verdict (guide §Strategy first): FIT for a narrow local browser path as of ~20:48 UTC, about 2h06m to project cutoff. Planning and checks ~20–30 min, small product/test workflow ~35–50 min, render/QC and handoff ~20–35 min if recorder passes; these are planning estimates, not build promises. No idea ranking included hour-counting. The event deadline is later; no logged-in DoraHacks identity.

ADAPTER-GAP: immutable kit ZIP and separate cloud folders substitute for per-host immutable checkouts; GitHub only through Hub. Requested gpt-6.3-astra/high was rejected despite discovery listing; model-routing.md §Spawning on Codex uses inherited fallback, actual effort/model not independently observable. Lead coordinated separate narrow lens/score/panel passes (quota one); intermediate cards and private attachments stay off main while the clean brief and runsheet are committed. Cold worker's scope-specific artifact write was denied; signed collaboration answer used with denial disclosed, no write bypass.

Known weaknesses: no competitive head-to-head advantage established (especially against PROOF and Issue Margin); classroom demand unvalidated; independent reproducible application/demo still pending. Never confuse a public source read or static fixture with a verified application run, real-world claim or a transaction we created.

Audit round 1 returned two deviations on ba4b813: (1) framing lacked specific bounded comparative axis despite an honest no-decisive-win fallback; (2) architect kickoff changed the fixed resource-pack parenthetical and used project cutoff for the event deadline. Corrected both: exact template wording/event deadline restored, project cutoff remains in dispatch, precise documented classroom task-coverage comparison on the existing Innovation axis. Independent quality re-approval received; final score and incremental novelty unchanged. Round-2 local AUDIT PASS; Hub push+rename still required. Neither H2H found a decisive win; no build/demand evidence yet. No security, custody, signing, funds, hosting or public release authorized by this step.

20:52 UTC, independent §0g conformance AUDIT PASS of exact reviewed parent edf8a5c16a06df52e0dd4923a82834db28156541. Verified clean single-main ancestry, exact unchanged final brief, all frozen evidence and kit digest receipts, cold/panel and quality re-approval, corrected kickoff literals/event deadline, no claimed remote check. This log is the only post-audit change. Remote canonical ref verification by Hub is still a prerequisite.
