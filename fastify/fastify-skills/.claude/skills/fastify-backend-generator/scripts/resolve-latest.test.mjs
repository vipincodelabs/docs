import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveLatest } from './resolve-latest.mjs';

test('resolves exact stable versions, scopes, peers, engines, and deduplicates', async () => {
  const requests = [];
  const result = await resolveLatest(['fastify', '@prisma/client', 'fastify'], {
    fetchImpl: async (url, options) => {
      requests.push(url);
      assert.ok(options.signal);
      const name = decodeURIComponent(new URL(url).pathname.split('/')[1]);
      return { ok: true, json: async () => ({
        name, version: '8.2.1', engines: { node: '>=22' },
        peerDependencies: { typescript: '>=5' }, deprecated: 'fixture warning',
      }) };
    },
  });
  assert.equal(requests.length, 2);
  assert.ok(requests.includes('https://registry.npmjs.org/%40prisma%2Fclient/latest'));
  assert.equal(result.packages['@prisma/client'].spec, '@prisma/client@8.2.1');
  assert.deepEqual(result.packages.fastify.engines, { node: '>=22' });
  assert.deepEqual(result.packages.fastify.peerDependencies, { typescript: '>=5' });
  assert.equal(result.packages.fastify.deprecated, 'fixture warning');
  assert.ok(Number.isFinite(Date.parse(result.resolvedAt)));
});

test('rejects invalid inputs before making requests', async () => {
  const fetchImpl = () => assert.fail('must not fetch invalid input');
  for (const names of [[], ['fastify@latest'], ['../secret'], ['https://example.com'], ['FASTIFY']]) {
    await assert.rejects(resolveLatest(names, { fetchImpl }), /Supply|Invalid/);
  }
});

test('fails closed on registry errors and network failures', async () => {
  await assert.rejects(resolveLatest(['fastify'], {
    fetchImpl: async () => ({ ok: false, status: 404 }),
  }), /HTTP 404/);
  await assert.rejects(resolveLatest(['fastify'], {
    fetchImpl: async () => { throw new Error('offline'); },
  }), /offline/);
});

test('does not pretend prereleases, mismatched, or malformed metadata are stable latest', async () => {
  for (const manifest of [
    { name: 'fastify', version: '8.0.0-rc.1' },
    { name: 'wrong', version: '8.0.0' },
    { name: 'fastify' },
    { name: 'fastify', version: '08.0.0' },
  ]) {
    await assert.rejects(resolveLatest(['fastify'], {
      fetchImpl: async () => ({ ok: true, json: async () => manifest }),
    }), /not a stable version/);
  }
});
