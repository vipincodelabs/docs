import { readFileSync } from 'node:fs';
export function example(name) {
  return readFileSync(new URL('../examples/' + name, import.meta.url), 'utf8');
}
