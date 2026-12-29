import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import sql from '../sql/course.mjs';
import drizzle from '../drizzle/course.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const pages = ['index.html', 'sql/index.html', 'drizzle/index.html',
  ...sql.map(c => `sql/${c.slug}.html`), ...drizzle.map(c => `drizzle/${c.slug}.html`)];
let localLinks = 0;
for (const name of pages) {
  const file = resolve(root, name);
  const html = readFileSync(file, 'utf8');
  assert.match(html, /^<!doctype html>/i, name);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${name}: one main heading`);
  assert.match(html, /lang="en"/, name);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length, new Set(ids).size, `${name}: duplicate IDs`);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const link = m[1].replaceAll('&amp;', '&');
    if (/^(https?:|mailto:|data:)/.test(link)) continue;
    const [path, fragment] = link.split('#');
    const target = path ? resolve(dirname(file), decodeURIComponent(path)) : file;
    assert.ok(existsSync(target), `${name}: broken local link ${link}`);
    if (fragment) assert.ok(readFileSync(target,'utf8').includes(`id="${fragment}"`), `${name}: missing anchor ${link}`);
    localLinks++;
  }
  if (!name.endsWith('index.html')) {
    assert.match(html, /Your turn/, `${name}: practice missing`);
    assert.match(html, /Check your answer/, `${name}: answer missing`);
    assert.match(html, /aria-label="Lesson pages"/, `${name}: navigation missing`);
    assert.match(html, /aria-current="page"/, `${name}: active sidebar missing`);
  }
}
assert.equal(sql.length, 14);
assert.equal(drizzle.length, 16);
console.log(`PASS: ${pages.length} HTML pages, ${localLinks} local links, practice answers, headings, and chapter navigation.`);
