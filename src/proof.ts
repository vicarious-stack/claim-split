const HASH = '034d2566062b20d2334d0219179c53ed3b63981a1870302b09dccf18c8f9cfdd';
const ID = '27442934055964673';
const HOST = 'https://horizon-testnet.stellar.org';
const TRANSACTION_URL = HOST + '/transactions/' + HASH;
const OPERATION_URL = HOST + '/operations/' + ID;

export type CheckResult =
  | { kind: 'ready'; hash: string; id: string; successful: boolean; type: 'create_account' | 'set_options' }
  | { kind: 'unavailable'; reason: 'transport' | 'malformed' | 'mismatch' };

type ReadResult = { kind: 'read'; value: unknown } | { kind: 'transport' | 'malformed' };
type ObjectValue = Record<string, unknown>;
const object = (value: unknown): value is ObjectValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function evaluatePair(transaction: unknown, operation: unknown): CheckResult {
  if (!object(transaction) || !object(operation) ||
    typeof transaction.id !== 'string' || typeof transaction.hash !== 'string' ||
    typeof transaction.successful !== 'boolean' || typeof transaction.operation_count !== 'number' ||
    !Number.isFinite(transaction.operation_count) ||
    typeof operation.id !== 'string' || typeof operation.transaction_hash !== 'string' ||
    typeof operation.transaction_successful !== 'boolean' ||
    (operation.type !== 'create_account' && operation.type !== 'set_options')) {
    return { kind: 'unavailable', reason: 'malformed' };
  }
  if (transaction.id !== HASH || transaction.hash !== HASH || transaction.operation_count !== 1 ||
    operation.id !== ID || operation.transaction_hash !== transaction.hash ||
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

export async function readHorizon(fetcher: typeof fetch = fetch, budgetMs = 12_000): Promise<CheckResult> {
  const started = performance.now();
  const signal = AbortSignal.timeout(budgetMs);
  const [tx, op] = await Promise.all([
    readOne(fetcher, TRANSACTION_URL, signal),
    readOne(fetcher, OPERATION_URL, signal)
  ]);
  if (signal.aborted || performance.now() - started >= budgetMs || tx.kind === 'transport' || op.kind === 'transport') {
    return { kind: 'unavailable', reason: 'transport' };
  }
  if (tx.kind !== 'read' || op.kind !== 'read') return { kind: 'unavailable', reason: 'malformed' };
  return evaluatePair(tx.value, op.value);
}
