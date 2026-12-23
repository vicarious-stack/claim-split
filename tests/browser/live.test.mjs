import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { withStartedApp, expectVisibleText, hash, id } from './harness.mjs';

const thirdPartyHash = '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd';
const evidence = fileURLToPath(new URL('../../docs/evidence/', import.meta.url));

test('live browser: both receipts are read from Testnet and keep their own links', { timeout: 65_000 }, async () => {
  await withStartedApp(async (page, url) => {
    const navigation = await page.goto(url);
    assert.equal(navigation.status(), 200);
    assert.equal(await page.getByText('Not checked yet', { exact: true }).count(), 3);
    assert.equal(await page.locator('#details').isVisible(), false);
    const button = page.getByRole('button', { name: 'Check against Testnet' });
    await button.click();
    await expectVisibleText(page, 'tx-status', 'Matches', 16_000);
    await expectVisibleText(page, 'op-status', 'Conflicts');
    await expectVisibleText(page, 'scope-status', 'Outside this source');
    assert.ok((await page.locator('#details-tx').textContent()).includes(hash + ' · Succeeded'));
    assert.ok((await page.locator('#details-op').textContent()).includes(id + ' · Manage Data (manage_data)'));
    assert.equal(await page.getByRole('link', { name: 'Transaction JSON' }).getAttribute('href'),
      'https://horizon-testnet.stellar.org/transactions/' + hash);
    if (process.env.CLAIM_SPLIT_SCREENSHOT === '1') {
      await mkdir(evidence, { recursive: true });
      await page.screenshot({ path: evidence + 'claim-split-testnet.png', fullPage: true, animations: 'disabled' });
    }

    await page.getByRole('radio', { name: /Third-party receipt/ }).check();
    assert.equal(await page.getByText('Not checked yet', { exact: true }).count(), 3);
    assert.equal(await page.locator('#details').isVisible(), false);
    await button.click();
    await expectVisibleText(page, 'tx-status', 'Matches', 16_000);
    assert.ok((await page.locator('#details-tx').textContent()).includes(thirdPartyHash));
    assert.ok((await page.locator('#details-op').textContent()).includes('Create Account (create_account)'));
    assert.equal(await page.getByRole('link', { name: 'Transaction JSON' }).getAttribute('href'),
      'https://horizon-testnet.stellar.org/transactions/' + thirdPartyHash);
  });
});
