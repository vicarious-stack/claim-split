// src/server.ts
import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { readHorizon, type CheckResult, type RecordName } from './proof.js';

const page = { file: new URL('../web/index.html', import.meta.url), type: 'text/html; charset=utf-8' };
const style = { file: new URL('../web/style.css', import.meta.url), type: 'text/css; charset=utf-8' };
const script = { file: new URL('./page.js', import.meta.url), type: 'text/javascript; charset=utf-8' };

const readRecord = (record: RecordName): Promise<CheckResult> => readHorizon(fetch, 12_000, record);
const checks = new Map<string, RecordName>([['/api/check', 'project'], ['/api/check/third-party', 'third-party']]);

export function createClaimServer(check: (record: RecordName) => Promise<CheckResult> = readRecord): Server {
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy',
      "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
    if (req.method !== 'GET') {
      res.writeHead(405, { Allow: 'GET' }).end();
      return;
    }
    const record = checks.get(req.url ?? '');
    if (record !== undefined) {
      let result: CheckResult;
      try { result = await check(record); }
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
