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
const evaluate = (t, o) => evaluatePair(t, o, 'third-party');
test('true, false and supported types are evaluated, not hardcoded', () => {
  assert.deepEqual(evaluate(tx, op), { kind: 'ready', hash, id, successful: true, type: 'create_account' });
  assert.deepEqual(evaluate({ ...tx, successful: false }, { ...op, transaction_successful: false }),
    { kind: 'ready', hash, id, successful: false, type: 'create_account' });
  assert.deepEqual(evaluate(tx, { ...op, type: 'set_options' }),
    { kind: 'ready', hash, id, successful: true, type: 'set_options' });
});
test('unsupported or untyped fields win over a linkage error', () => {
  for (const wrong of [
    { ...op, id: Number(id) }, { ...op, type: 'payment' }, { ...op, transaction_successful: 'true' },
    { ...op, type: null }, [], null
  ]) {
    assert.deepEqual(evaluate({ ...tx, id: otherHash }, wrong), bad('malformed'));
    assert.deepEqual(evaluate({ ...tx, operation_count: 1.5 }, wrong), bad('malformed'));
  }
  for (const wrong of [
    { ...tx, hash: 10 }, { ...tx, operation_count: '1' }, { ...tx, successful: 'true' },
    { ...tx, operation_count: Number.NaN }, { id: hash }, [], null
  ]) assert.deepEqual(evaluate(wrong, op), bad('malformed'));
});
test('check exact transaction ID and hash, operation ID, parent, count and status independently', () => {
  for (const [t, o] of [
    [{ ...tx, hash: otherHash }, op], [{ ...tx, id: otherHash }, op],
    [tx, { ...op, id: otherId }], [tx, { ...op, transaction_hash: otherHash }],
    [tx, { ...op, id: otherId, transaction_hash: otherHash }],
    [{ ...tx, operation_count: 2 }, op], [{ ...tx, operation_count: 1.5 }, op],
    [tx, { ...op, transaction_successful: false }]
  ]) assert.deepEqual(evaluate(t, o), bad('mismatch'));
});
test('read exactly two fixed parallel GETs, no-store, no redirect, shared abort signal', async () => {
  const calls = [];
  const pending = [];
  const check = readHorizon((url, init) => {
    calls.push([url, init]);
    return new Promise((resolve) => pending.push(resolve));
  }, 12_000, 'third-party');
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
  const check = (a, b) => readHorizon(async (url) => (url === txPath ? a : b)(), 12_000, 'third-party');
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
    assert.deepEqual(await readHorizon(read, 400, 'third-party'), bad('transport'));
    assert.equal(bodyStarted, true);
    assert.ok(performance.now() - start < 2500);
  } finally {
    local.closeAllConnections();
    await new Promise((resolve) => local.close(resolve));
  }
});
test('the project receipt is read by default and evaluated as Manage Data', async () => {
  const own = {
    hash: 'dd72b50a01f2b026860440f2d4995564a517397a2a83736a984704b6e92ecfd4',
    id: '27501165222592513'
  };
  const ownTx = { id: own.hash, hash: own.hash, successful: true, operation_count: 1 };
  const ownOp = { id: own.id, transaction_hash: own.hash, transaction_successful: true, type: 'manage_data' };
  const urls = [];
  const result = await readHorizon(async (url) => {
    urls.push(url);
    return payload(url.includes('/transactions/') ? ownTx : ownOp);
  });
  assert.deepEqual(result, { kind: 'ready', ...own, successful: true, type: 'manage_data' });
  assert.deepEqual(urls, [
    'https://horizon-testnet.stellar.org/transactions/' + own.hash,
    'https://horizon-testnet.stellar.org/operations/' + own.id
  ]);
  assert.deepEqual(evaluatePair(tx, op), bad('mismatch'));
});
