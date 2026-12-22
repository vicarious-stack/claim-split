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
