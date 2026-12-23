# Claim Split — Stellar Hacks: Full Orbit submission draft

Copy these into the DoraHacks form. Nothing has been filled in or submitted on the platform. Deadline: **2026-12-29 20:00 UTC**.

| Field | Value |
| --- | --- |
| Project name | Claim Split |
| One-line summary | Claim Split shows student exhibit reviewers which caption statements match a Stellar receipt, which conflict, and which the record cannot support. |
| Event and track | Stellar Hacks: Full Orbit, open pool (education, Testnet data literacy) |
| Source code | https://github.com/vicarious-stack/claim-split |
| Network | Stellar Testnet |
| Project account | `GCDX52C2L3RKAQZALJS3EQEYOCTPECZYGI42OTRYMQUBRHMTXXYKH44I` |
| Contract IDs | None. The app reads a classic Stellar transaction; use the hash below. |
| Stack | TypeScript, Node built-in HTTP and fetch, Horizon Testnet, HTML/CSS |
| Team | Solo builder with AI assistance. The entrant fills in profile and team fields. |
| Demo video | [Captioned demo video](https://github.com/vicarious-stack/claim-split/releases/tag/demo-walkthrough) |

## Description

A successful receipt can make a whole exhibit label look proven. Claim Split is a small teaching example that judges each sentence of one fictional caption on its own against two public Testnet records: one sentence matches what the record says, one conflicts with it, and one (a student received a physical prize) is something no receipt can show.

The default receipt is a transaction this project signed with its own Testnet account. The app reads the transaction and operation live, checks that they belong together, and shows no factual verdict if either cannot be read or validated. A second, labelled third-party receipt shows the same checks on a record the project did not create.

The caption is fixed and fictional, only those two receipts can be checked, and the app does not verify payments, identities or physical events.

## How to run

```sh
npm ci --ignore-scripts
npm start
```

Open http://127.0.0.1:4173/ and select **Check against Testnet**. Node 22.12 or later, internet access, no environment variables. `npm run verify:testnet` re-checks the on-chain evidence.

## Testnet transaction

- https://stellar.expert/explorer/testnet/tx/dd72b50a01f2b026860440f2d4995564a517397a2a83736a984704b6e92ecfd4

## Before pressing Submit

- The entrant signs in to DoraHacks and checks eligibility against the [official rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules).
- Run `npm run verify:testnet` once more. A Testnet reset would remove the transaction.
