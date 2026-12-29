import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import sql from '../sql/course.mjs';
import drizzle from '../drizzle/course.mjs';
import { esc, p, h } from './docs-kit.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
function save(path, content) {
  const target = resolve(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, 'utf8');
}
function shell({title, content, nav = '', depth = 1, course = ''}) {
  const base = depth ? '../' : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Learn SQL and Drizzle in simple English, with explained examples and practice questions.">
<title>${esc(title)} · Database Notebook</title><link rel="stylesheet" href="${base}assets/docs.css">
<script src="${base}assets/docs.js" defer></script></head>
<body data-course="${esc(course)}"><a class="skip" href="#main">Skip to lesson</a>
<header class="topbar"><a class="brand" href="${base}index.html"><span class="brand-mark" aria-hidden="true">db.</span> Database Notebook</a>
<nav aria-label="Courses"><a href="${base}sql/index.html">SQL</a><a href="${base}drizzle/index.html">Drizzle + Next.js</a></nav></header>
<div class="layout ${nav ? '' : 'no-sidebar'}">${nav}<main id="main">${content}</main></div>
<footer class="site-footer">Learn a little. Run the code. Explain it in your own words.<br><a href="${base}index.html">Back to the learning home</a></footer>
</body></html>`;
}
const courses = [
  {folder:'sql', title:'SQL, one clear query at a time.', short:'SQL foundations', label:'01 / LEARN THE LANGUAGE', description:'From your first SELECT to joins, grouping, subqueries, and practical reports.', chapters:sql},
  {folder:'drizzle', title:'Build a blog. Understand every layer.', short:'Drizzle + Next.js', label:'02 / BUILD WITH IT', description:'Use PostgreSQL and Drizzle in a full-stack Next.js blog with Server Actions.', chapters:drizzle},
];
for (const c of courses) {
  const sidebar = (active) => `<aside class="sidebar"><details open><summary>${c.short} · chapters</summary><nav aria-label="Chapter navigation"><a class="course-home" href="index.html">Course index</a><ol>${c.chapters.map((ch,i)=>`<li><a ${active===i ? 'aria-current="page"' : ''} href="${ch.slug}.html"><span>${String(i+1).padStart(2,'0')}</span>${esc(ch.title)}</a></li>`).join('')}</ol></nav></details></aside>`;
  const cards = c.chapters.map((ch,i)=>`<li class="chapter-card" data-search="${esc(`${ch.title} ${ch.intro}`.toLowerCase())}" data-lesson="${c.folder}/${ch.slug}"><a href="${ch.slug}.html"><span class="chapter-number">${String(i+1).padStart(2,'0')}</span><span><h3>${esc(ch.title)}</h3><p>${esc(ch.intro)}</p></span><span class="completion" aria-label="Completed"></span></a></li>`).join('');
  const resources = c.folder === 'sql'
    ? '<a href="practice/01-setup.sql">Sample database</a><a href="practice/02-questions.sql">Practice questions</a><a href="practice/03-answers.sql">Worked answers</a>'
    : '<a href="blog-app/README.txt">Run the included blog</a><a href="blog-app/package.json">Project versions</a><a href="13-reports-and-advanced-queries.html">Query reports</a>';
  save(`${c.folder}/index.html`,shell({title:c.short,course:c.folder,content:`<p class="eyebrow">${c.label}</p><h1>${c.title}</h1><p class="lead">${c.description} Short steps, explained code, and questions you can try yourself.</p>
<div class="meta"><span>${c.chapters.length} chapters</span><span>Beginner → practical</span><span>PostgreSQL</span></div>
<div class="callout"><strong>A good way to learn</strong><p>Read one example. Guess its result. Run it. Then explain why it worked. Open a practice answer only after you have tried the question.</p></div>
<div class="resources">${resources}</div><h2>Your learning path</h2><label class="search-label" for="chapter-search">Find a chapter</label><input class="chapter-search" id="chapter-search" type="search" placeholder="Try joins, auth, grouping…" autocomplete="off"><p id="search-status" class="muted" aria-live="polite">${c.chapters.length} chapters</p><ol class="chapter-list">${cards}</ol><noscript><p>All chapters and answers work without JavaScript. Search, copy buttons, and saved progress need JavaScript.</p></noscript>`}));
  c.chapters.forEach((ch,i)=>{
    const prev = c.chapters[i-1], next = c.chapters[i+1];
    const pager = `<nav class="pager" aria-label="Lesson pages">${prev?`<a href="${prev.slug}.html"><small>← Previous</small>${esc(prev.title)}</a>`:'<a href="index.html"><small>← Overview</small>Course index</a>'}${next?`<a href="${next.slug}.html"><small>Next →</small>${esc(next.title)}</a>`:`<a href="index.html"><small>Course complete →</small>Return to index</a>`}</nav>`;
    save(`${c.folder}/${ch.slug}.html`,shell({title:ch.title,course:c.folder,nav:sidebar(i),content:`<div class="breadcrumb"><a href="index.html">${c.short}</a> / Chapter ${i+1}</div><p class="eyebrow">CHAPTER ${String(i+1).padStart(2,'0')} OF ${c.chapters.length}</p><h1>${esc(ch.title)}</h1><p class="lead">${esc(ch.intro)}</p><article class="lesson">${ch.body}</article><div class="lesson-end"><button type="button" class="mark-done" data-lesson="${c.folder}/${ch.slug}" aria-pressed="false">Mark lesson complete</button><span class="progress-note">Progress is saved in this browser when available.</span><span class="progress-status" role="status"></span></div>${pager}`}));
  });
}
save('index.html',shell({title:'Learn SQL and Drizzle',depth:0,content:`<p class="eyebrow">YOUR DATABASE LEARNING NOTEBOOK</p><h1>Understand the query.<br>Then build the app.</h1><p class="lead">A friendly path from SQL basics to a working Next.js blog. Simple English, real examples, and practice that helps things stick.</p><div class="meta"><span>30 linked chapters</span><span>Worked answers</span><span>Complete blog source</span></div><div class="course-grid">${courses.map(c=>`<a class="course-card" href="${c.folder}/index.html"><p class="eyebrow">${c.label}</p><h2>${c.short}</h2><p>${c.description}</p><span class="start-link">Open ${c.chapters.length} chapters →</span></a>`).join('')}</div>${h('Start small. Keep going.',p('Start with SQL if you are new to databases. When you understand filters, joins, and counts, use the Drizzle course to build the same ideas into an app. Each chapter links back to its index and forward to the next step.'))}<div class="callout"><strong>Ready to read</strong><p>These lessons work offline. Open this index.html in a browser. You only need Node.js and PostgreSQL when you want to run the blog or execute the SQL exercises.</p></div>`}));
console.log(`Built ${sql.length + drizzle.length} chapters and 3 indexes.`);
