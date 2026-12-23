import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'));
test('strict ESM and exact pinned dev-only compiler', () => {
  const pkg = read('package.json');
  const lock = read('package-lock.json');
  const { compilerOptions } = read('tsconfig.json');
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.engines.node, '>=22.12.0');
  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(pkg.devDependencies, { '@types/node': '22.19.0', 'playwright-core': '1.56.1', typescript: '5.9.3' });
  assert.equal(lock.packages['node_modules/undici-types'].version, '6.21.0');
  assert.equal(compilerOptions.strict, true);
  assert.equal(compilerOptions.module, 'NodeNext');
  const [major, minor] = process.versions.node.split('.').map(Number);
  assert.ok(major > 22 || (major === 22 && minor >= 12));
});
