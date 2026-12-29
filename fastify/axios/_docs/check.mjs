import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = readdirSync(root).filter((name) => name.endsWith('.html'));
const documents = new Map(pages.map((name) => [resolve(root, name), readFileSync(resolve(root, name), 'utf8')]));
const failures = [];
let links = 0;
for (const [path, html] of documents) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  if (new Set(ids).size !== ids.length) failures.push(path + ': duplicate IDs');
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const value = match[1].replace(/&amp;/g, '&');
    if (/^(?:https?:|data:|mailto:)/i.test(value)) continue;
    links++;
    const [file, hash] = value.split('#');
    const target = file ? resolve(dirname(path), decodeURIComponent(file)) : path;
    if (!existsSync(target)) failures.push(path + ': missing ' + value);
    if (hash && documents.has(target) && !documents.get(target).includes('id="' + hash + '"')) {
      failures.push(path + ': missing anchor ' + value);
    }
  }
  if (!html.includes('<html lang="en">')) failures.push(path + ': missing document language');
  if (!html.includes('name="viewport"')) failures.push(path + ': missing responsive viewport');
  if ((html.match(/<h1[ >]/g) || []).length !== 1) failures.push(path + ': expected one main heading');
}
if (pages.length !== 21) failures.push('Expected index plus 20 chapter pages');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Checked ' + pages.length + ' pages and ' + links + ' local references; no broken files, anchors, or duplicate IDs.');
}
