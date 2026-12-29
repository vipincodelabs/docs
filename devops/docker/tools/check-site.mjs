import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { lessons } from './course.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const names = ['index.html','commands.html','project.html',...readdirSync(path.join(root,'lessons')).filter(x=>x.endsWith('.html')).map(x=>`lessons/${x}`)];
const pages = new Map(names.map(name=>[name,readFileSync(path.join(root,name),'utf8')]));
const errors=[];
let links=0, commands=0;
for(const [name,html] of pages) {
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(ids).size!==ids.length) errors.push(`${name}: duplicate IDs`);
  if((html.match(/<h1\b/g)||[]).length!==1) errors.push(`${name}: expected one h1`);
  if(!html.includes('lang="en"')||!html.includes('name="viewport"')) errors.push(`${name}: missing language or viewport`);
  if(html.includes('\uFFFD')) errors.push(`${name}: replacement character`);
  for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url=m[1];
    if(/^(https?:|mailto:)/.test(url)) continue;
    links++;
    const [rel,hash]=url.split('#');
    const target=rel?path.posix.normalize(path.posix.join(path.posix.dirname(name),rel)):name;
    const absolute=path.resolve(root,target);
    if(!existsSync(absolute)) { errors.push(`${name}: missing ${url}`); continue; }
    if(hash&&target.endsWith('.html')) {
      const targetHtml=pages.get(target)||readFileSync(absolute,'utf8');
      if(!targetHtml.includes(`id="${hash}"`))errors.push(`${name}: missing anchor ${url}`);
    }
  }
  const count=(html.match(/class="command"/g)||[]).length;
  commands+=count;
  for(const label of ['What it does:','Read the command:','Expected result:']) {
    if((html.match(new RegExp(label,'g'))||[]).length!==count) errors.push(`${name}: ${label} count`);
  }
  if(name.startsWith('lessons/')) {
    if(!html.includes('href="../index.html#contents"')) errors.push(`${name}: missing index link`);
    if((html.match(/aria-current="page"/g)||[]).length!==1) errors.push(`${name}: current lesson marker`);
  }
}
for(const [i,l] of lessons.entries()) {
  const html=pages.get(`lessons/${l.slug}.html`);
  if(!html) { errors.push(`Missing lesson ${l.slug}`);continue; }
  if(i&& !html.includes(`href="${lessons[i-1].slug}.html" rel="prev"`)) errors.push(`${l.slug}: previous link`);
  if(i<lessons.length-1&&!html.includes(`href="${lessons[i+1].slug}.html" rel="next"`)) errors.push(`${l.slug}: next link`);
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log(`Passed: ${pages.size} pages, ${lessons.length} connected lessons, ${links} local links/assets/anchors, ${commands} fully explained command blocks.`);
