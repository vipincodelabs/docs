import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const destination = new URL('./checks/ui/', import.meta.url);
mkdirSync(destination, { recursive: true });
const files = ['input','button','field','select','label','separator'];
const provenance = [];
for (const name of files) {
  const url = `https://ui.shadcn.com/r/styles/new-york-v4/${name}.json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  const registry = await response.json();
  const content = registry.files.find(file => file.path.endsWith('/'+name+'.tsx'))?.content;
  if (!content) throw new Error('No component content for '+name);
  writeFileSync(new URL(`${name}.tsx`,destination),content);
  provenance.push({file:name+'.tsx',source:url,sha256:createHash('sha256').update(content).digest('hex')});
}
const license = await fetch('https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md');
if (!license.ok) throw new Error('Could not retrieve shadcn license');
writeFileSync(new URL('LICENSE.md',destination),await license.text());
writeFileSync(new URL('provenance.json',destination),JSON.stringify({checked:'2026-12-09',files:provenance},null,2));
console.log('Downloaded official Radix-based shadcn components for verification.');
