// Re-checks the project's own Testnet evidence against public Horizon. Needs no wallet or key.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readHorizon, records } from '../dist/proof.js';

const account = 'GCDX52C2L3RKAQZALJS3EQEYOCTPECZYGI42OTRYMQUBRHMTXXYKH44I';
const proof = JSON.parse(readFileSync(new URL('../docs/gates/testnet-proof.json', import.meta.url), 'utf8'));
const [expected] = proof.transactions;
assert.equal(proof.account, account);
assert.equal(expected.hash, records.project.hash);
assert.equal(expected.operations[0].id, records.project.id);

const response = await fetch('https://horizon-testnet.stellar.org/transactions/' + expected.hash,
  { signal: AbortSignal.timeout(15_000) });
assert.equal(response.status, 200, 'Horizon returned ' + response.status +
  '. Testnet is reset from time to time, which removes old records.');
const tx = await response.json();
assert.equal(tx.source_account, account, 'the receipt was not signed by the project burner');
assert.equal(tx.ledger, expected.ledger);
console.log('OK  ' + tx.hash + '  ledger ' + tx.ledger + '  signed by ' + account);

// The same read and validation the app performs when you click the button.
const result = await readHorizon();
assert.deepEqual(result, { kind: 'ready', ...records.project, successful: true, type: 'manage_data' });
console.log('OK  the app reads it as a successful manage_data operation ' + result.id);
