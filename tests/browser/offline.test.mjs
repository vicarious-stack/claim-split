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
      assert.equal(await page.evaluate(() => document.activeElement?.value), 'project');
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
      assert.equal(await page.getByRole('radio', { name: /Third-party receipt/ }).isDisabled(), true);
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
