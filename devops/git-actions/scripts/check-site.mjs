import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.filter(entry => !entry.name.startsWith('.') && entry.name !== 'node_modules').map(async entry => {
    const location = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(location) : entry.name.endsWith('.html') ? [location] : [];
  }));
  return groups.flat();
}
const files = await htmlFiles(root);
const pages = new Map(await Promise.all(files.map(async file => [file, await readFile(file, 'utf8')])));
let linkCount = 0;
for (const [file, html] of pages) {
  const label = path.relative(root, file);
  if (!/<html\b[^>]*lang="en"/.test(html)) failures.push(`${label}: missing English language attribute`);
  if (!/<title>[^<]+<\/title>/.test(html)) failures.push(`${label}: missing page title`);
  if ((html.match(/<h1\b/g) || []).length !== 1) failures.push(`${label}: expected one main heading`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) failures.push(`${label}: duplicate HTML IDs`);
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|mailto:|data:|tel:)/i.test(target)) continue;
    linkCount++;
    const [location, fragment] = target.split('#');
    const resolved = path.resolve(path.dirname(file), decodeURIComponent(location.split('?')[0]) || path.basename(file));
    const relative = path.relative(root, resolved);
    if (relative.startsWith('..') || path.isAbsolute(relative)) { failures.push(`${label}: link leaves the project: ${target}`); continue; }
    try {
      const info = await stat(resolved);
      if (!info.isFile()) failures.push(`${label}: link does not point to a file: ${target}`);
      if (fragment && pages.has(resolved)) {
        const targetIds = [...pages.get(resolved).matchAll(/\bid="([^"]+)"/g)].map(item => item[1]);
        if (!targetIds.includes(decodeURIComponent(fragment))) failures.push(`${label}: missing anchor: ${target}`);
      }
    } catch { failures.push(`${label}: missing local file: ${target}`); }
  }
}
const lessons = files.filter(file => path.dirname(file) === path.join(root, 'lessons'));
if (lessons.length !== 12) failures.push(`Expected 12 lessons, found ${lessons.length}`);
const index = pages.get(path.join(root, 'index.html')) || '';
for (const file of lessons) {
  const name = path.basename(file);
  if (!index.includes(`href="lessons/${name}"`)) failures.push(`Home page does not link to ${name}`);
  if (!pages.get(file).includes('data-complete-lesson')) failures.push(`${name}: missing completion control`);
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Passed: ${pages.size} HTML pages, ${lessons.length} lessons, and ${linkCount} local links/assets.`);
}
