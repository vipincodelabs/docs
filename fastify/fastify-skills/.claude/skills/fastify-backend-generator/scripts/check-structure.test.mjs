import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, renameSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inspectStructure } from '../assets/check-structure.mjs';

const template = JSON.parse(readFileSync(new URL('../assets/project-structure.json', import.meta.url), 'utf8'));

function fixture(t, stack, packageManager = 'bun') {
  const root = mkdtempSync(path.join(tmpdir(), 'fastify-structure-test-'));
  // root is a directory created by this test, never a user-supplied path.
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const contract = { ...template, stack, packageManager };
  const put = (relative, content = '// test fixture\n') => {
    const destination = path.join(root, relative);
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, content);
  };
  for (const file of [...contract.requiredFiles, ...contract.stacks[stack].requiredFiles, contract.packageManagers[packageManager].lockfile]) put(file);
  const scripts = Object.fromEntries([...contract.requiredScripts, ...contract.stacks[stack].requiredScripts].map((name) => [name, 'fixture-command']));
  scripts.start = 'node dist/server.js';
  scripts['check:structure'] = 'node scripts/check-structure.mjs';
  put('package.json', JSON.stringify({ name: 'structure-fixture', packageManager: `${packageManager}@1.2.3`, scripts }));
  put('project-structure.json', JSON.stringify(contract));
  return { root, contract, put, check: () => inspectStructure(root, contract) };
}

for (const stack of ['mongoose', 'drizzle', 'prisma']) {
  test(`${stack}: accepts baseline and a consistently named new feature`, (t) => {
    const f = fixture(t, stack);
    for (const role of ['module', 'routes', 'schemas', 'service']) {
      f.put(`src/modules/order-items/order-items.${role}.ts`);
    }
    f.put('tests/integration/modules/order-items/order-items.routes.test.ts');
    assert.deepEqual(f.check(), []);
  });
}

test('detects renamed required files, alternate suffixes, and parallel folders', (t) => {
  const f = fixture(t, 'mongoose');
  renameSync(path.join(f.root, 'src/modules/users/users.controller.ts'), path.join(f.root, 'src/modules/users/user.controller.ts'));
  f.put('src/modules/users/users.schema.ts');
  f.put('src/controllers/users.controller.ts');
  const errors = f.check();
  assert.ok(errors.some((e) => e === 'Missing required file: src/modules/users/users.controller.ts'));
  assert.ok(errors.some((e) => e.includes('user.controller.ts')));
  assert.ok(errors.some((e) => e.includes('users.schema.ts')));
  assert.ok(errors.some((e) => e === 'Unapproved source root: src/controllers'));
});

test('detects cross-stack persistence definitions and config', (t) => {
  const f = fixture(t, 'prisma');
  f.put('src/modules/users/users.model.ts');
  f.put('drizzle.config.ts');
  assert.ok(f.check().some((e) => e.includes('users.model.ts')));
  assert.ok(f.check().includes('Wrong-stack path: drizzle.config.ts'));
});

test('requires new feature composition and rejects nested barrels', (t) => {
  const f = fixture(t, 'drizzle');
  f.put('src/modules/orders/orders.service.ts');
  f.put('src/modules/users/index.ts');
  f.put('src/modules/users/controllers/users.controller.ts');
  const errors = f.check();
  assert.ok(errors.includes('Feature missing module: src/modules/orders/orders.module.ts'));
  assert.ok(errors.some((e) => e.includes('src/modules/users/index.ts')));
  assert.ok(errors.some((e) => e.includes('directly in their feature directory')));
});

test('allows actual generated Prisma output but not arbitrary generated-code exclusions', (t) => {
  const f = fixture(t, 'prisma');
  f.put('src/generated/prisma/InternalRuntime.js');
  assert.deepEqual(f.check(), []);
  f.put('src/generated/other/hidden.js');
  assert.ok(f.check().some((e) => e.includes('Unexpected generated path')));
});

