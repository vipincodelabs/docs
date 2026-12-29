import { readFileSync } from 'node:fs';
const lock = JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
export const versions = ['react','react-hook-form','zod','@hookform/resolvers','@hookform/lenses','react-window','next','typescript','vitest']
  .map(name => [name, lock.packages['node_modules/'+name]?.version || 'not installed']);
