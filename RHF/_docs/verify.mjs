import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));
const pages = [join(root, 'index.html'), ...readdirSync(join(root, 'chapters')).filter(f=>f.endsWith('.html')).map(f=>join(root,'chapters',f))];
const failures = [];
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<code data-source="([^"]+)"[^>]*>([\s\S]*?)<\/code>/g)) {
    const decoded = match[2].replaceAll('&quot;','"').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&');
    const source = readFileSync(join(root,'examples',match[1]),'utf8').trim();
    if (decoded !== source) failures.push(`${file}: displayed source differs from ${match[1]}`);
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if (new Set(ids).size !== ids.length) failures.push(`${file}: duplicate id`);
  if ((html.match(/<h1>/g) || []).length !== 1) failures.push(`${file}: expected one h1`);
  if (!html.includes('lang="en"') || !html.includes('name="viewport"')) failures.push(`${file}: missing page metadata`);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const href = match[1];
    if (/^(https?:|mailto:|data:)/.test(href)) continue;
    const [path, hash] = href.split('#');
    const target = path ? resolve(dirname(file), path) : file;
    if (!existsSync(target)) { failures.push(`${file}: missing ${href}`); continue; }
    if (hash && target.endsWith('.html')) {
      const targetHtml = readFileSync(target,'utf8');
      if (!targetHtml.includes(`id="${hash}"`)) failures.push(`${file}: missing anchor ${href}`);
    }
  }
}
const manifest = JSON.parse(readFileSync(join(root,'assets','chapters.json'),'utf8'));
if (pages.length !== manifest.length + 1) failures.push('Chapter manifest does not match pages.');
const examples = readdirSync(join(root,'examples'));
for (const file of examples) {
  const source = readFileSync(join(root,'examples',file),'utf8');
  if (source.includes('\\${') || source.includes('\\`')) failures.push(`${file}: escaped template literal in generated example`);
  if (/\brules\s*[:=]|\b(?:required|pattern|minLength|validate)\s*:/.test(source)) failures.push(`${file}: duplicated built-in validation; use the feature Zod schema`);
}
if (failures.length) { failures.forEach(f=>console.error(f)); process.exitCode = 1; }
else console.log(`Verified ${pages.length} HTML pages, all local links and anchors, and ${examples.length} downloadable example files.`);
