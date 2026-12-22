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
