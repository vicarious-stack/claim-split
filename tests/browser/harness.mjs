import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { createClaimServer } from '../../dist/server.js';

export const hash = 'dd72b50a01f2b026860440f2d4995564a517397a2a83736a984704b6e92ecfd4';
export const id = '27501165222592513';

export async function expectVisibleText(page, id, text, timeout = 5000) {
  await page.waitForFunction(({ id, text }) => {
    const row = document.getElementById(id);
    return row?.textContent === text && row.getClientRects().length > 0;
  }, { id, text }, { timeout });
  assert.equal(await page.locator('#' + id).textContent(), text);
}

async function launch() {
  for (const channel of ['chrome', 'msedge', undefined]) {
    try { return await chromium.launch({ channel, timeout: 20_000 }); } catch { /* try the next browser */ }
  }
  throw new Error('No browser found. Install Chrome, or run: npx playwright-core install chromium');
}

async function withBrowser(work) {
  const browser = await launch();
  try {
    await work(browser);
  } finally {
    await browser.close();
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

export async function withStartedApp(work) {
  await withBrowser(async (browser) => {
    const child = spawn(process.execPath, ['dist/start.js'], {
      cwd: fileURLToPath(new URL('../../', import.meta.url)),
      env: { ...process.env, PORT: '0' },
      stdio: ['ignore', 'pipe', 'inherit']
    });
    const exited = once(child, 'exit');
    try {
      let output = '';
      const origin = await Promise.race([
        new Promise((resolve) => child.stdout.setEncoding('utf8').on('data', (text) => {
          output += text;
          const ready = /Claim Split: (http:\/\/127\.0\.0\.1:\d+)\//.exec(output);
          if (ready) resolve(ready[1]);
        })),
        exited.then(() => undefined),
        delay(18_000, undefined, { ref: false })
      ]);
      assert.ok(origin, 'The app did not start');
      await visit(browser, work, origin);
    } finally {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill();
        await exited;
      }
    }
  });
}
