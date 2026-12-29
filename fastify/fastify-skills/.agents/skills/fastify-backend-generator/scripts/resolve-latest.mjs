#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

const packageNamePattern = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const stableVersionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\+[0-9A-Za-z.-]+)?$/;

/** Read-only public npm registry lookup. Compatibility remains the caller's job. */
export async function resolveLatest(names, { fetchImpl = fetch } = {}) {
  if (!Array.isArray(names) || names.length === 0) {
    throw new Error('Supply at least one unversioned npm package name.');
  }
  const uniqueNames = [...new Set(names)];
  for (const name of uniqueNames) {
    if (typeof name !== 'string' || name.length > 214 || !packageNamePattern.test(name)) {
      throw new Error(`Invalid unversioned npm package name: ${String(name)}`);
    }
  }

  const packages = {};
  for (let offset = 0; offset < uniqueNames.length; offset += 4) {
    const records = await Promise.all(uniqueNames.slice(offset, offset + 4).map(async (name) => {
      const response = await fetchImpl(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`, {
        headers: { accept: 'application/json', 'cache-control': 'no-cache' },
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error(`npm lookup failed for ${name}: HTTP ${response.status}`);
      const manifest = await response.json();
      if (manifest.name !== name || !stableVersionPattern.test(manifest.version ?? '')) {
        throw new Error(`npm latest for ${name} is missing, mismatched, or not a stable version.`);
      }
      return [name, {
        version: manifest.version,
        spec: `${name}@${manifest.version}`,
        engines: manifest.engines ?? {},
        peerDependencies: manifest.peerDependencies ?? {},
        peerDependenciesMeta: manifest.peerDependenciesMeta ?? {},
        deprecated: manifest.deprecated ?? null,
      }];
    }));
    for (const [name, record] of records) {
      Object.defineProperty(packages, name, { value: record, enumerable: true });
    }
  }
  return { resolvedAt: new Date().toISOString(), registry: 'https://registry.npmjs.org', packages };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await resolveLatest(process.argv.slice(2));
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } catch (error) {
    process.stderr.write(`Version resolution failed: ${error.message}\n`);
    process.exitCode = 1;
  }
}
