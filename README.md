<!-- readme-schema: R1-web-app v1 + event-overlay -->
# Claim Split

Review three exhibit-caption claims against one Stellar Testnet receipt.

## Demo

TBD-post-build:demo video URL

TBD-post-build:live browser screenshot

## What it does

A successful receipt may make a whole exhibit label look convincing. Claim Split lets a student exhibit reviewer check one fictional caption against two exact records. It shows what matches an observed field, what conflicts, and what needs another source. A Testnet record cannot establish whether a physical prize was handed over.

## Quickstart

```sh
npm ci --ignore-scripts
npm start
```

Open [Claim Split on your computer](http://127.0.0.1:4173/) and select **Check against Testnet**. A usable exact pair evaluates the three caption rows in one view. If the pair cannot be read or validated, both factual rows say **Unavailable** while the physical claim stays **Outside this source**.

## Built at Stellar Hacks: Full Orbit

Solo + AI; single open pool, non-financial education. The event work is the local Claim Split app and its checks. The cited transactions are pre-existing public Stellar Testnet teaching inputs, not project-created evidence and not a claim of venue, judging, or eligibility.

## How it works

A local server makes two fixed public Horizon Testnet GETs and validates the exact transaction ID/hash, operation ID, parent hash and matching status before showing any factual result. Use [Transaction JSON](https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd) and [Operation JSON](https://horizon-testnet.stellar.org/operations/27442934055964673) to inspect the inputs. The observed teaching pair reports successful transaction and Create Account operation. Testnet may reset; the live check does not use a saved response or swap another record in. It does not verify payment, identify people, or infer physical facts.

## Tech stack

Node.js 22.12 or later; TypeScript 5.9.3, native Node HTTP and fetch, HTML/CSS and browser DOM. No runtime npm packages, wallet, Stellar SDK, keys or deployment.

## Run locally

Install with `npm ci --ignore-scripts` and start with `npm start`. Test with `npm test`; deterministic tests only use local inputs and loopback. A normal modern browser is enough for use. Optional clean-clone Linux x64 browser QA uses a separate package install: run `npm ci --prefix tests/browser --ignore-scripts`, then `node --test tests/browser/offline.test.mjs` and `node --test tests/browser/live.test.mjs` after the app is built. The live browser test needs Horizon Testnet access; it does not replay a fixture.

## How to run

Use Node.js 22.12 or later with npm. There are no environment variables or secrets to set. After `npm ci --ignore-scripts`, the single demo-start command is `npm start`. Open http://127.0.0.1:4173/ and click the only check button. Live checks require internet access to the public Horizon Testnet host.

## License

No open-source license has been added to this repository. The owner must decide licensing and public-source release before any manual event submission; this README does not grant a license or assert open-source compliance.
