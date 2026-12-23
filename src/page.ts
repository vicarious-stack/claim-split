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
const choice = element('records') as HTMLFieldSetElement;

/** The selected receipt, as declared by the page's own radio buttons. */
function selected(): { name: string; hash: string; id: string; label: string } {
  const input = choice.querySelector<HTMLInputElement>('input[name="record"]:checked');
  if (input === null) throw new Error('No receipt selected');
  return { name: input.value, hash: input.dataset.hash ?? '', id: input.dataset.id ?? '', label: input.dataset.label ?? '' };
}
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
  const expected = selected();
  if (v.kind !== 'ready' || v.hash !== expected.hash || v.id !== expected.id || typeof v.successful !== 'boolean' ||
    (v.type !== 'set_options' && v.type !== 'create_account' && v.type !== 'manage_data')) return unavailable;
  return { kind: 'ready', hash: v.hash, id: v.id, successful: v.successful, type: v.type };
}

async function readCheck(): Promise<CheckResult> {
  const controller = new AbortController();
  const started = performance.now();
  const timer = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const path = selected().name === 'third-party' ? '/api/check/third-party' : '/api/check';
    const response = await fetch(path, {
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
  choice.disabled = true;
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
    const names = { set_options: 'Set Options', create_account: 'Create Account', manage_data: 'Manage Data' } as const;
    const kind = names[result.type];
    row('tx', result.successful ? 'Matches' : 'Conflicts',
      'The transaction reports successful: ' + String(result.successful) + '.',
      result.successful ? 'match' : 'conflict');
    row('op', isSetOptions ? 'Matches' : 'Conflicts',
      'Horizon reports ' + kind + ' (' + result.type + ')' + (isSetOptions ? '.' : ', not Set Options.'),
      isSetOptions ? 'match' : 'conflict');
    detailsTx.textContent = 'Transaction ' + result.hash + ' · ' + (result.successful ? 'Succeeded' : 'Did not succeed');
    detailsOp.textContent = 'Operation ' + result.id + ' · ' + kind + ' (' + result.type + ')';
    element('details-source').textContent = selected().label;
    details.hidden = false;
    notice.textContent = 'Testnet check complete. Review the three results below.';
  }

  running = false;
  button.removeAttribute('aria-disabled');
  choice.disabled = false;
}

/** Switching receipts clears the old verdicts so they can never sit beside the other receipt's links. */
function reset(): void {
  const record = selected();
  element('tx-link').setAttribute('href', 'https://horizon-testnet.stellar.org/transactions/' + record.hash);
  element('op-link').setAttribute('href', 'https://horizon-testnet.stellar.org/operations/' + record.id);
  for (const name of ['tx', 'op', 'scope']) row(name, 'Not checked yet', '', '');
  details.hidden = true;
  notice.textContent = '';
}
choice.addEventListener('change', reset);
reset();
button.addEventListener('click', () => { void check(); });
