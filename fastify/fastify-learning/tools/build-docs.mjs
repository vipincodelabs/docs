import { mkdirSync, writeFileSync, existsSync, readFileSync, unlinkSync } from 'node:fs';
import { posix } from 'node:path';
import { esc } from './course/helpers.mjs';
import { basics } from './course/basics.mjs';
import { intermediate } from './course/intermediate.mjs';
import { productsPersistence } from './course/products-persistence.mjs';
import { ecosystemConcepts } from './course/integrations.mjs';
import { advanced } from './course/advanced.mjs';
import { crud } from './course/crud.mjs';
import { architecture, ecosystem, mcp, home } from './course/guides.mjs';
import { postgresPlan, postgresDatabase, postgresBuild, postgresPractice } from './course/postgres-project.mjs';
import { ecosystemPractice } from './course/ecosystem-practice.mjs';
import { drizzlePages } from './course/drizzle.mjs';
import { connectCourse, overviewSections, architecturePractice } from './course/learning-path.mjs';
import { tracks, lessonKey, trackFor, neighbors } from './course/tracks.mjs';

const lessons = [home, basics, intermediate, productsPersistence, advanced, crud, architecture, ecosystem, ecosystemConcepts, ecosystemPractice, mcp, postgresPlan, postgresDatabase, postgresBuild, postgresPractice, ...drizzlePages];
basics.short = 'Foundations';
basics.label = 'FASTIFY ESSENTIALS / 01';
intermediate.short = 'Composition and testing';
intermediate.label = 'FASTIFY ESSENTIALS / 02';
architecture.short = 'Architecture and request flow';
crud.short = 'Products CRUD workshop';
crud.label = 'PRODUCTS API / CRUD WORKSHOP';
advanced.short = 'Load and failure';
advanced.label = 'PRODUCTS API / OPERATIONS';
// Preserve the package/source reference while replacing the old competing roadmaps.
home.sections = [...overviewSections(lessons), home.sections.find(section => section.id === 'versions')];
architecture.sections.splice(2, 0, ...architecturePractice);
const pages = connectCourse(lessons);
// Lesson sources keep stable logical names; all output paths and links live here.
const paths = new Map([
  ['index', 'index'],
  ['chapter-01', 'fastify/index'], ['chapter-02', 'fastify/chapter-02'],
  ['chapter-03', 'products/operations'], ['chapter-04', 'products/crud'],
  ['products-persistence', 'products/persistence'],
  ['architecture', 'fastify/architecture'],
  ['ecosystem', 'ecosystem/index'], ['ecosystem-concepts', 'ecosystem/concepts'], ['ecosystem-practice', 'ecosystem/practice'],
  ['mcp', 'mcp/index'],
  ['postgres-project', 'project/index'], ['postgres-database', 'project/database'],
  ['postgres-build', 'project/build'], ['postgres-practice', 'project/practice'],
  ['drizzle', 'drizzle/index'], ['drizzle-foundations', 'drizzle/foundations'],
  ['drizzle-queries', 'drizzle/queries'], ['drizzle-relations', 'drizzle/relations'],
  ['drizzle-advanced', 'drizzle/advanced'], ['drizzle-project', 'drizzle/project'],
]);
const output = page => `${paths.get(posix.basename(page.slug)) ?? page.slug}.html`;
const links = new Map(pages.flatMap(page => [
  [`${page.slug}.html`, output(page)],
  [`${posix.basename(page.slug)}.html`, output(page)],
]));
mkdirSync('_docs', { recursive: true });
for (const page of pages) {
  const relative = target => posix.relative(posix.dirname(output(page)), target);
  mkdirSync(posix.dirname(`_docs/${output(page)}`), { recursive: true });
  const current = item => item === page ? 'aria-current="page"' : '';
  const nav = `<a href="index.html" ${current(home)}>Learning hub</a>` + tracks.map(track => {
    const active = trackFor(page) === track;
    return `<details class="track-nav" ${active ? 'open' : ''}><summary>${esc(track.title)}</summary>${track.lessons.map((slug, i) => {
      const item = pages.find(item => lessonKey(item) === slug);
      return `<a href="${item.slug}.html" ${current(item)}><span>${String(i + 1).padStart(2, '0')}</span>${esc(item.short)}</a>`;
    }).join('')}</details>`;
  }).join('');
  const toc = page.sections.map(section => `<a href="#${section.id}">${section.title}</a>`).join('');
  const { prev, next } = neighbors(page, pages);
  const track = trackFor(page);
  const edition = page.edition ?? (track?.id === 'products' ? 'Fastify 5 · MongoDB · Mongoose' : track?.id === 'mcp' ? 'Optional conceptual study · Review SDK versions before implementing' : 'Fastify 5 · TypeScript · Topic-based learning');
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(page.description)}"><title>${esc(page.title)} · Fastify Field Guide</title><link rel="stylesheet" href="assets/course.css"><script src="assets/course.js" defer></script></head>
<body><a class="skip" href="#main">Skip to lesson</a><div class="layout"><aside class="sidebar"><a class="brand" href="index.html"><b>F<span>↗</span></b> BACKEND<br><small>THE LEARNING LIBRARY</small></a><p class="edition">${esc(edition)}</p><nav aria-label="Course">${nav}</nav><label class="search-label" for="search">Find a section on this page</label><input id="search" type="search" placeholder="Find a concept…"><div id="search-status" role="status"></div><p class="side-note">One track at a time.<br>Lessons open offline; exercises need their listed tools.</p></aside>
<div class="workspace"><header class="topbar"><span>THE BACKEND NOTEBOOK</span><a href="${esc(page.docsUrl ?? 'https://fastify.dev/docs/latest/')}">${esc(page.docsName ?? 'Official docs')} ↗</a></header><main id="main"><div class="hero">${track ? `<p class="track-position"><a href="index.html#track-${track.id}">${esc(track.title)}</a> / Lesson ${track.lessons.indexOf(lessonKey(page)) + 1} of ${track.lessons.length}</p>` : ''}<p class="eyebrow">${esc(page.label)}</p><h1>${esc(page.title)}</h1><p class="intro">${page.description}</p><div class="tags">${(page.tags ?? [track?.title ?? 'Independent study tracks', 'TypeScript + ESM', 'Practice and checkpoints']).map(tag => `<span>${esc(tag)}</span>`).join('')}</div></div><div class="lesson-layout"><article>${page.sections.map((section, i) => `<section id="${section.id}" data-section><p class="section-number">${String(i + 1).padStart(2, '0')} / LESSON</p><h2>${section.title}</h2>${section.body}</section>`).join('')}<p id="no-results" hidden>No matching sections. Clear the search to show this page again.</p></article><aside class="toc"><strong>ON THIS PAGE</strong><nav aria-label="On this page">${toc}</nav><button type="button" id="print">Print / save PDF</button></aside></div><nav class="pager" aria-label="Lesson pagination">${prev ? `<a href="${prev.slug}.html">← ${prev.short}</a>` : '<a href="index.html">← Learning hub</a>'}${next ? `<a href="${next.slug}.html">${next.short} →</a>` : `<a href="index.html">Choose another track ↗</a>`}</nav><footer>Fastify Field Guide · Original learning examples · Sources linked within each lesson.<br>Installed versions are recorded in package-lock.json. Recheck compatibility before upgrading.</footer></main></div></div></body></html>`;

  const linkedHtml = html.replace(/\b(href|src)="([^"]+)"/g, (attribute, name, value) => {
    if (/^(?:[a-z]+:|#|\/)/i.test(value)) return attribute;
    const [target, fragment] = value.split('#');
    const mapped = links.get(target) ?? links.get(posix.normalize(posix.join(posix.dirname(page.slug), target)));
    return name + '="' + relative(mapped ?? target) + (fragment ? '#' + fragment : '') + '"';
  });
  writeFileSync('_docs/' + output(page), linkedHtml);
}
// Remove only known obsolete course outputs, never other documentation files.
const destinations = new Set(pages.map(output));
for (const legacy of [...links.keys(), 'fastify/chapter-03.html', 'fastify/chapter-04.html']) {
  const path = '_docs/' + legacy;
  if (!destinations.has(legacy) && existsSync(path) && readFileSync(path, 'utf8').includes('Fastify Field Guide')) {
    unlinkSync(path);
  }
}
console.log('Built ' + pages.length + ' linked HTML pages in topic folders.');
