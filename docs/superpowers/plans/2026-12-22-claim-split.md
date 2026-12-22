# Claim Split Implementation Plan

**Goal:** Run a one-click educational exhibit review against the fixed public Stellar Testnet transaction and its exact operation, without inferring a physical claim.
**Architecture:** A pure validator/evaluator and fixed native Horizon reader feed a loopback HTTP application and one same-origin browser page. Independent deterministic and real-browser proofs verify failure and actual live behavior without altering the production source path.
**Tech Stack:** Node.js >=22.12.0 with compatible npm; TypeScript 5.9.3, @types/node 22.19.0 and locked undici-types 6.21.0 (dev only); native HTTP, fetch, abort and test; HTML/CSS/DOM. Separate browser QA install: playwright-core 1.56.1 and @sparticuz/chromium 141.0.0 on Linux x64. No Stellar SDK, deploy, host service or runtime package.
**Source spec:** docs/superpowers/specs/2026-12-22-claim-split-design.md

Layout: root lock/config define strict ESM builds; `src/proof.ts` owns fixed source verification; `src/server.ts` and `src/start.ts` own loopback routing; `web/index.html`, `web/style.css` and `src/page.ts` own the accessible page; `tests/` verifies the program; `tests/browser/` is a separately installed acceptance harness. The shipped app must never read an arbitrary URL or replay a fixture. Use POSIX shell from the repository root on the project cloud; npm dependency bootstrap uses a fresh writable cache, not the user's home. No actual product or gate execution is asserted by this plan.

---

### Task 1: Pin the compile and clean install foundation

