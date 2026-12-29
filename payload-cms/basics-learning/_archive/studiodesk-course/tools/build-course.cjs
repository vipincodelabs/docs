const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const docs = path.join(root, '_docs');
const course = require('../_docs/course.json');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
function markdown(source) {
  const lines = source.replace(/\r/g, '').split('\n');
  let out = '', list = '', code = null, buffer = [], ids = new Map();
  const closeList = () => { if (list) out += `</${list}>`; list = ''; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('```')) {
      if (code !== null) { out += `<div class="code-wrap"><div class="code-label">${esc(code || 'text')}<button class="copy" type="button">Copy</button></div><pre><code>${esc(buffer.join('\n'))}</code></pre></div>`; code = null; buffer = []; }
      else { closeList(); code = line.slice(3).trim(); }
      continue;
    }
    if (code !== null) { buffer.push(line); continue; }
    if (!line.trim()) { closeList(); continue; }
    if (line.startsWith('<!-- include:')) {
      closeList(); const rel = line.match(/^<!-- include: (.+) -->$/)?.[1];
      if (!rel) throw new Error('Invalid include: ' + line);
      const file = path.resolve(docs, rel);
      if (!file.startsWith(docs + path.sep)) throw new Error('Include outside docs');
      out += `<p class="file-label">Reference file: <a href="../${esc(rel.replaceAll('\\', '/'))}">${esc(rel)}</a></p>`;
      out += `<div class="code-wrap"><div class="code-label">TypeScript<button class="copy" type="button">Copy</button></div><pre><code>${esc(fs.readFileSync(file, 'utf8'))}</code></pre></div>`;
      continue;
    }
    const heading = line.match(/^(#{1,4}) (.+)$/);
    if (heading) { closeList(); const base = heading[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); const n = ids.get(base) || 0; ids.set(base, n + 1); const id = base + (n ? `-${n}` : ''); out += `<h${heading[1].length} id="${id}">${inline(heading[2])}</h${heading[1].length}>`; continue; }
    if (line.startsWith('|') && lines[i + 1]?.match(/^\|[\s:|-]+\|$/)) {
      closeList(); const cells = row => row.split('|').slice(1, -1).map(s => s.trim());
      out += '<div class="table-scroll"><table><thead><tr>' + cells(line).map(c => `<th scope="col">${inline(c)}</th>`).join('') + '</tr></thead><tbody>'; i += 2;
      while (i < lines.length && lines[i].startsWith('|')) { out += '<tr>' + cells(lines[i]).map(c => `<td>${inline(c)}</td>`).join('') + '</tr>'; i++; } i--;
      out += '</tbody></table></div>'; continue;
    }
    const item = line.match(/^(?:- |\d+\. )(.+)$/);
    if (item) { const kind = line.startsWith('- ') ? 'ul' : 'ol'; if (kind !== list) { closeList(); out += `<${kind}>`; list = kind; } out += `<li>${inline(item[1])}</li>`; continue; }
    closeList();
    out += line.startsWith('> ') ? `<aside class="note">${inline(line.slice(2))}</aside>` : `<p>${inline(line)}</p>`;
  }
  closeList(); if (code !== null) throw new Error('Unclosed code fence'); return out;
}
const href = (c, home) => `${home ? '_docs/chapters/' : ''}${c.slug}.html`;
function shell(title, content, current, home = false) {
  const base = home ? '_docs/' : '../';
  let nav = '', phase = '';
  for (const c of course.chapters) {
    if (phase !== c.phase) { phase = c.phase; nav += `<p class="nav-phase">${esc(phase)}</p>`; }
    nav += `<a class="nav-chapter ${c.id === current ? 'active' : ''}" ${c.id === current ? 'aria-current="page"' : ''} data-chapter="${c.id}" data-search="${esc([c.title, c.summary, c.outcome, c.phase, ...c.sources].join(' '))}" href="${href(c, home)}"><span>${String(c.id).padStart(2, '0')}</span>${esc(c.title)}<i aria-hidden="true"></i></a>`;
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Learn Payload CMS by building StudioDesk. Simple English, practical tasks, authentication and production deployment."><title>${esc(title)} · Payload Fieldnotes</title><link rel="stylesheet" href="${base}assets/course.css"><script defer src="${base}assets/course.js"></script></head><body data-chapter-id="${current || ''}"><a class="skip" href="#main">Skip to content</a><header class="topbar"><a class="brand" href="${home ? 'index.html' : '../../index.html'}"><span class="brand-icon">P/</span> Payload <strong>Fieldnotes</strong></a><div class="top-actions"><button id="menu" aria-expanded="false" aria-controls="sidebar" type="button">Chapters</button><button id="theme" type="button" aria-label="Switch color theme">Change theme</button><a href="https://payloadcms.com/docs/getting-started/what-is-payload">Official docs ↗</a></div></header><div class="layout"><aside class="sidebar" id="sidebar"><a class="home-link" href="${home ? 'index.html' : '../../index.html'}">Course overview</a><label for="search">Find a chapter</label><input id="search" type="search" placeholder="Try permissions or deployment" autocomplete="off"><p class="progress-label" id="progress-label">Your progress</p><progress id="progress" max="${course.chapters.length}" value="0">0</progress><nav aria-label="Course chapters">${nav}</nav><p id="no-results" hidden>No matching chapters.</p><p class="sidebar-foot">One project. Small steps.<br>Checked ${esc(course.reviewed)}.</p></aside><main id="main" tabindex="-1">${content}</main></div><footer class="footer">Payload Fieldnotes · StudioDesk learning project · Sources checked with Context7 and official documentation · <a href="${home ? '_docs/chapters/' : ''}36-reference-and-next-steps.html">Coverage & sources</a></footer></body></html>`;
}
fs.mkdirSync(path.join(docs, 'chapters'), {recursive: true});
for (const [i, c] of course.chapters.entries()) {
  const source = fs.readFileSync(path.join(docs, 'lessons', c.slug + '.md'), 'utf8');
  const previous = course.chapters[i - 1], next = course.chapters[i + 1];
  const bodyHTML = markdown(source);
  const tocLinks = [...bodyHTML.matchAll(/<h2 id="([^"]+)">(.+?)<\/h2>/g)].map(m => `<a href="#${m[1]}">${m[2]}</a>`).join('');
  const toc = `<details class="lesson-toc"><summary>In this chapter</summary><nav aria-label="In this chapter">${tocLinks}</nav></details>`;
  const body = `<article class="lesson"><p class="eyebrow">${esc(c.phase)} / Chapter ${String(c.id).padStart(2, '0')}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(c.summary)}</p><div class="lesson-meta"><span>${esc(c.duration)} min practice</span><span>Before: ${i ? `chapter ${i}` : 'basic JavaScript'}</span></div><div class="outcome"><strong>What you will build</strong><p>${esc(c.outcome)}</p></div>${markdown(source)}<section class="sources"><h2>Official reading</h2><ul>${c.sources.map(s=>`<li><a href="https://payloadcms.com/docs/${s}">${esc(s.replaceAll('/', ' → '))} ↗</a></li>`).join('')}</ul></section><div class="finish"><button id="complete" type="button" aria-pressed="false">Mark chapter complete</button><span id="save-status" role="status" aria-live="polite"></span></div><nav class="chapter-pagination" aria-label="Previous and next chapter">${previous ? `<a href="${href(previous, false)}">← ${esc(previous.title)}</a>` : '<a href="../../index.html">← Course overview</a>'}${next ? `<a href="${href(next, false)}">${esc(next.title)} →</a>` : '<a href="../../index.html">Return to your learning path →</a>'}</nav></article>`;
  fs.writeFileSync(path.join(docs, 'chapters', c.slug + '.html'), shell(c.title, body.replace(bodyHTML, () => toc + bodyHTML), c.id));
}
let cards = '', phase = '';
for (const c of course.chapters) {
  if (phase !== c.phase) { if (phase) cards += '</div></section>'; phase = c.phase; cards += `<section class="phase-section"><h2>${esc(phase)}</h2><div class="chapter-grid">`; }
  cards += `<a class="chapter-card" href="${href(c, true)}" data-card="${c.id}"><div class="card-top"><span>CH ${String(c.id).padStart(2, '0')}</span><span>${esc(c.duration)} MIN</span></div><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p><span class="card-action">Open chapter →</span></a>`;
}
cards += '</div></section>';
const home = `<section class="hero"><p class="eyebrow">A practical Payload CMS course</p><h1>Build it.<br>Understand it.<br><em>Ship it.</em></h1><p class="lead">Learn Payload one chapter at a time. Build StudioDesk: a team workspace with projects, account permissions, and a path to production.</p><div class="hero-actions"><a class="button" id="continue" href="${href(course.chapters[0], true)}">Start chapter 01 →</a><a href="_docs/chapters/15-auth-how-it-works.html">Explore the auth track ↗</a></div><div class="stats"><span><strong>36</strong> ordered chapters</span><span><strong>11</strong> auth & permission chapters</span><span><strong>1</strong> project throughout</span></div></section><section class="intro-grid"><div><p class="eyebrow">The project</p><h2>Your own team workspace.</h2><p>Admin A creates an account. User B manages its projects. User C can only read. A second team has its own private data. You will learn how to make each boundary work.</p></div><div class="study-note"><h2>How to use this course</h2><ol><li>Read the explanation in simple English.</li><li>Build the small project task.</li><li>Check the expected result, then mark it complete.</li></ol><p>The HTML lessons work offline. Your app needs Node.js, a database, and installed dependencies. Create that app in a separate <code>studiodesk/</code> folder.</p><p>Reference code is a learning baseline. Deployment and adversarial checks are part of the course.</p></div></section><section class="path-note"><strong>Choose your pace</strong><p>Chapters 01–14: learn the tools. Chapters 15–25: understand auth deeply. Chapters 26–36: finish the app and prepare for production. Follow the order on your first pass.</p><p>Progress is saved in this browser when storage is available. When opening files directly, browser rules may limit shared progress. All chapters remain readable without JavaScript.</p></section><div class="course-path">${cards}</div>`;
fs.writeFileSync(path.join(root, 'index.html'), shell('Learn by building', home, null, true));
console.log(`Built index.html and ${course.chapters.length} chapters.`);