test('rejects test naming drift, source tests, invalid hooks/plugins, and empty required files', (t) => {
  const f = fixture(t, 'mongoose');
  f.put('tests/unit/config/env.spec.ts');
  f.put('src/utils/pagination.test.ts');
  f.put('src/middleware/auth.ts');
  f.put('src/plugins/logger.ts');
  f.put('src/app.ts', '');
  const errors = f.check();
  for (const fragment of ['env.spec.ts', 'Tests belong under tests/', '<purpose>.hook.ts', '<purpose>.plugin.ts', 'Empty required file: src/app.ts']) {
    assert.ok(errors.some((e) => e.includes(fragment)), fragment);
  }
});

test('copied CLI resolves the project root independently of cwd and exits nonzero on drift', (t) => {
  const f = fixture(t, 'drizzle');
  const script = path.join(f.root, 'scripts/check-structure.mjs');
  copyFileSync(fileURLToPath(new URL('../assets/check-structure.mjs', import.meta.url)), script);
  const run = () => spawnSync(process.execPath, [script], { cwd: tmpdir(), encoding: 'utf8' });
  const success = run();
  assert.equal(success.status, 0, success.stderr);
  assert.match(success.stdout, /passed \(drizzle\)/);
  f.put('src/common/helper.ts');
  const failure = run();
  assert.equal(failure.status, 1);
  assert.match(failure.stderr, /Unapproved source root: src\/common/);
});

test('rejects an unselected stack or unsupported contract version', () => {
  assert.throws(() => inspectStructure('.', template), /Expected structure contract/);
  assert.throws(() => inspectStructure('.', { ...template, stack: 'mongoose', contractVersion: 999 }), /Expected structure contract/);
});

test('rejects renamed npm scripts and bypassed structure commands', (t) => {
  const f = fixture(t, 'prisma');
  const pkg = JSON.parse(readFileSync(path.join(f.root, 'package.json'), 'utf8'));
  pkg.scripts['db:deploy'] = pkg.scripts['db:migrate:deploy'];
  delete pkg.scripts['db:migrate:deploy'];
  pkg.scripts['check:structure'] = 'echo skipped';
  pkg.scripts.start = 'tsx src/server.ts';
  f.put('package.json', JSON.stringify(pkg));
  const errors = f.check();
  assert.ok(errors.includes('Missing npm script: db:migrate:deploy'));
  assert.ok(errors.includes('check:structure must run node scripts/check-structure.mjs'));
  assert.ok(errors.includes('start must run node dist/server.js'));
});

test('accepts one local env file and rejects environment-suffixed files for every stack', (t) => {
  for (const stack of ['mongoose', 'drizzle', 'prisma']) {
    const f = fixture(t, stack);
    f.put('.env', 'APP_ENV=development\n');
    assert.deepEqual(f.check(), []);
    for (const name of ['.env.development', '.env.staging.example', '.env.production', '.env.local']) {
      f.put(name, 'APP_ENV=development\n');
    }
    const errors = f.check();
    assert.equal(errors.length, 4);
    assert.ok(errors.every((error) => error.startsWith('Use only .env and .env.example;')));
  }
});

test('requires the shared Zod loader, profile map, config composition, and one example', (t) => {
  const f = fixture(t, 'mongoose');
  for (const file of ['.env.example', 'src/config/env.ts', 'src/config/environments.ts', 'src/config/index.ts']) {
    renameSync(path.join(f.root, file), path.join(f.root, `${file}.backup`));
  }
  const errors = f.check();
  for (const file of ['.env.example', 'src/config/env.ts', 'src/config/environments.ts', 'src/config/index.ts']) {
    assert.ok(errors.includes(`Missing required file: ${file}`));
  }
});