**Files:**
- Modify: `.gitignore`
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.json`
- Test: `tests/toolchain.test.mjs`

**Effort:** low
**Provides:** `npm run build`, `npm test`, `npm start`
**Requires:** none

- [ ] **Step 1: Write the failing toolchain test** in `tests/toolchain.test.mjs`.
      ```js
      import test from 'node:test';
      import assert from 'node:assert/strict';
      import { readFileSync } from 'node:fs';
      const read = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'));
      test('strict ESM and exact pinned dev-only compiler', () => {
        const pkg = read('package.json');
        const lock = read('package-lock.json');
        const { compilerOptions } = read('tsconfig.json');
        assert.equal(pkg.type, 'module');
        assert.equal(pkg.engines.node, '>=22.12.0');
        assert.equal(pkg.dependencies, undefined);
        assert.deepEqual(pkg.devDependencies, { '@types/node': '22.19.0', typescript: '5.9.3' });
        assert.equal(lock.packages['node_modules/undici-types'].version, '6.21.0');
        assert.equal(compilerOptions.strict, true);
        assert.equal(compilerOptions.module, 'NodeNext');
        const [major, minor] = process.versions.node.split('.').map(Number);
        assert.ok(major > 22 || (major === 22 && minor >= 12));
      });
      ```

- [ ] **Step 2: Prove the toolchain test is initially red.**
      Run: `node --test tests/toolchain.test.mjs`
      Expected: FAIL with file-not-found for package.json.

- [ ] **Step 3: Write the exact config** to `tsconfig.json` and append the three listed ignore entries to `.gitignore`.
      ```json
      {
        "compilerOptions": {
          "target": "ES2022",
          "module": "NodeNext",
          "strict": true,
          "rootDir": "src",
          "outDir": "dist",
          "lib": ["ES2022", "DOM"],
          "types": ["node"],
          "noEmitOnError": true,
          "forceConsistentCasingInFileNames": true
        },
        "include": ["src/**/*.ts"]
      }
      ```
      ```gitignore
      node_modules/
      /dist/
      /.npm/
      ```

- [ ] **Step 4: Write `package.json`.**
      ```json
      {
        "name": "claim-split",
        "version": "1.0.0",
        "private": true,
        "type": "module",
        "engines": { "node": ">=22.12.0" },
        "scripts": {
          "build": "tsc -p tsconfig.json",
          "start": "npm run build && node dist/start.js",
          "test": "npm run build && node --test tests/*.test.mjs"
        },
        "devDependencies": { "@types/node": "22.19.0", "typescript": "5.9.3" }
      }
      ```

- [ ] **Step 5: Write `package-lock.json` from these exact bytes.**
      ```json
      {
        "name": "claim-split",
        "version": "1.0.0",
        "lockfileVersion": 3,
        "requires": true,
        "packages": {
          "": {
            "name": "claim-split",
            "version": "1.0.0",
            "devDependencies": {
              "@types/node": "22.19.0",
              "typescript": "5.9.3"
            },
            "engines": {
              "node": ">=22.12.0"
            }
          },
          "node_modules/@types/node": {
            "version": "22.19.0",
            "resolved": "https://registry.npmjs.org/@types/node/-/node-22.19.0.tgz",
            "integrity": "sha512-xpr/lmLPQEj+TUnHmR+Ab91/glhJvsqcjB+yY0Ix9GO70H6Lb4FHH5GeqdOE5btAx7eIMwuHkp4H2MSkLcqWbA==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "undici-types": "~6.21.0"
            }
          },
          "node_modules/typescript": {
            "version": "5.9.3",
            "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.9.3.tgz",
            "integrity": "sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==",
            "dev": true,
            "license": "Apache-2.0",
            "bin": {
              "tsc": "bin/tsc",
              "tsserver": "bin/tsserver"
            },
            "engines": {
              "node": ">=14.17"
            }
          },
          "node_modules/undici-types": {
            "version": "6.21.0",
            "resolved": "https://registry.npmjs.org/undici-types/-/undici-types-6.21.0.tgz",
            "integrity": "sha512-iwDZqg0QAGrg9Rav5H4n0M64c3mkR59cJ6wQp+7C4nI0gsmExaedaYLNO44eT4AtBBwjbTiGPMlt2Md0T9H9JQ==",
            "dev": true,
            "license": "MIT"
          }
        }
      }
      ```

- [ ] **Step 6: Run the clean-install toolchain gate.**
      Run: `c=$(mktemp -d) || exit 1; trap 'rm -rf "$c"' EXIT; npm ci --cache "$c" --ignore-scripts --no-audit --no-fund && node --test tests/toolchain.test.mjs && printf '%s\n' PASS`
      Expected: PASS
      Compile/start scripts are exercised once their TypeScript sources are introduced.

- [ ] **Step 7: Commit (kernel-performed — no agent runs this).**
      Message: `build: pin the Claim Split toolchain`

### Task 2: Validate the exact Horizon pair and failure priority

**Files:**
- Create: `src/proof.ts`
- Test: `tests/proof.test.mjs`

**Depends on:** Task 1
**Effort:** high
**Model tier:** top
**Provides:** `type CheckResult`, `evaluatePair(transaction: unknown, operation: unknown): CheckResult`, `readHorizon(fetcher?: typeof fetch, budgetMs?: number): Promise<CheckResult>`
**Requires:** `npm run build`, `npm test`

- [ ] **Step 1: Write `tests/proof.test.mjs`.** Upstream `npm run build` emits strict ESM under `dist/`; `npm test` compiles and runs all `tests/*.test.mjs`.
      ```js
      import test from 'node:test';
      import assert from 'node:assert/strict';
      import { createServer } from 'node:http';
      import { once } from 'node:events';
      import { evaluatePair, readHorizon } from '../dist/proof.js';
      const hash = '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd';
      const id = '27442934055964673';
      const otherHash = 'bd0dee17e53be3b6b4d775f691523390e1993729441eaaa346d76559aaee62d4';
      const otherId = '27442934055976961';
      const txPath = 'https://horizon-testnet.stellar.org/transactions/' + hash;
      const opPath = 'https://horizon-testnet.stellar.org/operations/' + id;
      const tx = { id: hash, hash, successful: true, operation_count: 1 };
      const op = { id, transaction_hash: hash, transaction_successful: true, type: 'create_account' };
      const payload = (v) => new Response(JSON.stringify(v), {
        headers: { 'Content-Type': 'application/hal+json; charset=utf-8' }
      });
      const bad = (reason) => ({ kind: 'unavailable', reason });
      test('true, false and supported types are evaluated, not hardcoded', () => {
        assert.deepEqual(evaluatePair(tx, op), { kind: 'ready', hash, id, successful: true, type: 'create_account' });
        assert.deepEqual(evaluatePair({ ...tx, successful: false }, { ...op, transaction_successful: false }),
          { kind: 'ready', hash, id, successful: false, type: 'create_account' });
        assert.deepEqual(evaluatePair(tx, { ...op, type: 'set_options' }),
          { kind: 'ready', hash, id, successful: true, type: 'set_options' });
      });
      test('unsupported or untyped fields win over a linkage error', () => {
        for (const wrong of [
          { ...op, id: Number(id) }, { ...op, type: 'payment' }, { ...op, transaction_successful: 'true' },
          { ...op, type: null }, [], null
        ]) {
          assert.deepEqual(evaluatePair({ ...tx, id: otherHash }, wrong), bad('malformed'));
          assert.deepEqual(evaluatePair({ ...tx, operation_count: 1.5 }, wrong), bad('malformed'));
        }
        for (const wrong of [
          { ...tx, hash: 10 }, { ...tx, operation_count: '1' }, { ...tx, successful: 'true' },
          { ...tx, operation_count: Number.NaN }, { id: hash }, [], null
        ]) assert.deepEqual(evaluatePair(wrong, op), bad('malformed'));
      });
      test('check exact transaction ID and hash, operation ID, parent, count and status independently', () => {
        for (const [t, o] of [
          [{ ...tx, hash: otherHash }, op], [{ ...tx, id: otherHash }, op],
          [tx, { ...op, id: otherId }], [tx, { ...op, transaction_hash: otherHash }],
          [tx, { ...op, id: otherId, transaction_hash: otherHash }],
          [{ ...tx, operation_count: 2 }, op], [{ ...tx, operation_count: 1.5 }, op],
          [tx, { ...op, transaction_successful: false }]
        ]) assert.deepEqual(evaluatePair(t, o), bad('mismatch'));
      });
      test('read exactly two fixed parallel GETs, no-store, no redirect, shared abort signal', async () => {
        const calls = [];
        const pending = [];
        const check = readHorizon((url, init) => {
          calls.push([url, init]);
          return new Promise((resolve) => pending.push(resolve));
        });
        assert.deepEqual(calls.map(([url]) => url), [txPath, opPath]);
        for (const [, init] of calls) {
          assert.equal(init.method, 'GET');
          assert.equal(init.redirect, 'error');
          assert.equal(init.cache, 'no-store');
          assert.equal(init.credentials, 'omit');
        }
        assert.equal(calls[0][1].signal, calls[1][1].signal);
        pending[0](payload(tx));
        pending[1](payload(op));
        assert.equal((await check).kind, 'ready');
      });
      test('HTTP/redirect/transport beat malformed, malformed beats linkage', async () => {
        const check = (a, b) => readHorizon(async (url) => (url === txPath ? a : b)());
        for (const status of [204, 302, 404, 429, 503]) {
          assert.deepEqual(await check(() => new Response(null, { status }), () => payload(null)), bad('transport'));
        }
        assert.deepEqual(await check(() => { throw new TypeError('network error'); }, () => payload(null)), bad('transport'));
        const badJson = () => new Response('{', { headers: { 'Content-Type': 'application/json' } });
        assert.deepEqual(await check(() => payload({ ...tx, id: otherHash }), badJson), bad('malformed'));
        assert.deepEqual(await check(() => payload(tx), () => new Response(JSON.stringify(op))), bad('malformed'));
      });
      test('shared deadline rejects a real HTTP body stall after headers', async () => {
        let bodyStarted = false;
        const local = createServer((req, res) => {
          if (req.url === '/transaction') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.write('{');
            bodyStarted = true;
          } else {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ...op, id: otherId }));
          }
        }).listen(0, '127.0.0.1');
        await once(local, 'listening');
        try {
          const root = 'http://127.0.0.1:' + local.address().port;
          const read = (url, init) => fetch(root + (url === txPath ? '/transaction' : '/operation'), init);
          const start = performance.now();
          assert.deepEqual(await readHorizon(read, 400), bad('transport'));
          assert.equal(bodyStarted, true);
          assert.ok(performance.now() - start < 2500);
        } finally {
          local.closeAllConnections();
          await new Promise((resolve) => local.close(resolve));
        }
      });
      ```

- [ ] **Step 2: Confirm missing evidence module is red.**
      Run: `node --test tests/proof.test.mjs`
      Expected: FAIL with ERR_MODULE_NOT_FOUND for dist/proof.js.

- [ ] **Step 3: Write `src/proof.ts`.**
      ```ts
      const HASH = '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd';
      const ID = '27442934055964673';
      const HOST = 'https://horizon-testnet.stellar.org';
      const TRANSACTION_URL = HOST + '/transactions/' + HASH;
      const OPERATION_URL = HOST + '/operations/' + ID;

      export type CheckResult =
        | { kind: 'ready'; hash: string; id: string; successful: boolean; type: 'create_account' | 'set_options' }
        | { kind: 'unavailable'; reason: 'transport' | 'malformed' | 'mismatch' };

      type ReadResult = { kind: 'read'; value: unknown } | { kind: 'transport' | 'malformed' };
      type ObjectValue = Record<string, unknown>;
      const object = (value: unknown): value is ObjectValue =>
        typeof value === 'object' && value !== null && !Array.isArray(value);

      export function evaluatePair(transaction: unknown, operation: unknown): CheckResult {
        if (!object(transaction) || !object(operation) ||
          typeof transaction.id !== 'string' || typeof transaction.hash !== 'string' ||
          typeof transaction.successful !== 'boolean' || typeof transaction.operation_count !== 'number' ||
          !Number.isFinite(transaction.operation_count) ||
          typeof operation.id !== 'string' || typeof operation.transaction_hash !== 'string' ||
          typeof operation.transaction_successful !== 'boolean' ||
          (operation.type !== 'create_account' && operation.type !== 'set_options')) {
          return { kind: 'unavailable', reason: 'malformed' };
        }
        if (transaction.id !== HASH || transaction.hash !== HASH || transaction.operation_count !== 1 ||
          operation.id !== ID || operation.transaction_hash !== transaction.hash ||
          operation.transaction_successful !== transaction.successful) {
          return { kind: 'unavailable', reason: 'mismatch' };
        }
        return { kind: 'ready', hash: transaction.hash, id: operation.id,
          successful: transaction.successful, type: operation.type };
      }

      async function readOne(fetcher: typeof fetch, url: string, signal: AbortSignal): Promise<ReadResult> {
        let response: Response;
        try {
          response = await fetcher(url, {
            method: 'GET', cache: 'no-store', redirect: 'error', credentials: 'omit', signal,
            headers: { Accept: 'application/hal+json, application/json' }
          });
        } catch {
          return { kind: 'transport' };
        }
        if (signal.aborted || response.status !== 200 || response.redirected) {
          if (response.body !== null) void response.body.cancel().catch(() => {});
          return { kind: 'transport' };
        }
        const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
        if (mime !== 'application/json' && mime !== 'application/hal+json') {
          if (response.body !== null) void response.body.cancel().catch(() => {});
          return { kind: 'malformed' };
        }
        try {
          const value: unknown = await response.json();
          return signal.aborted ? { kind: 'transport' } : { kind: 'read', value };
        } catch (error) {
          return { kind: !signal.aborted && error instanceof SyntaxError ? 'malformed' : 'transport' };
        }
      }

      export async function readHorizon(fetcher: typeof fetch = fetch, budgetMs = 12_000): Promise<CheckResult> {
        const started = performance.now();
        const signal = AbortSignal.timeout(budgetMs);
        const [tx, op] = await Promise.all([
          readOne(fetcher, TRANSACTION_URL, signal),
          readOne(fetcher, OPERATION_URL, signal)
        ]);
        if (signal.aborted || performance.now() - started >= budgetMs || tx.kind === 'transport' || op.kind === 'transport') {
          return { kind: 'unavailable', reason: 'transport' };
        }
        if (tx.kind !== 'read' || op.kind !== 'read') return { kind: 'unavailable', reason: 'malformed' };
        return evaluatePair(tx.value, op.value);
      }
      ```

- [ ] **Step 4: Run the clean-install proof gate.**
      Run: `c=$(mktemp -d) || exit 1; trap 'rm -rf "$c"' EXIT; npm ci --cache "$c" --ignore-scripts --no-audit --no-fund && npm test && printf '%s\n' PASS`
      Expected: PASS
      This gate asserts only against local fake responses and loopback.

- [ ] **Step 5: Commit (kernel-performed — no agent runs this).**
      Message: `feat: validate the exact public Testnet evidence pair`

### Task 3: Serve and render the one-click exhibit review

**Files:**
- Create: `src/server.ts`
- Create: `src/start.ts`
- Create: `src/page.ts`
- Create: `web/index.html`
- Create: `web/style.css`
- Test: `tests/server.test.mjs`

**Depends on:** Task 1, Task 2
**Effort:** high
**Model tier:** top
**Provides:** `createClaimServer(check?: () => Promise<CheckResult>): Server`, `GET /api/check -> CheckResult`, `URL http://127.0.0.1:4173/`
**Requires:** `npm run build`, `npm test`, `npm start`, `type CheckResult`, `readHorizon(fetcher?: typeof fetch, budgetMs?: number): Promise<CheckResult>`

- [ ] **Step 1: Write `tests/server.test.mjs`.** The upstream literal signatures are `npm run build`, `npm test`, `npm start`, `readHorizon(fetcher?: typeof fetch, budgetMs?: number): Promise<CheckResult>`, and `type CheckResult`: `{ kind: 'ready'; hash: string; id: string; successful: boolean; type: 'create_account' | 'set_options' } | { kind: 'unavailable'; reason: 'transport' | 'malformed' | 'mismatch' }`.
      ```js
      import test from 'node:test';
      import assert from 'node:assert/strict';
      import { createServer } from 'node:http';
      import { once } from 'node:events';
      import { createClaimServer } from '../dist/server.js';
      import { readHorizon } from '../dist/proof.js';

      const hash = '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd';
      const id = '27442934055964673';
      const good = { kind: 'ready', hash, id, successful: true, type: 'create_account' };
      const malformed = () => new Response('null', { headers: { 'Content-Type': 'application/json' } });
      const tx = { id: hash, hash, successful: true, operation_count: 1 };
      const wrongOp = { id: '27442934055976961', type: 'create_account', transaction_hash: hash, transaction_successful: true };
      const answer = (data) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
      async function using(server, visit) {
        server.listen(0, '127.0.0.1');
        await once(server, 'listening');
        try {
          await visit('http://127.0.0.1:' + server.address().port);
        } finally {
          server.closeAllConnections();
          await new Promise((resolve) => server.close(resolve));
        }
      }
      test('initial page and assets make no Horizon call; narrow route has no parameters or alternative methods', async () => {
        let count = 0;
        const server = createClaimServer(async () => { count++; return good; });
        await using(server, async (base) => {
          const page = await fetch(base + '/');
          assert.equal(page.status, 200);
          const html = await page.text();
          assert.match(html, /Illustration, not evidence/);
          assert.match(html, /Check against Testnet/);
          assert.equal((html.match(/Not checked yet/g) ?? []).length, 3);
          assert.ok(html.includes('https://horizon-testnet.stellar.org/transactions/' + hash));
          assert.ok(html.includes('https://horizon-testnet.stellar.org/operations/' + id));
          for (const url of ['/page.js', '/style.css']) assert.equal((await fetch(base + url)).status, 200);
          assert.equal((await fetch(base + '/api/check?url=elsewhere')).status, 404);
          assert.equal((await fetch(base + '/api/check', { method: 'POST' })).status, 405);
          assert.equal((await fetch(base + '/dist/proof.js')).status, 404);
          assert.equal(count, 0);
          const checked = await fetch(base + '/api/check');
          assert.equal(checked.headers.get('cache-control'), 'no-store');
          assert.deepEqual(await checked.json(), good);
          assert.equal(count, 1);
        });
      });
      test('actual adapter + local app path preserves competing-error categories and aborts a stalled body', async () => {
        let bodyStarted = false;
        const upstream = createServer((_req, res) => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.write('{');
          bodyStarted = true;
        });
        await using(upstream, async (stallRoot) => {
          let attempt = 0;
          const checker = () => {
            const which = attempt++;
            return readHorizon(async (url, init) => {
              const isTx = String(url).includes('/transactions/');
              if (which === 0) return isTx ? new Response(null, { status: 429 }) : malformed();
              if (which === 1) return isTx ? malformed() : answer(wrongOp);
              if (which === 2) return answer(isTx ? tx : wrongOp);
              return isTx ? fetch(stallRoot, init) : answer(wrongOp);
            }, which === 3 ? 400 : 1000);
          };
          await using(createClaimServer(checker), async (base) => {
            for (const reason of ['transport', 'malformed', 'mismatch', 'transport']) {
              const response = await fetch(base + '/api/check');
              assert.equal(response.status, 200);
              assert.deepEqual(await response.json(), { kind: 'unavailable', reason });
            }
            assert.equal(bodyStarted, true);
          });
        });
      });
      test('local checker errors never expose raw details', async () => {
        await using(createClaimServer(async () => { throw new Error('raw upstream'); }), async (base) => {
          assert.deepEqual(await (await fetch(base + '/api/check')).json(), { kind: 'unavailable', reason: 'transport' });
        });
      });
      ```

- [ ] **Step 2: Confirm missing loopback application is red.**
      Run: `node --test tests/server.test.mjs`
      Expected: FAIL with ERR_MODULE_NOT_FOUND for dist/server.js.

- [ ] **Step 3: Write `src/server.ts` and `src/start.ts`.**
      ```ts
      // src/server.ts
      import { readFile } from 'node:fs/promises';
      import { createServer, type Server } from 'node:http';
      import { readHorizon, type CheckResult } from './proof.js';

      const page = { file: new URL('../web/index.html', import.meta.url), type: 'text/html; charset=utf-8' };
      const style = { file: new URL('../web/style.css', import.meta.url), type: 'text/css; charset=utf-8' };
      const script = { file: new URL('./page.js', import.meta.url), type: 'text/javascript; charset=utf-8' };

      export function createClaimServer(check: () => Promise<CheckResult> = readHorizon): Server {
        return createServer(async (req, res) => {
          res.setHeader('Cache-Control', 'no-store');
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Content-Security-Policy',
            "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
          if (req.method !== 'GET') {
            res.writeHead(405, { Allow: 'GET' }).end();
            return;
          }
          if (req.url === '/api/check') {
            let result: CheckResult;
            try { result = await check(); }
            catch { result = { kind: 'unavailable', reason: 'transport' }; }
            if (!res.destroyed) res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(result));
            return;
          }
          const asset = req.url === '/' ? page : req.url === '/style.css' ? style : req.url === '/page.js' ? script : undefined;
          if (asset === undefined) { res.writeHead(404).end(); return; }
          try {
            const bytes = await readFile(asset.file);
            res.writeHead(200, { 'Content-Type': asset.type }).end(bytes);
          } catch {
            res.writeHead(500).end('Local application asset unavailable.');
          }
        });
      }
      ```
      ```ts
      // src/start.ts
      import { createClaimServer } from './server.js';

      const server = createClaimServer();
      server.once('error', (error: Error) => {
        console.error('Claim Split could not start on http://127.0.0.1:4173/: ' + error.message);
        process.exitCode = 1;
      });
      server.listen(4173, '127.0.0.1', () => console.log('Claim Split: http://127.0.0.1:4173/'));
      ```

- [ ] **Step 4: Write `web/index.html`.**
      ```html
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Claim Split</title>
        <link rel="stylesheet" href="/style.css">
        <script type="module" src="/page.js"></script>
      </head>
      <body>
        <main>
          <header>
            <p class="badge">Stellar Testnet · Teaching example</p>
            <h1>Claim Split</h1>
            <p class="intro">A receipt can support one sentence without proving the whole label.</p>
          </header>
          <section class="instruction" aria-label="Review controls">
            <div class="receipt">
              <strong aria-hidden="true" class="seal">✓</strong>
              <span>Illustration, not evidence</span>
            </div>
            <div class="action">
              <button type="button" id="check">Check against Testnet</button>
              <p id="notice" role="status" aria-atomic="true"></p>
            </div>
          </section>
          <section aria-label="Exhibit caption review" class="claims">
            <article aria-labelledby="claim-transaction">
              <p class="index">01 / TRANSACTION</p>
              <h2 id="claim-transaction">The cited transaction succeeded.</h2>
              <p id="tx-status" class="status">Not checked yet</p>
              <p id="tx-reason" class="reason"></p>
              <a id="tx-link" href="https://horizon-testnet.stellar.org/transactions/034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd">Transaction JSON</a>
            </article>
            <article aria-labelledby="claim-operation">
              <p class="index">02 / OPERATION</p>
              <h2 id="claim-operation">The cited operation type was Set Options.</h2>
              <p id="op-status" class="status">Not checked yet</p>
              <p id="op-reason" class="reason"></p>
              <a id="op-link" href="https://horizon-testnet.stellar.org/operations/27442934055964673">Operation JSON</a>
            </article>
            <article aria-labelledby="claim-physical">
              <p class="index">03 / PHYSICAL CLAIM</p>
              <h2 id="claim-physical">A student received a physical prize.</h2>
              <p id="scope-status" class="status">Not checked yet</p>
              <p id="scope-reason" class="reason"></p>
            </article>
          </section>
          <section id="details" aria-label="Observed source fields" hidden>
            <p class="badge">Live Stellar Testnet · Horizon</p>
            <p id="details-tx"></p>
            <p id="details-op"></p>
          </section>
          <footer>Public Stellar Testnet records are teaching inputs. The exhibit caption is fictional.</footer>
        </main>
      </body>
      </html>
      ```

- [ ] **Step 5: Write `web/style.css`.**
      ```css
      :root {
        color-scheme: light;
        font-family: system-ui, sans-serif;
        color: #132c2a;
        background: #f5f3ea;
        line-height: 1.5;
      }
      body { margin: 0; }
      main { width: min(71rem, 100% - 2rem); margin: 0 auto; padding-block: clamp(2rem, 8vh, 5rem) 2rem; }
      h1 { font-family: Georgia, serif; font-size: clamp(3rem, 9vw, 6rem); line-height: .96; margin: .8rem 0; }
      .badge, .index { font-size: .8rem; font-weight: 800; letter-spacing: .08em; }
      .badge { background: #dbe8dd; border-radius: .3rem; padding: .35rem .65rem; display: inline-block; margin: 0; }
      .intro { font-size: clamp(1rem, 2.5vw, 1.3rem); max-width: 37rem; }
      .instruction { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-block: 1.6rem; }
      .receipt { display: flex; align-items: center; gap: .65rem; padding: .6rem .85rem; background: #fffefa; border: 1px dashed #768780; }
      .seal { display: grid; place-items: center; background: #265b3e; color: white; width: 1.6rem; height: 1.6rem; border-radius: 50%; }
      .action { display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; }
      button { font: inherit; font-weight: 700; color: white; background: #153f38; border: 2px solid #153f38; padding: .7rem 1rem; border-radius: .4rem; cursor: pointer; }
      button[aria-disabled="true"] { cursor: progress; background: #465f59; }
      :focus-visible { outline: 3px solid #92400e; outline-offset: 4px; }
      #notice { margin: 0; }
      .claims { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .8rem; }
      article, #details { background: #fffefa; border: 1px solid #89948b; border-radius: .5rem; padding: 1rem; }
      h2 { font-family: Georgia, serif; font-size: 1.25rem; line-height: 1.25; }
      .index, .reason { color: #354843; }
      .status { font-weight: 800; }
      .status[data-tone="match"] { color: #225734; }
      .status[data-tone="conflict"] { color: #9a391f; }
      a { color: #174b62; font-weight: 650; text-underline-offset: .16em; }
      #details { margin-top: 1rem; overflow-wrap: anywhere; }
      #details p { margin-block: .4rem; }
      footer { font-size: .84rem; margin-top: 1.2rem; }
      [hidden] { display: none; }
      @media (max-width: 44rem) { .claims { grid-template-columns: 1fr; } }
      ```

- [ ] **Step 6: Write `src/page.ts`.**
      ```ts
      import type { CheckResult } from './proof.js';

      function element(id: string): HTMLElement {
        const found = document.getElementById(id);
        if (found === null) throw new Error('Missing page element: ' + id);
        return found;
      }
      const button = element('check');
      const notice = element('notice');
      const details = element('details');
      const detailsTx = element('details-tx');
      const detailsOp = element('details-op');
      const transactionURL = element('tx-link').getAttribute('href');
      const operationURL = element('op-link').getAttribute('href');
      const reasons = {
        transport: 'Both Testnet records couldn’t be read right now. Check again.',
        malformed: 'Testnet returned a record this example can’t read. No verdict was made.',
        mismatch: 'The returned records didn’t match the cited pair. No verdict was made.'
      } as const;
      const unavailable: CheckResult = { kind: 'unavailable', reason: 'transport' };
      let running = false;

      function row(rowId: string, label: string, reason: string, tone: string): void {
        const status = element(rowId + '-status');
        status.textContent = label;
        status.dataset.tone = tone;
        element(rowId + '-reason').textContent = reason;
      }

      function decode(value: unknown): CheckResult {
        if (typeof value !== 'object' || value === null || Array.isArray(value)) return unavailable;
        const v = value as Record<string, unknown>;
        if (v.kind === 'unavailable' && (v.reason === 'transport' || v.reason === 'malformed' || v.reason === 'mismatch')) {
          return { kind: 'unavailable', reason: v.reason };
        }
        if (v.kind !== 'ready' || typeof v.hash !== 'string' || typeof v.id !== 'string' ||
          transactionURL !== 'https://horizon-testnet.stellar.org/transactions/' + v.hash ||
          operationURL !== 'https://horizon-testnet.stellar.org/operations/' + v.id ||
          typeof v.successful !== 'boolean' || (v.type !== 'set_options' && v.type !== 'create_account')) return unavailable;
        return { kind: 'ready', hash: v.hash, id: v.id, successful: v.successful, type: v.type };
      }

      async function readCheck(): Promise<CheckResult> {
        const controller = new AbortController();
        const started = performance.now();
        const timer = window.setTimeout(() => controller.abort(), 15_000);
        try {
          const response = await fetch('/api/check', {
            method: 'GET', cache: 'no-store', redirect: 'error', credentials: 'omit', signal: controller.signal
          });
          if (response.status !== 200) return unavailable;
          const value: unknown = await response.json();
          return controller.signal.aborted || performance.now() - started >= 15_000 ? unavailable : decode(value);
        } catch {
          return unavailable;
        } finally {
          window.clearTimeout(timer);
        }
      }

      async function check(): Promise<void> {
        if (running) return;
        running = true;
        button.setAttribute('aria-disabled', 'true');
        row('tx', 'Checking…', '', '');
        row('op', 'Checking…', '', '');
        details.hidden = true;
        detailsTx.textContent = '';
        detailsOp.textContent = '';
        notice.textContent = 'Checking Testnet…';

        const result = await readCheck();
        row('scope', 'Outside this source', 'A Testnet receipt cannot show whether a physical prize was handed over. Verify that separately.', '');
        if (result.kind === 'unavailable') {
          row('tx', 'Unavailable', reasons[result.reason], '');
          row('op', 'Unavailable', reasons[result.reason], '');
          notice.textContent = 'Testnet check unavailable. No factual verdict.';
        } else {
          const isSetOptions = result.type === 'set_options';
          const kind = isSetOptions ? 'Set Options' : 'Create Account';
          row('tx', result.successful ? 'Matches' : 'Conflicts',
            'The transaction reports successful: ' + String(result.successful) + '.',
            result.successful ? 'match' : 'conflict');
          row('op', isSetOptions ? 'Matches' : 'Conflicts',
            isSetOptions ? 'Horizon reports Set Options (set_options).' : 'Horizon reports Create Account (create_account), not Set Options.',
            isSetOptions ? 'match' : 'conflict');
          detailsTx.textContent = 'Transaction ' + result.hash + ' · ' + (result.successful ? 'Succeeded' : 'Did not succeed');
          detailsOp.textContent = 'Operation ' + result.id + ' · ' + kind + ' (' + result.type + ')';
          details.hidden = false;
          notice.textContent = 'Testnet check complete. Review the three results below.';
        }

        running = false;
        button.removeAttribute('aria-disabled');
      }
      button.addEventListener('click', () => { void check(); });
      ```

- [ ] **Step 7: Run the clean-install application gate.**
      Run: `c=$(mktemp -d) || exit 1; trap 'rm -rf "$c"' EXIT; npm ci --cache "$c" --ignore-scripts --no-audit --no-fund && npm test && printf '%s\n' PASS`
      Expected: PASS
      The gate exercises actual loopback HTTP, adapter, body abort, priority and local routing; it is not a live proof.

- [ ] **Step 8: Commit (kernel-performed — no agent runs this).**
      Message: `feat: render the one-click exhibit review locally`

### Task 4: Prove browser failures offline and the live money shot separately

**Files:**
- Create: `tests/browser/package.json`
- Create: `tests/browser/package-lock.json`
- Create: `tests/browser/harness.mjs`
- Test: `tests/browser/offline.test.mjs`
- Test: `tests/browser/live.test.mjs`

**Depends on:** Task 1, Task 2, Task 3
**Effort:** high
**Provides:** `node --test tests/browser/offline.test.mjs`, `node --test tests/browser/live.test.mjs`
**Requires:** `npm run build`, `npm test`, `npm start`, `type CheckResult`, `createClaimServer(check?: () => Promise<CheckResult>): Server`, `GET /api/check -> CheckResult`, `URL http://127.0.0.1:4173/`

- [ ] **Step 1: Write `tests/browser/offline.test.mjs`.** Upstream `npm run build` emits the application and `npm test` builds first; `createClaimServer(check?: () => Promise<CheckResult>): Server` accepts the in-process test seam; `GET /api/check -> CheckResult` is the production route. `type CheckResult` is `{ kind: 'ready'; hash: string; id: string; successful: boolean; type: 'create_account' | 'set_options' } | { kind: 'unavailable'; reason: 'transport' | 'malformed' | 'mismatch' }`. This offline test uses an ephemeral loopback port; the separate live test uses `npm start` and `URL http://127.0.0.1:4173/`.
      ```js
      import test from 'node:test';
      import assert from 'node:assert/strict';
      import { withBrowserApp, expectVisibleText, hash, id } from './harness.mjs';

      test('offline real UI: keyboard, duplicate activation, delayed response and stale detail removal', { timeout: 35_000 }, async () => {
        let count = 0;
        let finish;
        let entered;
        const delayed = new Promise((resolve) => { finish = resolve; });
        const pendingRequest = new Promise((resolve) => { entered = resolve; });
        const checker = async () => {
          count += 1;
          if (count === 1) return { kind: 'ready', hash, id, successful: true, type: 'create_account' };
          if (count === 2) return { kind: 'ready', hash, id, successful: false, type: 'create_account' };
          if (count === 3) return { kind: 'ready', hash, id, successful: true, type: 'set_options' };
          if (count === 4) { entered(); return delayed; }
          if (count === 5) return { kind: 'unavailable', reason: 'mismatch' };
          return { kind: 'ready', hash, id, successful: 'true', type: 'create_account' };
        };

        await withBrowserApp(async (page, url) => {
          await page.clock.install();
          try {
            await page.goto(url);
            const button = page.getByRole('button', { name: 'Check against Testnet' });
            assert.equal(await page.getByText('Not checked yet', { exact: true }).count(), 3);
            assert.equal(count, 0);
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'check');
            await page.keyboard.press('Enter');
            await expectVisibleText(page, 'tx-status', 'Matches');
            await expectVisibleText(page, 'op-status', 'Conflicts');
            await expectVisibleText(page, 'scope-status', 'Outside this source');
            await button.click();
            await expectVisibleText(page, 'tx-status', 'Conflicts');
            await expectVisibleText(page, 'op-status', 'Conflicts');
            assert.match(await page.locator('#tx-reason').textContent(), /successful: false/);
            assert.match(await page.locator('#op-reason').textContent(), /create_account/);
            await button.click();
            await expectVisibleText(page, 'tx-status', 'Matches');
            await expectVisibleText(page, 'op-status', 'Matches');
            assert.match(await page.locator('#tx-reason').textContent(), /successful: true/);
            assert.match(await page.locator('#op-reason').textContent(), /set_options/);
            assert.equal(await page.getByText('Live Stellar Testnet · Horizon', { exact: true }).isVisible(), true);
            assert.ok((await page.locator('#details-tx').textContent()).includes(hash));

            await page.keyboard.press('Enter');
            const enteredInTime = await Promise.race([
              pendingRequest.then(() => true),
              new Promise((resolve) => {
                AbortSignal.timeout(5_000).addEventListener('abort', () => resolve(false), { once: true });
              })
            ]);
            assert.equal(enteredInTime, true);
            await expectVisibleText(page, 'tx-status', 'Checking…');
            assert.equal(await button.getAttribute('aria-disabled'), 'true');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'check');
            assert.equal(await page.locator('#details').isVisible(), false);
            assert.equal(await page.locator('#details-tx').textContent(), '');
            assert.equal(await page.locator('#details-op').textContent(), '');
            await button.dispatchEvent('click');
            assert.equal(count, 4);
            await page.clock.runFor(15_010);
            await expectVisibleText(page, 'tx-status', 'Unavailable');
            await expectVisibleText(page, 'op-status', 'Unavailable');
            await expectVisibleText(page, 'scope-status', 'Outside this source');
            assert.match(await page.locator('#tx-reason').textContent(), /couldn’t be read/);
            assert.equal(await page.locator('#details').isVisible(), false);
            finish({ kind: 'ready', hash, id, successful: true, type: 'create_account' });
            await page.clock.runFor(50);
            await expectVisibleText(page, 'tx-status', 'Unavailable');

            await button.click();
            await expectVisibleText(page, 'tx-status', 'Unavailable');
            assert.match(await page.locator('#tx-reason').textContent(), /didn’t match/);
            await button.click();
            await expectVisibleText(page, 'tx-status', 'Unavailable');
            await expectVisibleText(page, 'op-status', 'Unavailable');
            assert.match(await page.locator('#op-reason').textContent(), /couldn’t be read/);
            assert.equal(await page.locator('#details').isVisible(), false);
            assert.equal(count, 6);
          } finally {
            finish({ kind: 'unavailable', reason: 'transport' });
          }
        }, checker);
      });
      ```

- [ ] **Step 2: Write `tests/browser/live.test.mjs`.** The live case uses upstream `npm start` at the fixed `URL http://127.0.0.1:4173/` and passes no injected checker, route fixture, playback or configured URL.
      ```js
      import test from 'node:test';
      import assert from 'node:assert/strict';
      import { mkdtemp } from 'node:fs/promises';
      import { join } from 'node:path';
      import { withStartedApp, expectVisibleText, hash, id } from './harness.mjs';

      const captureRoot = '/tmp';
      test('live browser: one actual Testnet click yields the exact three outcomes and sources', { timeout: 65_000 }, async () => {
        await withStartedApp(async (page, url) => {
          assert.equal(url, 'http://127.0.0.1:4173/');
          const navigation = await page.goto(url);
          assert.equal(navigation.status(), 200);
          assert.equal(new URL(page.url()).href, url);
          assert.equal(await page.getByText('Not checked yet', { exact: true }).count(), 3);
          assert.equal(await page.locator('#details').isVisible(), false);
          const api = '/api/check';
          let count = 0;
          page.on('request', (request) => {
            if (new URL(request.url()).pathname === api) count++;
          });
          const response = page.waitForResponse((r) => new URL(r.url()).pathname === api, { timeout: 16_000 });
          await page.getByRole('button', { name: 'Check against Testnet' }).click();
          assert.equal((await response).status(), 200);
          await expectVisibleText(page, 'tx-status', 'Matches', 16_000);
          await expectVisibleText(page, 'op-status', 'Conflicts');
          await expectVisibleText(page, 'scope-status', 'Outside this source');
          assert.equal(count, 1);
          assert.equal(await page.getByText('Live Stellar Testnet · Horizon', { exact: true }).isVisible(), true);
          assert.ok((await page.locator('#details-tx').textContent()).includes(hash + ' · Succeeded'));
          assert.ok((await page.locator('#details-op').textContent()).includes(id + ' · Create Account (create_account)'));
          assert.equal(await page.getByRole('link', { name: 'Transaction JSON' }).getAttribute('href'),
            'https://horizon-testnet.stellar.org/transactions/' + hash);
          assert.equal(await page.getByRole('link', { name: 'Operation JSON' }).getAttribute('href'),
            'https://horizon-testnet.stellar.org/operations/' + id);
          if (process.env.CLAIM_SPLIT_LIVE_SCREENSHOT === '1') {
            const folder = await mkdtemp(join(captureRoot, 'claim-split-capture-'));
            const path = join(folder, 'claim-split-stellar-testnet.png');
            await page.screenshot({ path, fullPage: true, animations: 'disabled' });
            console.log('Verified live UI screenshot (outside checkout): ' + path);
          }
        });
      });
      ```

- [ ] **Step 3: Confirm acceptance tests are red without their harness.**
      Run: `node --test tests/browser/offline.test.mjs`
      Expected: FAIL with ERR_MODULE_NOT_FOUND for harness.mjs.

- [ ] **Step 4: Write `tests/browser/package.json`.** This separate exact install is for cloud verification on Linux x64 only, not a product requirement.
      ```json
      {
        "name": "claim-split-browser-qa",
        "version": "1.0.0",
        "private": true,
        "type": "module",
        "engines": { "node": ">=22.12.0" },
        "devDependencies": { "@sparticuz/chromium": "141.0.0", "playwright-core": "1.56.1" }
      }
      ```

- [ ] **Step 5: Write `tests/browser/package-lock.json` from these exact bytes.**
      ```json
      {
        "name": "claim-split-browser-qa",
        "version": "1.0.0",
        "lockfileVersion": 3,
        "requires": true,
        "packages": {
          "": {
            "name": "claim-split-browser-qa",
            "version": "1.0.0",
            "devDependencies": {
              "@sparticuz/chromium": "141.0.0",
              "playwright-core": "1.56.1"
            },
            "engines": {
              "node": ">=22.12.0"
            }
          },
          "node_modules/@sparticuz/chromium": {
            "version": "141.0.0",
            "resolved": "https://registry.npmjs.org/@sparticuz/chromium/-/chromium-141.0.0.tgz",
            "integrity": "sha512-JsTp4AqgStkqKki4dUpEM0GoisAjQhsqZ1lQTNMSKK5A9pw6BbIuIvv2HVYMYzSZGyDdQNJYBPPDg2eggCkezA==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "follow-redirects": "^1.15.11",
              "tar-fs": "^3.1.1"
            },
            "engines": {
              "node": ">=20.11.0"
            }
          },
          "node_modules/b4a": {
            "version": "1.9.1",
            "resolved": "https://registry.npmjs.org/b4a/-/b4a-1.9.1.tgz",
            "integrity": "sha512-wQ4kgHP47WD4hWCOU8O5F+uqRpalCJLHxWmuY8KSjg2TttSIe7UP/MRvXHQi7jiV5B6N0aVWnMEZed0rDYtGdg==",
            "dev": true,
            "license": "Apache-2.0",
            "peerDependencies": {
              "react-native-b4a": "*"
            },
            "peerDependenciesMeta": {
              "react-native-b4a": {
                "optional": true
              }
            }
          },
          "node_modules/bare-buffer": {
            "version": "3.7.4",
            "resolved": "https://registry.npmjs.org/bare-buffer/-/bare-buffer-3.7.4.tgz",
            "integrity": "sha512-J7JAMtFcCrE9/5BtnexA+iyxoZB23YYmY0UHxtAyYMt531pex700+phkJ0ofqczoJAzBYVo10ZivEkKgq/7dSQ==",
            "dev": true,
            "license": "Apache-2.0",
            "engines": {
              "bare": ">=1.20.0"
            }
          },
          "node_modules/bare-events": {
            "version": "2.10.3",
            "resolved": "https://registry.npmjs.org/bare-events/-/bare-events-2.10.3.tgz",
            "integrity": "sha512-FA6flBh37AHHzhKco3xneGIfGYaMiPw1D5mn7SlWkqV/QLLqi46ZOSzULnaiATntxshiB1OAdte+B1bHnIw38Q==",
            "dev": true,
            "license": "Apache-2.0",
            "peerDependencies": {
              "bare-abort-controller": "*"
            },
            "peerDependenciesMeta": {
              "bare-abort-controller": {
                "optional": true
              }
            }
          },
          "node_modules/bare-fs": {
            "version": "4.10.0",
            "resolved": "https://registry.npmjs.org/bare-fs/-/bare-fs-4.10.0.tgz",
            "integrity": "sha512-ETg4YPgkd8qKr3cgtcMMTgz0+Fk2szCuRpCnyKSfHKx8KsRwJrwMBNXkq80OU6o80O4o9iFe7+TYsAhB3UlaVw==",
            "dev": true,
            "license": "Apache-2.0",
            "dependencies": {
              "bare-events": "^2.5.4",
              "bare-path": "^3.0.0",
              "bare-stream": "^2.6.4",
              "bare-url": "^2.2.2"
            },
            "engines": {
              "bare": ">=1.28.0"
            },
            "peerDependencies": {
              "bare-buffer": "*"
            },
            "peerDependenciesMeta": {
              "bare-buffer": {
                "optional": true
              }
            }
          },
          "node_modules/bare-path": {
            "version": "3.1.3",
            "resolved": "https://registry.npmjs.org/bare-path/-/bare-path-3.1.3.tgz",
            "integrity": "sha512-8r+FVU/o4zcFmpCDqbqAYhHHbtXPP+cyZKo7DRGRWc7OLlNs4TMaSQEpXL/sIdzyEG0M7RHw4B7xYMGrTc+qrg==",
            "dev": true,
            "license": "Apache-2.0"
          },
          "node_modules/bare-stream": {
            "version": "2.13.4",
            "resolved": "https://registry.npmjs.org/bare-stream/-/bare-stream-2.13.4.tgz",
            "integrity": "sha512-PcrQ8lVLbiJscNm1Kez+Yp4Gy4AHGcN1lzwjvf5NybWen7VvEgUfyfnXYJ2zNqWnzOfCb1Abq6lH8ti0syQszA==",
            "dev": true,
            "license": "Apache-2.0",
            "dependencies": {
              "b4a": "^1.8.1",
              "streamx": "^2.25.0",
              "teex": "^1.0.1"
            },
            "peerDependencies": {
              "bare-abort-controller": "*",
              "bare-buffer": "*",
              "bare-events": "*"
            },
            "peerDependenciesMeta": {
              "bare-abort-controller": {
                "optional": true
              },
              "bare-buffer": {
                "optional": true
              },
              "bare-events": {
                "optional": true
              }
            }
          },
          "node_modules/bare-url": {
            "version": "2.7.0",
            "resolved": "https://registry.npmjs.org/bare-url/-/bare-url-2.7.0.tgz",
            "integrity": "sha512-48b3W9LRAceBrmsMr5IbSyC1MedLDfhOUOmpnBhCBNCPskfFf+2Ruo0uGn17BxfLTjBavg4bfAOZKRXWRAF1gg==",
            "dev": true,
            "license": "Apache-2.0",
            "dependencies": {
              "bare-buffer": "^3.0.0",
              "bare-path": "^3.0.0"
            }
          },
          "node_modules/end-of-stream": {
            "version": "1.4.5",
            "resolved": "https://registry.npmjs.org/end-of-stream/-/end-of-stream-1.4.5.tgz",
            "integrity": "sha512-ooEGc6HP26xXq/N+GCGOT0JKCLDGrq2bQUZrQ7gyrJiZANJ/8YDTxTpQBXGMn+WbIQXNVpyWymm7KYVICQnyOg==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "once": "^1.4.0"
            }
          },
          "node_modules/events-universal": {
            "version": "1.0.1",
            "resolved": "https://registry.npmjs.org/events-universal/-/events-universal-1.0.1.tgz",
            "integrity": "sha512-LUd5euvbMLpwOF8m6ivPCbhQeSiYVNb8Vs0fQ8QjXo0JTkEHpz8pxdQf0gStltaPpw0Cca8b39KxvK9cfKRiAw==",
            "dev": true,
            "license": "Apache-2.0",
            "dependencies": {
              "bare-events": "^2.7.0"
            }
          },
          "node_modules/fast-fifo": {
            "version": "1.3.2",
            "resolved": "https://registry.npmjs.org/fast-fifo/-/fast-fifo-1.3.2.tgz",
            "integrity": "sha512-/d9sfos4yxzpwkDkuN7k2SqFKtYNmCTzgfEpz82x34IM9/zc8KGxQoXg1liNC/izpRM/MBdt44Nmx41ZWqk+FQ==",
            "dev": true,
            "license": "MIT"
          },
          "node_modules/follow-redirects": {
            "version": "1.16.3",
            "resolved": "https://registry.npmjs.org/follow-redirects/-/follow-redirects-1.16.3.tgz",
            "integrity": "sha512-toOSoqN6d51Wjf1aOFJYcoVv1aND9rj/CwjLU0Vz40oDuSpWDayCeKe4JpL5NL0WdFvoOOCI3BRo69HahjbR1A==",
            "dev": true,
            "funding": [
              {
                "type": "individual",
                "url": "https://github.com/sponsors/RubenVerborgh"
              }
            ],
            "license": "MIT",
            "engines": {
              "node": ">=4.0"
            },
            "peerDependenciesMeta": {
              "debug": {
                "optional": true
              }
            }
          },
          "node_modules/once": {
            "version": "1.4.0",
            "resolved": "https://registry.npmjs.org/once/-/once-1.4.0.tgz",
            "integrity": "sha512-lNaJgI+2Q5URQBkccEKHTQOPaXdUxnZZElQTZY0MFUAuaEqe1E+Nyvgdz/aIyNi6Z9MzO5dv1H8n58/GELp3+w==",
            "dev": true,
            "license": "ISC",
            "dependencies": {
              "wrappy": "1"
            }
          },
          "node_modules/playwright-core": {
            "version": "1.56.1",
            "resolved": "https://registry.npmjs.org/playwright-core/-/playwright-core-1.56.1.tgz",
            "integrity": "sha512-hutraynyn31F+Bifme+Ps9Vq59hKuUCz7H1kDOcBs+2oGguKkWTU50bBWrtz34OUWmIwpBTWDxaRPXrIXkgvmQ==",
            "dev": true,
            "license": "Apache-2.0",
            "bin": {
              "playwright-core": "cli.js"
            },
            "engines": {
              "node": ">=18"
            }
          },
          "node_modules/pump": {
            "version": "3.0.4",
            "resolved": "https://registry.npmjs.org/pump/-/pump-3.0.4.tgz",
            "integrity": "sha512-VS7sjc6KR7e1ukRFhQSY5LM2uBWAUPiOPa/A3mkKmiMwSmRFUITt0xuj+/lesgnCv+dPIEYlkzrcyXgquIHMcA==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "end-of-stream": "^1.1.0",
              "once": "^1.3.1"
            }
          },
          "node_modules/streamx": {
            "version": "2.28.1",
            "resolved": "https://registry.npmjs.org/streamx/-/streamx-2.28.1.tgz",
            "integrity": "sha512-zEzXb0s5Cds7tqMH6rhZ05lcJydCWiQPEwiNngVqzsxCc962vLY4Uw+mW7od8kDH258k2Uz/JrOkdIAAhSh9VA==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "events-universal": "^1.0.0",
              "fast-fifo": "^1.3.2",
              "text-decoder": "^1.1.0"
            }
          },
          "node_modules/tar-fs": {
            "version": "3.1.4",
            "resolved": "https://registry.npmjs.org/tar-fs/-/tar-fs-3.1.4.tgz",
            "integrity": "sha512-S0lrlrJkynj6otwBGsd+1YHWvbgac42+LeHavSzgokehNdiRg1D4eGFDi1cceiG1fQlSTnnss+agdRQl5Bb1DA==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "pump": "^3.0.0",
              "tar-stream": "^3.3.0"
            },
            "optionalDependencies": {
              "bare-fs": "^4.0.1",
              "bare-path": "^3.0.0"
            }
          },
          "node_modules/tar-stream": {
            "version": "3.3.0",
            "resolved": "https://registry.npmjs.org/tar-stream/-/tar-stream-3.3.0.tgz",
            "integrity": "sha512-rQZZfW2Q4YDCFJyP8KFDG+gfMzcOHaMYq0gb9jzH2gsK0P5qXVpu+UoKE1qaZcs3/R6QVkJr2228nlZoM1V5PA==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "b4a": "^1.9.0",
              "bare-fs": "^4.8.2",
              "fast-fifo": "^1.3.2",
              "streamx": "^2.28.1"
            }
          },
          "node_modules/teex": {
            "version": "1.0.1",
            "resolved": "https://registry.npmjs.org/teex/-/teex-1.0.1.tgz",
            "integrity": "sha512-eYE6iEI62Ni1H8oIa7KlDU6uQBtqr4Eajni3wX7rpfXD8ysFx8z0+dri+KWEPWpBsxXfxu58x/0jvTVT1ekOSg==",
            "dev": true,
            "license": "MIT",
            "dependencies": {
              "streamx": "^2.12.5"
            }
          },
          "node_modules/text-decoder": {
            "version": "1.2.7",
            "resolved": "https://registry.npmjs.org/text-decoder/-/text-decoder-1.2.7.tgz",
            "integrity": "sha512-vlLytXkeP4xvEq2otHeJfSQIRyWxo/oZGEbXrtEEF9Hnmrdly59sUbzZ/QgyWuLYHctCHxFF4tRQZNQ9k60ExQ==",
            "dev": true,
            "license": "Apache-2.0",
            "dependencies": {
              "b4a": "^1.6.4"
            }
          },
          "node_modules/wrappy": {
            "version": "1.0.2",
            "resolved": "https://registry.npmjs.org/wrappy/-/wrappy-1.0.2.tgz",
            "integrity": "sha512-l4Sp/DRseor9wL6EvV2+TuQn63dMkPjZ/sp9XkghTEbV9KlPS1xUsZ3u7/IQO4wxtcFB4bgpQPRcR3QCvezPcQ==",
            "dev": true,
            "license": "ISC"
          }
        }
      }
      ```

- [ ] **Step 6: Write `tests/browser/harness.mjs`.** The runner only allows browser loopback asset/API requests. Offline uses the injected server on an ephemeral port; live must launch its own documented `npm start`, wait for its successful-bind message, verify the fixed URL and kill only its process group. A pre-existing listener cannot produce that owned readiness message. Isolate browser extraction and caches, then remove them.
      ```js
      import assert from 'node:assert/strict';
      import { once } from 'node:events';
      import { spawn } from 'node:child_process';
      import { setTimeout as delay } from 'node:timers/promises';
      import { mkdtemp, mkdir, rm } from 'node:fs/promises';
      import { tmpdir } from 'node:os';
      import { join } from 'node:path';
      import { chromium } from 'playwright-core';
      import { createClaimServer } from '../../dist/server.js';

      export const hash = '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd';
      export const id = '27442934055964673';

      export async function expectVisibleText(page, id, text, timeout = 5000) {
        await page.waitForFunction(({ id, text }) => {
          const row = document.getElementById(id);
          return row?.textContent === text && row.getClientRects().length > 0;
        }, { id, text }, { timeout });
        assert.equal(await page.locator('#' + id).textContent(), text);
      }

      async function withBrowser(work) {
        assert.equal(process.platform, 'linux');
        assert.equal(process.arch, 'x64');
        const root = await mkdtemp(join(tmpdir(), 'claim-split-browser-'));
        const env = { TMPDIR: process.env.TMPDIR, XDG_CACHE_HOME: process.env.XDG_CACHE_HOME };
        let browser;
        try {
          process.env.TMPDIR = root;
          process.env.XDG_CACHE_HOME = join(root, 'cache');
          await mkdir(process.env.XDG_CACHE_HOME);
          const { default: binary } = await import('@sparticuz/chromium');
          browser = await chromium.launch({
            executablePath: await binary.executablePath(), args: binary.args, headless: true, timeout: 20_000
          });
          await work(browser);
        } finally {
          try {
            if (browser !== undefined) await browser.close();
          } finally {
            for (const [key, previous] of Object.entries(env)) {
              if (previous === undefined) delete process.env[key];
              else process.env[key] = previous;
            }
            await rm(root, { recursive: true, force: true });
          }
        }
      }

      async function visit(browser, work, origin) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
        try {
          await context.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
          await work(await context.newPage(), origin + '/');
        } finally {
          await context.close();
        }
      }

      export async function withBrowserApp(work, checker) {
        assert.equal(typeof checker, 'function');
        await withBrowser(async (browser) => {
          const server = createClaimServer(checker);
          server.listen(0, '127.0.0.1');
          await once(server, 'listening');
          try {
            await visit(browser, work, 'http://127.0.0.1:' + server.address().port);
          } finally {
            server.closeAllConnections();
            await new Promise((resolve) => server.close(resolve));
          }
        });
      }

      function signalGroup(child, signal) {
        if (child.pid === undefined) return false;
        try {
          process.kill(-child.pid, signal);
          return true;
        } catch (error) {
          if (error.code === 'ESRCH') return false;
          throw error;
        }
      }

      export async function withStartedApp(work) {
        const origin = 'http://127.0.0.1:4173';
        const readyLine = 'Claim Split: ' + origin + '/';
        await withBrowser(async (browser) => {
          const cache = await mkdtemp(join(tmpdir(), 'claim-split-start-cache-'));
          let child;
          let closed;
          let closePromise;
          try {
            child = spawn('npm', ['start'], {
              cwd: new URL('../../', import.meta.url), detached: true, stdio: ['ignore', 'pipe', 'pipe'],
              env: { ...process.env, npm_config_cache: cache }
            });
            closePromise = new Promise((resolve) => child.once('close', (code, signal) => {
              closed = { code, signal };
              resolve(closed);
            }));
            let output = '';
            let stderr = '';
            child.stderr.setEncoding('utf8').on('data', (text) => { stderr = (stderr + text).slice(-4000); });
            const startup = new Promise((resolve, reject) => {
              child.once('error', reject);
              child.stdout.setEncoding('utf8').on('data', (text) => {
                output = (output + text).slice(-4000);
                if (output.split(/\r?\n/).includes(readyLine)) resolve(true);
              });
            });
            const state = await Promise.race([
              startup,
              closePromise.then(() => false),
              delay(18_000, false, { ref: false })
            ]);
            assert.equal(state, true, 'Owned npm start did not bind fixed loopback URL. ' + stderr);
            assert.equal(closed, undefined, 'Owned npm start exited before the browser proof');
            await visit(browser, work, origin);
            assert.equal(closed, undefined, 'Owned npm start exited during the browser proof');
          } finally {
            try {
              if (child && signalGroup(child, 'SIGTERM')) {
                await Promise.race([closePromise, delay(1_500, undefined, { ref: false })]);
                signalGroup(child, 'SIGKILL');
                await closePromise;
              }
            } finally {
              await rm(cache, { recursive: true, force: true });
            }
          }
        });
      }
      ```

- [ ] **Step 7: Run the clean-install browser and full product gate.** Re-run as written on the accepted build commit immediately before the demo. For a screenshot, prefix the gate with `export CLAIM_SPLIT_LIVE_SCREENSHOT=1;` and keep the resulting PNG with private authorized demo assets; the README marker is not a link to this temporary path. A missing/unusable source or browser is a failed gate: capture the reason, not offline success in its place.
      Run: `c=$(mktemp -d) || exit 1; trap 'rm -rf "$c"' EXIT; npm ci --cache "$c" --ignore-scripts --no-audit --no-fund && npm test && npm ci --prefix tests/browser --cache "$c" --ignore-scripts --no-audit --no-fund && node --test tests/browser/offline.test.mjs && node --test tests/browser/live.test.mjs && printf '%s\n' PASS`
      Expected: PASS
      Clean product tests precede the offline renderer gate and the separate live exact-pair test from the documented start command.

- [ ] **Step 8: Commit (kernel-performed — no agent runs this).**
      Message: `test: prove browser failure semantics and the live Testnet click`

### Task 5: Document the judge run path using locked schema R1

**Files:**
- Modify: `README.md`

**Depends on:** Task 1, Task 3, Task 4
**Effort:** medium
**Provides:** `README schema R1-web-app v1 + event-overlay`
**Requires:** `npm start`, `npm test`, `URL http://127.0.0.1:4173/`, `node --test tests/browser/offline.test.mjs`, `node --test tests/browser/live.test.mjs`

- [ ] **Step 1: Check schema red against the bootstrap README.** Use the Node check below as an exact adapter for the kit's UTF-8, case-sensitive stamp, ordered heading and fence checks; the one-line command has a nonzero failure exit. Portability rationale: no PowerShell assumed.
      Run: `node -e 'const lines=require("node:fs").readFileSync("README.md","utf8").split(/\r?\n/); const stamp="<!-- readme-schema: R1-web-app v1 + event-overlay -->"; const want=["# Claim Split","## Demo","## What it does","## Quickstart","## Built at Stellar Hacks: Full Orbit","## How it works","## Tech stack","## Run locally","## How to run","## License"]; let fence=false; const got=lines.filter(l=>{if(l.startsWith(String.fromCharCode(96).repeat(3))){fence=!fence;return false;}return !fence && /^#{1,2} /.test(l);}); const ok=!fence && lines[0]===stamp && JSON.stringify(got)===JSON.stringify(want); console.log(ok?"PASS":"FAIL"); process.exitCode=ok?0:1;'`
      Expected: FAIL; the bootstrap README does not satisfy the R1 stamp and headings.

- [ ] **Step 2: Replace `README.md` with exact R1-web-app v1 content.** Resolved heading order: `# Claim Split`, `## Demo`, `## What it does`, `## Quickstart`, `## Built at Stellar Hacks: Full Orbit`, `## How it works`, `## Tech stack`, `## Run locally`, `## How to run`, `## License`. The event overlay heading is exactly “How to run” from Details requirement 3 in committed `event.md`. No on-chain contract addresses or hosted live URL exist for this tool. The optional Roadmap is omitted. The two explicit post-build outputs are named asset markers only. The upstream runnable commands are `npm start`, `npm test` and the optional QA commands `node --test tests/browser/offline.test.mjs` and `node --test tests/browser/live.test.mjs`; local startup exports `URL http://127.0.0.1:4173/`.
      ````markdown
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
      ````

- [ ] **Step 3: Run the exact R1 + event-overlay conformance gate.**
      Run: `node -e 'const lines=require("node:fs").readFileSync("README.md","utf8").split(/\r?\n/); const stamp="<!-- readme-schema: R1-web-app v1 + event-overlay -->"; const want=["# Claim Split","## Demo","## What it does","## Quickstart","## Built at Stellar Hacks: Full Orbit","## How it works","## Tech stack","## Run locally","## How to run","## License"]; let fence=false; const got=lines.filter(l=>{if(l.startsWith(String.fromCharCode(96).repeat(3))){fence=!fence;return false;}return !fence && /^#{1,2} /.test(l);}); const ok=!fence && lines[0]===stamp && JSON.stringify(got)===JSON.stringify(want); console.log(ok?"PASS":"FAIL"); process.exitCode=ok?0:1;'`
      Expected: PASS

- [ ] **Step 4: Commit (kernel-performed — no agent runs this).**
      Message: `docs: explain the Claim Split judge path`
