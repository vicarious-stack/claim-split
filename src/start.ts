// src/start.ts
import { createClaimServer } from './server.js';

const server = createClaimServer();
server.once('error', (error: Error) => {
  console.error('Claim Split could not start on http://127.0.0.1:4173/: ' + error.message);
  process.exitCode = 1;
});
server.listen(4173, '127.0.0.1', () => console.log('Claim Split: http://127.0.0.1:4173/'));
