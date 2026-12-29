import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const kebab = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const sourceName = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*)*\.ts$/;

export function inspectStructure(root, contract) {
  if (contract.contractVersion !== 4 || !Object.hasOwn(contract.stacks ?? {}, contract.stack)) {
    throw new Error('Expected structure contract version 4 and stack mongoose, drizzle, or prisma.');
  }
  const lockfiles = { bun: 'bun.lock', npm: 'package-lock.json', pnpm: 'pnpm-lock.yaml' };
  const lockfile = lockfiles[contract.packageManager];
  if (!Object.hasOwn(lockfiles, contract.packageManager) || contract.packageManagers?.[contract.packageManager]?.lockfile !== lockfile) {
    throw new Error('Expected packageManager bun, npm, or pnpm with its matching lockfile.');
  }
  const errors = [];
  const stack = contract.stacks[contract.stack];
  const requiredFiles = [...contract.requiredFiles, ...stack.requiredFiles, lockfile];
  const absolute = (relative) => path.join(root, ...relative.split('/'));
  const rootDirectories = new Set([...contract.allowedRootDirectories, ...stack.allowedRootDirectories]);
  const rootFiles = new Set([
    ...requiredFiles,
    ...contract.optionalRootFiles,
  ].filter((file) => !file.includes('/')));
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    // Existing skills and repository metadata are user-owned, not generated backend output.
    if (['.agents', '.git'].includes(entry.name)) continue;
    if (['bun.lock', 'bun.lockb', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'npm-shrinkwrap.json'].includes(entry.name) && entry.name !== lockfile) {
      errors.push(`Unexpected lockfile for ${contract.packageManager}: ${entry.name}`);
    } else if (/^\.env(?:\.|$)/.test(entry.name) && !contract.allowedEnvFiles.includes(entry.name)) {
      errors.push(`Use only .env and .env.example; unexpected environment file: ${entry.name}`);
    } else if (entry.isSymbolicLink()) {
      errors.push(`Symlink outside the structure contract: ${entry.name}`);
    } else if (entry.isDirectory() ? !rootDirectories.has(entry.name) : !rootFiles.has(entry.name)) {
      errors.push(`Unexpected project root entry: ${entry.name}`);
    }
  }
  for (const file of requiredFiles) {
    if (!existsSync(absolute(file)) || !statSync(absolute(file)).isFile()) {
      errors.push(`Missing required file: ${file}`);
    } else if (statSync(absolute(file)).size === 0) {
      errors.push(`Empty required file: ${file}`);
    }
  }
  for (const relative of stack.forbiddenPaths) {
    if (existsSync(absolute(relative))) errors.push(`Wrong-stack path: ${relative}`);
  }
  if (existsSync(absolute('package.json'))) {
    try {
      const pkg = JSON.parse(readFileSync(absolute('package.json'), 'utf8'));
      if (typeof pkg.packageManager !== 'string' || !pkg.packageManager.startsWith(`${contract.packageManager}@`) || !/^\d+\.\d+\.\d+(?:[-+].+)?$/.test(pkg.packageManager.slice(contract.packageManager.length + 1))) {
        errors.push(`package.json packageManager must pin ${contract.packageManager} to an exact version`);
      }
      const { scripts = {} } = pkg;
      for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
        for (const name of ['node', 'npm']) {
          if (Object.hasOwn(pkg[field] ?? {}, name)) {
            errors.push(`Use an existing Node/npm installation; remove ${name} from ${field}`);
          }
        }
      }
      for (const name of [...contract.requiredScripts, ...stack.requiredScripts]) {
        if (typeof scripts[name] !== 'string' || !scripts[name].trim()) {
          errors.push(`Missing npm script: ${name}`);
        }
      }
      if (scripts['check:structure'] !== 'node scripts/check-structure.mjs') {
        errors.push('check:structure must run node scripts/check-structure.mjs');
      }
      if (scripts.start !== 'node dist/server.js') {
        errors.push('start must run node dist/server.js');
      }
    } catch {
      errors.push('Cannot read scripts from package.json');
    }
  }

  function walk(relative, visit) {
    if (!existsSync(absolute(relative))) return;
    for (const entry of readdirSync(absolute(relative), { withFileTypes: true })) {
      const child = `${relative}/${entry.name}`;
      if (entry.isSymbolicLink()) {
        errors.push(`Symlink outside the structure contract: ${child}`);
        continue;
      }
      if (child === 'src/generated/prisma' && contract.stack === 'prisma') continue;
      visit(child, entry);
      if (entry.isDirectory()) walk(child, visit);
    }
  }

  walk('src', (relative, entry) => {
    const parts = relative.split('/');
    const name = parts.at(-1);
    if (parts.length === 2) {
      if (entry.isDirectory()) {
        if (!contract.sourceRoots.includes(name) && !(name === 'generated' && contract.stack === 'prisma')) {
          errors.push(`Unapproved source root: ${relative}`);
        }
      } else if (!['app.ts', 'server.ts'].includes(name)) {
        errors.push(`Misplaced source entrypoint: ${relative}`);
      }
    }
    if (parts[1] === 'generated') {
      if (!(relative === 'src/generated' && entry.isDirectory() && contract.stack === 'prisma')) {
        errors.push(`Unexpected generated path: ${relative}`);
      }
      return;
    }
    if (entry.isDirectory()) {
      if (!kebab.test(name)) errors.push(`Directory must use kebab-case: ${relative}`);
      if (parts[1] === 'modules' && parts.length > 3) {
        errors.push(`Feature files must stay directly in their feature directory: ${relative}`);
      }
      if (parts[1] === 'modules' && parts.length === 3) {
        for (const role of contract.featureRequiredRoles) {
          const expected = `${relative}/${name}.${role}.ts`;
          if (!existsSync(absolute(expected))) errors.push(`Feature missing ${role}: ${expected}`);
        }
      }
      return;
    }
    if (!sourceName.test(name)) errors.push(`Invalid handwritten TypeScript filename: ${relative}`);
    if (/\.(test|spec)\.ts$/.test(name)) errors.push(`Tests belong under tests/: ${relative}`);
    if (parts[1] === 'modules') {
      if (relative === 'src/modules/index.ts') return;
      const feature = parts[2];
      const match = name.match(/^(.*)\.([a-z]+)\.ts$/);
      const roles = [...contract.featureRoles, stack.persistenceRole].filter(Boolean);
      if (parts.length !== 4 || !match || match[1] !== feature || !roles.includes(match[2])) {
        errors.push(`Expected <feature>/<feature>.<role>.ts for selected stack: ${relative}`);
      }
    }
    if (parts[1] === 'plugins' && (parts.length !== 3 || !name.endsWith('.plugin.ts'))) {
      errors.push(`Expected plugins/<purpose>.plugin.ts: ${relative}`);
    }
    if (parts[1] === 'middleware' && (parts.length !== 3 || !name.endsWith('.hook.ts'))) {
      errors.push(`Expected middleware/<purpose>.hook.ts: ${relative}`);
    }
    if (parts[1] === 'types' && !name.endsWith('.d.ts')) {
      errors.push(`Shared declarations must use .d.ts: ${relative}`);
    }
  });

  walk('tests', (relative, entry) => {
    const parts = relative.split('/');
    if (parts.length === 2 && !['unit', 'integration', 'database', 'helpers'].includes(parts[1])) {
      errors.push(`Unapproved test home: ${relative}`);
    }
    if (entry.isDirectory()) {
      if (!kebab.test(entry.name)) errors.push(`Test directory must use kebab-case: ${relative}`);
    } else if (!sourceName.test(entry.name) || (parts[1] !== 'helpers' && !entry.name.endsWith('.test.ts'))) {
      errors.push(`Expected kebab-case .test.ts or helper .ts: ${relative}`);
    }
  });
  return [...new Set(errors)].sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    const contract = JSON.parse(readFileSync(path.join(root, 'project-structure.json'), 'utf8'));
    const errors = inspectStructure(root, contract);
    if (errors.length) {
      process.stderr.write(`Structure check failed:\n${errors.map((item) => `- ${item}`).join('\n')}\n`);
      process.exitCode = 1;
    } else {
      process.stdout.write(`Structure contract v${contract.contractVersion} passed (${contract.stack}).\n`);
    }
  } catch (error) {
    process.stderr.write(`Structure check failed: ${error.message}\n`);
    process.exitCode = 1;
  }
}
