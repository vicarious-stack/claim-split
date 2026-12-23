// src/start.ts
import type { AddressInfo } from 'node:net';
import { createClaimServer } from './server.js';

const port = Number(process.env.PORT ?? 4173);
const server = createClaimServer();
server.once('error', (error: Error) => {
  console.error('Claim Split could not start on http://127.0.0.1:' + port + '/: ' + error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () =>
  console.log('Claim Split: http://127.0.0.1:' + (server.address() as AddressInfo).port + '/'));
