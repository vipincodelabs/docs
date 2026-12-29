import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, extname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { tracks, learningOrder } from './course/tracks.mjs';

function htmlPages(directory = '') {
  return readdirSync(join('_docs', directory), { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? htmlPages(path) : path.endsWith('.html') ? [path] : [];
  });
}
const pages = htmlPages();
assert.equal(new Set(learningOrder).size, learningOrder.length, 'A lesson belongs to more than one track');
assert.equal(pages.length, learningOrder.length, 'Generated page count does not match the curriculum');
const ids = new Map();
for (const page of pages) {
  const path = resolve('_docs', page);
  const html = readFileSync(path, 'utf8');
  const found = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(found).size, found.length, `${page}: duplicate ids`);
  ids.set(path, new Set(found));
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /aria-current="page"/);
  assert.ok(!html.includes('[object Object]'), `${page}: unresolved content`);
  const pagination = html.match(/<nav class="pager"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(pagination, `${page}: missing pagination`);
  const activeTrack = html.match(/<details class="track-nav" open>[\s\S]*?<\/details>/)?.[0];
  if (page !== 'index.html') {
    assert.ok(activeTrack, `${page}: current track must be expanded`);
    assert.match(html, /id="your-place"/, `${page}: missing prerequisites`);
    assert.match(html, /id="use-it"/, `${page}: missing practice checkpoint`);
    const trackLinks = [...activeTrack.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    for (const match of pagination.matchAll(/href="([^"]+)"/g)) {
      assert.ok(trackLinks.includes(match[1]) || resolve(dirname(path), match[1]) === resolve('_docs/index.html'), `${page}: pagination leaves the selected track`);
    }
  } else {
    for (const track of tracks) assert.match(html, new RegExp(`id="track-${track.id}"`), `Hub is missing ${track.title}`);
  }
}
let localLinks = 0;
for (const page of pages) {
  const path = resolve('_docs', page);
  const html = readFileSync(path, 'utf8');
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const link = match[1].replaceAll('&amp;', '&');
    if (/^(https?:|mailto:|data:)/.test(link)) continue;
    const [target, fragment] = link.split('#');
    const destination = target ? resolve(dirname(path), target) : path;
    assert.ok(existsSync(destination), `${page}: missing ${link}`);
    if (fragment && extname(destination) === '.html') {
      assert.ok(ids.get(destination)?.has(fragment), `${page}: missing anchor ${link}`);
    }
    localLinks++;
  }
}
// Entry links outside the generated course must also survive folder changes.
for (const document of ['README.md', '_docs/README.md', 'examples/drizzle-blog/README.md']) {
  const markdown = readFileSync(document, 'utf8');
  for (const match of markdown.matchAll(/\]\(([^)]+\.html(?:#[^)]*)?)\)/g)) {
    if (/^https?:/.test(match[1])) continue;
    const [target, fragment] = match[1].split('#');
    const destination = resolve(dirname(document), target);
    assert.ok(existsSync(destination), `${document}: missing ${match[1]}`);
    if (fragment) assert.ok(ids.get(destination)?.has(fragment), `${document}: missing anchor ${match[1]}`);
    localLinks++;
  }
}
for (const script of ['_docs/assets/course.js', 'tools/build-docs.mjs', ...readdirSync('tools/course').filter(x => x.endsWith('.mjs')).map(x => `tools/course/${x}`)]) {
  const result = spawnSync(process.execPath, ['--check', script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}
console.log(`Verified ${pages.length} pages, ${localLinks} local links/anchors, and browser/generator script syntax.`);
