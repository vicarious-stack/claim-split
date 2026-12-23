<!-- readme-schema: R1-web-app v1 + event-overlay -->
# Claim Split

Check three sentences from an exhibit caption against one Stellar Testnet receipt.

![The three verdicts after a live check](docs/evidence/claim-split-testnet.png)

[Watch the demo video](https://github.com/vicarious-stack/claim-split/releases/tag/demo-walkthrough) (2:03, captioned MP4).

## What it does

A successful receipt can make a whole exhibit label look proven. Claim Split is a small teaching example for a student exhibit reviewer. It takes one fictional caption and judges each sentence on its own:

- **Matches** an observed field: the cited transaction succeeded.
- **Conflicts** with an observed field: the caption says the operation was Set Options.
- **Outside this source**: a student received a physical prize. No Testnet record can show that.

## How to run

You need Node.js 22.12 or later (checked with Node 24 on Windows) and npm.

```sh
npm ci --ignore-scripts
npm start
```

`npm start` is the demo start command. Open http://127.0.0.1:4173/ and select **Check against Testnet**.

No environment variables or secrets are needed. `PORT` is optional and changes the port. The check needs internet access to `horizon-testnet.stellar.org`.

## Stellar Testnet evidence

The default receipt was signed by this project's own Testnet burner account, [`GCDX52C2…H44I`](https://stellar.expert/explorer/testnet/account/GCDX52C2L3RKAQZALJS3EQEYOCTPECZYGI42OTRYMQUBRHMTXXYKH44I) (funded by Friendbot):

- Transaction [`dd72b50a01f2b026860440f2d4995564a517397a2a83736a984704b6e92ecfd4`](https://stellar.expert/explorer/testnet/tx/dd72b50a01f2b026860440f2d4995564a517397a2a83736a984704b6e92ecfd4), ledger 6403114
- Operation [`27501165222592513`](https://horizon-testnet.stellar.org/operations/27501165222592513), Manage Data

Check it again yourself (needs internet, no wallet or key):

```sh
npm run verify:testnet
```

It confirms the transaction succeeded, was signed by that account, and reads back through the app's own validation. The receipt is saved in [testnet-proof.json](docs/gates/testnet-proof.json). Testnet is reset from time to time; after a reset the command fails and the app reports **Unavailable**.

**Third-party receipt** in the app selects an earlier public sample that this project did not create ([transaction](https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd), a Create Account operation). It is not evidence of this project's own activity.

## How it works

The local server makes two fixed Horizon Testnet reads for the selected receipt. It checks the transaction hash, operation ID, parent transaction and success flag against each other before showing any factual verdict. If either record cannot be read or fails a check, both factual rows say **Unavailable**. Nothing is replayed from a saved response.

## Checks

```sh
npm test
npm run test:browser
npm run test:browser:live
npm run verify:testnet
```

`npm test` runs the unit and local server tests. The browser checks use Chrome or Edge if installed; otherwise run `npx playwright-core install chromium` first. The `live` check and `verify:testnet` need Testnet.

## Limits

- The caption and its three sentences are fixed and fictional. The app does not read or parse captions you supply.
- Only the two receipts above can be checked.
- It does not verify payments, identify people or infer anything physical.
- The project's record is a placeholder Manage Data entry made for this example.
- There is no smart contract or hosted deployment.

## Tech stack

TypeScript 5.9.3, Node's built-in HTTP server and `fetch`, plain HTML, CSS and DOM. No runtime npm packages, Stellar SDK or keys. `playwright-core` is used only by the browser checks.

## Built at Stellar Hacks: Full Orbit

Single open pool; education and Testnet data literacy, not a financial product. Solo builder with AI assistance. The `docs/` folder holds the planning notes from the build.

## License

[MIT](LICENSE).