for (const stack of ['mongoose', 'drizzle', 'prisma']) {
  test(`${stack}: allows existing skills and normal backend tool outputs`, (t) => {
    const f = fixture(t, stack);
    f.put('.agents/skills/example/SKILL.md');
    f.put('.git/config');
    f.put('node_modules/example/package.json', '{}');
    f.put('dist/server.js');
    f.put('coverage/lcov.info');
    f.put('.npmrc', 'save-exact=true\n');
    f.put('compose.yaml');
    if (stack === 'drizzle') f.put('drizzle/0000_initial.sql');
    if (stack === 'prisma') f.put('prisma/migrations/initial/migration.sql');
    assert.deepEqual(f.check(), []);
    assert.equal(readFileSync(path.join(f.root, '.agents/skills/example/SKILL.md'), 'utf8'), '// test fixture\n');
  });

  test(`${stack}: rejects workspace helpers and arbitrary root leftovers`, (t) => {
    const f = fixture(t, stack);
    const extras = ['.tooling', '.npm-cache', '.mongo-test', 'renamed-runtime', 'scratch'];
    for (const name of extras) f.put(`${name}/artifact.txt`);
    f.put('generation-report.md');
    f.put('temporary-smoke.mjs');
    assert.deepEqual(f.check(), [...extras, 'generation-report.md', 'temporary-smoke.mjs']
      .map((name) => `Unexpected project root entry: ${name}`).sort());
  });
}

test('rejects Node/npm dependencies while allowing engine and package-manager metadata', (t) => {
  const f = fixture(t, 'mongoose', 'npm');
  const pkg = JSON.parse(readFileSync(path.join(f.root, 'package.json'), 'utf8'));
  pkg.engines = { node: '>=22' };
  pkg.packageManager = 'npm@10.9.2';
  pkg.devDependencies = { '@types/node': '22.0.0' };
  f.put('package.json', JSON.stringify(pkg));
  assert.deepEqual(f.check(), []);
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    pkg[field] = { ...pkg[field], node: '22.0.0', npm: '10.9.2' };
  }
  f.put('package.json', JSON.stringify(pkg));
  const errors = f.check();
  assert.equal(errors.length, 8);
  assert.ok(errors.every((error) => error.startsWith('Use an existing Node/npm installation;')));
});

for (const packageManager of ['bun', 'npm', 'pnpm']) {
  for (const stack of ['mongoose', 'drizzle', 'prisma']) {
    test(`${packageManager}/${stack}: accepts only the chosen lockfile and requires nonempty contents`, (t) => {
      const f = fixture(t, stack, packageManager);
      assert.deepEqual(f.check(), []);
      const lockfile = f.contract.packageManagers[packageManager].lockfile;
      rmSync(path.join(f.root, lockfile));
      assert.deepEqual(f.check(), [`Missing required file: ${lockfile}`]);
      f.put(lockfile, '');
      assert.deepEqual(f.check(), [`Empty required file: ${lockfile}`]);
      f.put(lockfile, 'fixture lockfile');
      const others = ['bun.lock', 'bun.lockb', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'npm-shrinkwrap.json'].filter((name) => name !== lockfile);
      for (const name of others) f.put(name);
      assert.deepEqual(f.check(), others.map((name) => `Unexpected lockfile for ${packageManager}: ${name}`).sort());
    });
  }

  test(`${packageManager}: requires matching exact packageManager metadata`, (t) => {
    const f = fixture(t, 'mongoose', packageManager);
    const pkg = JSON.parse(readFileSync(path.join(f.root, 'package.json'), 'utf8'));
    for (const value of [undefined, `${packageManager}@latest`, `${packageManager}@^1.2.3`, 'yarn@1.2.3', 123]) {
      pkg.packageManager = value;
      f.put('package.json', JSON.stringify(pkg));
      assert.deepEqual(f.check(), [`package.json packageManager must pin ${packageManager} to an exact version`]);
    }
  });
}

test('rejects an unselected or unsupported manager and a mismatched lockfile mapping', (t) => {
  const f = fixture(t, 'mongoose');
  for (const packageManager of [null, 'yarn', 'toString']) {
    assert.throws(() => inspectStructure(f.root, { ...f.contract, packageManager }), /Expected packageManager/);
  }
  const changed = { ...f.contract, packageManagers: { bun: { lockfile: 'package-lock.json' } } };
  assert.throws(() => inspectStructure(f.root, changed), /Expected packageManager/);
});
