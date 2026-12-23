/** The only two receipts the app can read. Nothing a browser sends changes these addresses. */
export const records = Object.freeze({
  // Signed by this project's own Testnet burner; see docs/gates/testnet-proof.json.
  project: {
    hash: 'dd72b50a01f2b026860440f2d4995564a517397a2a83736a984704b6e92ecfd4',
    id: '27501165222592513'
  },
  // An earlier public sample signed by someone else.
  'third-party': {
    hash: '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd',
    id: '27442934055964673'
  }
});
export type RecordName = keyof typeof records;
export type OperationType = 'create_account' | 'manage_data' | 'set_options';

const HOST = 'https://horizon-testnet.stellar.org';

export type CheckResult =
  | { kind: 'ready'; hash: string; id: string; successful: boolean; type: OperationType }
  | { kind: 'unavailable'; reason: 'transport' | 'malformed' | 'mismatch' };

type ReadResult = { kind: 'read'; value: unknown } | { kind: 'transport' | 'malformed' };
type ObjectValue = Record<string, unknown>;
const object = (value: unknown): value is ObjectValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function evaluatePair(transaction: unknown, operation: unknown, record: RecordName = 'project'): CheckResult {
  const expected = records[record];
  if (!object(transaction) || !object(operation) ||
    typeof transaction.id !== 'string' || typeof transaction.hash !== 'string' ||
    typeof transaction.successful !== 'boolean' || typeof transaction.operation_count !== 'number' ||
    !Number.isFinite(transaction.operation_count) ||
    typeof operation.id !== 'string' || typeof operation.transaction_hash !== 'string' ||
    typeof operation.transaction_successful !== 'boolean' ||
    (operation.type !== 'create_account' && operation.type !== 'manage_data' && operation.type !== 'set_options')) {
    return { kind: 'unavailable', reason: 'malformed' };
  }
  if (transaction.id !== expected.hash || transaction.hash !== expected.hash || transaction.operation_count !== 1 ||
    operation.id !== expected.id || operation.transaction_hash !== transaction.hash ||
    operation.transaction_successful !== transaction.successful) {
    return { kind: 'unavailable', reason: 'mismatch' };
  }
  return { kind: 'ready', hash: transaction.hash, id: operation.id,
    successful: transaction.successful, type: operation.type };
}

async function readOne(fetcher: typeof fetch, url: string, signal: AbortSignal): Promise<ReadResult> {
  let response: Response;
  try {
    response = await fetcher(url, {
      method: 'GET', cache: 'no-store', redirect: 'error', credentials: 'omit', signal,
      headers: { Accept: 'application/hal+json, application/json' }
    });
  } catch {
    return { kind: 'transport' };
  }
  if (signal.aborted || response.status !== 200 || response.redirected) {
    if (response.body !== null) void response.body.cancel().catch(() => {});
    return { kind: 'transport' };
  }
  const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mime !== 'application/json' && mime !== 'application/hal+json') {
    if (response.body !== null) void response.body.cancel().catch(() => {});
    return { kind: 'malformed' };
  }
  try {
    const value: unknown = await response.json();
    return signal.aborted ? { kind: 'transport' } : { kind: 'read', value };
  } catch (error) {
    return { kind: !signal.aborted && error instanceof SyntaxError ? 'malformed' : 'transport' };
  }
}

export async function readHorizon(
  fetcher: typeof fetch = fetch, budgetMs = 12_000, record: RecordName = 'project'
): Promise<CheckResult> {
  const started = performance.now();
  const signal = AbortSignal.timeout(budgetMs);
  const [tx, op] = await Promise.all([
    readOne(fetcher, HOST + '/transactions/' + records[record].hash, signal),
    readOne(fetcher, HOST + '/operations/' + records[record].id, signal)
  ]);
  if (signal.aborted || performance.now() - started >= budgetMs || tx.kind === 'transport' || op.kind === 'transport') {
    return { kind: 'unavailable', reason: 'transport' };
  }
  if (tx.kind !== 'read' || op.kind !== 'read') return { kind: 'unavailable', reason: 'malformed' };
  return evaluatePair(tx.value, op.value, record);
}
