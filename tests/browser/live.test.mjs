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
