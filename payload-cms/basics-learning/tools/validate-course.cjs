const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const catalog = require('../_docs/course.json');
const pages = ['index.html', ...catalog.chapters.map(c => `_docs/chapters/${c.slug}.html`)];
const failures = [];
let linkCount = 0, wordCount = 0, codeCount = 0;
const idsByFile = new Map();
for (const rel of pages) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) { failures.push(`Missing page: ${rel}`); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  if (new Set(ids).size !== ids.length) failures.push(`Duplicate HTML id: ${rel}`);
  idsByFile.set(file, new Set(ids));
  if (!html.startsWith('<!doctype html>') || !html.includes('<html lang="en">')) failures.push(`Missing document shell: ${rel}`);
  if ((html.match(/<h1[ >]/g) || []).length !== 1) failures.push(`Expected one h1: ${rel}`);
  if ((html.match(/class="nav-chapter /g) || []).length !== catalog.chapters.length) failures.push(`Incomplete chapter navigation: ${rel}`);
  if (html.includes('<!-- include:') || html.includes('```')) failures.push(`Unrendered source: ${rel}`);
  if (rel !== 'index.html') {
    for (const heading of ['In short', 'Build it', 'Check your work', 'If you get stuck', 'Official reading']) {
      if (!html.includes(`>${heading}</h2>`)) failures.push(`Missing ${heading}: ${rel}`);
    }
    if (!html.includes('aria-current="page"')) failures.push(`Missing active chapter marker: ${rel}`);
    const source = fs.readFileSync(path.join(root, '_docs', 'lessons', path.basename(rel, '.html') + '.md'), 'utf8');
    if (/^```(ts|tsx|css)$/m.test(source)) failures.push(`Code block without a file name or label: ${rel}`);
    if (!/## If you get stuck\s+\|/.test(source)) failures.push(`Troubleshooting is not a table: ${rel}`);
    const words = source.replace(/```[\s\S]*?```/g, '').split(/\s+/).length;
    wordCount += words;
    if (words < 220) failures.push(`Lesson too short (${words} words): ${rel}`);
  }
  codeCount += (html.match(/<pre>/g) || []).length;
}
for (const rel of pages) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const target = match[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|data:)/.test(target)) continue;
    linkCount++;
    const [local, fragment] = decodeURI(target).split('#');
    const resolved = path.resolve(path.dirname(file), local || path.basename(file));
    if (!resolved.startsWith(root + path.sep)) { failures.push(`Link escapes project: ${rel} -> ${target}`); continue; }
    if (!fs.existsSync(resolved)) { failures.push(`Broken link: ${rel} -> ${target}`); continue; }
    if (fragment && idsByFile.has(resolved) && !idsByFile.get(resolved).has(fragment)) failures.push(`Broken anchor: ${rel} -> ${target}`);
  }
}
assert.equal(new Set(catalog.chapters.map(c => c.slug)).size, catalog.chapters.length);
assert.deepEqual(catalog.chapters.map(c => c.id), Array.from({length: catalog.chapters.length}, (_, i) => i + 1));
new vm.Script(fs.readFileSync(path.join(root, '_docs/assets/course.js'), 'utf8'));
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`PASS: ${pages.length} HTML pages, ${linkCount} local links, ${codeCount} code blocks, approximately ${wordCount} lesson prose words.`);
console.log('All chapters have ordered navigation, tasks, checkpoints, troubleshooting, unique IDs, and source links.');
