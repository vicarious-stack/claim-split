import type { CheckResult } from './proof.js';

function element(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (found === null) throw new Error('Missing page element: ' + id);
  return found;
}
const button = element('check');
const notice = element('notice');
const details = element('details');
const detailsTx = element('details-tx');
const detailsOp = element('details-op');
const transactionURL = element('tx-link').getAttribute('href');
const operationURL = element('op-link').getAttribute('href');
const reasons = {
  transport: 'Both Testnet records couldn’t be read right now. Check again.',
  malformed: 'Testnet returned a record this example can’t read. No verdict was made.',
  mismatch: 'The returned records didn’t match the cited pair. No verdict was made.'
} as const;
const unavailable: CheckResult = { kind: 'unavailable', reason: 'transport' };
let running = false;

function row(rowId: string, label: string, reason: string, tone: string): void {
  const status = element(rowId + '-status');
  status.textContent = label;
  status.dataset.tone = tone;
  element(rowId + '-reason').textContent = reason;
}

function decode(value: unknown): CheckResult {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return unavailable;
  const v = value as Record<string, unknown>;
  if (v.kind === 'unavailable' && (v.reason === 'transport' || v.reason === 'malformed' || v.reason === 'mismatch')) {
    return { kind: 'unavailable', reason: v.reason };
  }
  if (v.kind !== 'ready' || typeof v.hash !== 'string' || typeof v.id !== 'string' ||
    transactionURL !== 'https://horizon-testnet.stellar.org/transactions/' + v.hash ||
    operationURL !== 'https://horizon-testnet.stellar.org/operations/' + v.id ||
    typeof v.successful !== 'boolean' || (v.type !== 'set_options' && v.type !== 'create_account')) return unavailable;
  return { kind: 'ready', hash: v.hash, id: v.id, successful: v.successful, type: v.type };
}

async function readCheck(): Promise<CheckResult> {
  const controller = new AbortController();
  const started = performance.now();
  const timer = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch('/api/check', {
      method: 'GET', cache: 'no-store', redirect: 'error', credentials: 'omit', signal: controller.signal
    });
    if (response.status !== 200) return unavailable;
    const value: unknown = await response.json();
    return controller.signal.aborted || performance.now() - started >= 15_000 ? unavailable : decode(value);
  } catch {
    return unavailable;
  } finally {
    window.clearTimeout(timer);
  }
}

async function check(): Promise<void> {
  if (running) return;
  running = true;
  button.setAttribute('aria-disabled', 'true');
  row('tx', 'Checking…', '', '');
  row('op', 'Checking…', '', '');
  details.hidden = true;
  detailsTx.textContent = '';
  detailsOp.textContent = '';
  notice.textContent = 'Checking Testnet…';

  const result = await readCheck();
  row('scope', 'Outside this source', 'A Testnet receipt cannot show whether a physical prize was handed over. Verify that separately.', '');
  if (result.kind === 'unavailable') {
    row('tx', 'Unavailable', reasons[result.reason], '');
    row('op', 'Unavailable', reasons[result.reason], '');
    notice.textContent = 'Testnet check unavailable. No factual verdict.';
  } else {
    const isSetOptions = result.type === 'set_options';
    const kind = isSetOptions ? 'Set Options' : 'Create Account';
    row('tx', result.successful ? 'Matches' : 'Conflicts',
      'The transaction reports successful: ' + String(result.successful) + '.',
      result.successful ? 'match' : 'conflict');
    row('op', isSetOptions ? 'Matches' : 'Conflicts',
      isSetOptions ? 'Horizon reports Set Options (set_options).' : 'Horizon reports Create Account (create_account), not Set Options.',
      isSetOptions ? 'match' : 'conflict');
    detailsTx.textContent = 'Transaction ' + result.hash + ' · ' + (result.successful ? 'Succeeded' : 'Did not succeed');
    detailsOp.textContent = 'Operation ' + result.id + ' · ' + kind + ' (' + result.type + ')';
    details.hidden = false;
    notice.textContent = 'Testnet check complete. Review the three results below.';
  }

  running = false;
  button.removeAttribute('aria-disabled');
}
button.addEventListener('click', () => { void check(); });
