const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const docs = path.join(root, '_docs');
const course = require('../_docs/course.json');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
// Small syntax highlighter. It only adds spans, so copied code stays exact.
const KEYWORDS = 'import|export|from|default|const|let|var|function|return|if|else|for|while|of|in|new|await|async|try|catch|finally|throw|type|interface|extends|as|satisfies|typeof|true|false|null|undefined|switch|case|break|continue|class|void';
const STRINGS = "(?<!\\w)'(?:\\\\.|[^'\\\\\\n])*'|\"(?:\\\\.|[^\"\\\\\\n])*\"";
const GRAMMAR = {
  js: new RegExp(`(?<hc>\\/\\*[\\s\\S]*?\\*\\/|(?<!:)\\/\\/.*)|(?<hs>${STRINGS}|\`(?:\\\\.|[^\`\\\\])*\`)|(?<![.\\w-])(?<hk>${KEYWORDS})(?![\\w-]|\\s*:)|(?<hf>\\b[A-Za-z_$][\\w$]*(?=\\())|(?<hn>\\b\\d[\\d_.]*\\b)`, 'g'),
  css: new RegExp(`(?<hc>\\/\\*[\\s\\S]*?\\*\\/|(?<!:)\\/\\/.*)|(?<hs>${STRINGS})|(?<hf>--?[a-z][\\w-]*|@[a-z]+)|(?<hn>#[\\da-f]{3,8}\\b|\\b\\d[\\d.]*(?:px|rem|em|%|s)?)`, 'gi'),
  json: /(?<hf>"[^"\n]*"(?=\s*:))|(?<hs>"[^"\n]*")|(?<hn>\b\d+\b)|(?<hk>\b(?:true|false|null)\b)/g,
  shell: new RegExp(`(?<hc>(?<=^|\\s)#.*)|(?<hs>${STRINGS})|(?<=^\\s*)(?<hf>[\\w.$:-]+)|(?<hn>(?<=\\s)--?[A-Za-z][\\w-]*)`, 'gm'),
  env: /(?<hc>^#.*)|(?<hf>^[A-Z][A-Z0-9_]*(?==))/gm,
};
const LANG = { ts: 'js', tsx: 'js', js: 'js', jsx: 'js', mts: 'js', mjs: 'js', css: 'css', scss: 'css', json: 'json', powershell: 'shell', bash: 'shell', sh: 'shell', dotenv: 'env', env: 'env' };
const LABEL = { ts: 'TypeScript', tsx: 'TypeScript (React)', js: 'JavaScript', css: 'CSS', scss: 'SCSS', json: 'JSON', powershell: 'Terminal', bash: 'Terminal', dotenv: '.env', text: 'Overview' };
function highlight(text, lang) {
  const grammar = GRAMMAR[LANG[lang]];
  if (!grammar) return esc(text);
  let out = '', last = 0;
  for (const m of text.matchAll(grammar)) {
    const [kind, value] = Object.entries(m.groups).find(([, v]) => v !== undefined);
    out += esc(text.slice(last, m.index)) + `<span class="${kind}">${esc(value)}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}
function codeBlock(text, lang, label) {
  text = text.replace(/\r/g, '').trimEnd();
  const count = text.split('\n').length, long = count > 30, more = `Show all ${count} lines`;
  return `<div class="code-wrap${long ? ' long' : ''}"><div class="code-label"><span>${label}</span><button class="copy" type="button">Copy</button></div><pre><code>${highlight(text, lang)}</code></pre>${long ? `<button class="more" type="button" aria-expanded="false" data-label="${more}">${more}</button>` : ''}</div>`;
}
function markdown(source) {
  const lines = source.replace(/\r/g, '').split('\n');
  let out = '', list = '', code = null, buffer = [], ids = new Map();
  const closeList = () => { if (list) out += `</${list}>`; list = ''; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('```')) {
      if (code !== null) { const [lang, ...name] = code.split(' '); out += codeBlock(buffer.join('\n'), lang, esc(name.join(' ') || LABEL[lang || 'text'] || lang)); code = null; buffer = []; }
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
      out += codeBlock(fs.readFileSync(file, 'utf8'), path.extname(rel).slice(1), `<a href="../${esc(encodeURI(rel))}">${esc(rel.replace('examples/shop/', ''))}</a>`);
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
    if (item) { const kind = line.startsWith('- ') ? 'ul' : 'ol'; if (kind !== list) { closeList(); const start = kind === 'ol' ? parseInt(line, 10) : 1; out += start > 1 ? `<ol start="${start}">` : `<${kind}>`; list = kind; } out += `<li>${inline(item[1])}</li>`; continue; }
    closeList();
    out += line.startsWith('> ') ? `<aside class="note"><b>Note</b>${inline(line.slice(2))}</aside>` : `<p>${inline(line)}</p>`;
  }
  closeList(); if (code !== null) throw new Error('Unclosed code fence'); return out;
}
// "In short", "Build it", "Check your work" and "If you get stuck" become panels.
const PANELS = { 'in-short': 'short', 'build-it': 'build', 'check-your-work': 'check', 'if-you-get-stuck': 'stuck' };
const sections = html => html.split(/(?=<h2 id=)/).map(part => { const kind = PANELS[part.match(/^<h2 id="([^"]+)"/)?.[1]]; return kind ? `<section class="panel ${kind}">${part}</section>` : part; }).join('');
const phaseName = p => p.replace(/^\d+ \/ /, '');
const href = (c, home) => `${home ? '_docs/chapters/' : ''}${c.slug}.html`;
function shell(title, content, current, home = false) {
  const base = home ? '_docs/' : '../';
  let nav = '', phase = '';
  for (const c of course.chapters) {
    if (phase !== c.phase) { if (phase) nav += '</details>'; phase = c.phase; nav += `<details class="nav-group"${course.chapters.some(x => x.phase === phase && x.id === current) ? ' open' : ''}><summary>${esc(phaseName(phase))}<small></small></summary>`; }
    nav += `<a class="nav-chapter ${c.id === current ? 'active' : ''}" ${c.id === current ? 'aria-current="page"' : ''} data-chapter="${c.id}" data-search="${esc([c.title, c.summary, c.outcome, c.phase, ...c.sources].join(' '))}" href="${href(c, home)}"><span>${c.id}</span>${esc(c.title)}<i aria-hidden="true"></i></a>`;
  }
  nav += '</details>';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Learn Payload CMS by building an online shop: fundamentals, roles and permissions, S3 uploads, Stripe, branding, SEO and deployment."><title>${esc(title)} · Payload Fieldnotes</title><script>(function(){var t=null;try{t=JSON.parse(localStorage.getItem('payload-fieldnotes-theme'))}catch(e){}if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';document.documentElement.dataset.theme=t})()</script><link rel="stylesheet" href="${base}assets/course.css"><script defer src="${base}assets/course.js"></script></head><body data-chapter-id="${current || ''}"><a class="skip" href="#main">Skip to content</a><header class="topbar"><a class="brand" href="${home ? 'index.html' : '../../index.html'}"><svg class="brand-icon" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="var(--accent)"/><path d="M8 7h10M8 13h10M8 19h6" stroke="var(--on-accent)" stroke-width="2.4" stroke-linecap="round"/></svg>Payload Fieldnotes</a><div class="top-actions"><button id="menu" aria-expanded="false" aria-controls="sidebar" type="button">Chapters</button><button id="theme" type="button" aria-label="Switch color theme">Theme</button><a href="https://payloadcms.com/docs/getting-started/what-is-payload">Official docs ↗</a></div></header><div class="layout"><aside class="sidebar" id="sidebar"><label class="sr" for="search">Find a chapter</label><input id="search" type="search" placeholder="Find a chapter  ( / )" autocomplete="off"><p class="progress-label" id="progress-label">Your progress</p><progress id="progress" max="${course.chapters.length}" value="0">0</progress><nav aria-label="Course chapters">${nav}</nav><p id="no-results" hidden>No matching chapters.</p><p class="sidebar-foot">Payload ${esc(course.payloadVersion)}, checked ${esc(course.reviewed)}.</p></aside><main id="main" tabindex="-1">${content}</main></div><footer class="footer">Checked against the official docs for Payload ${esc(course.payloadVersion)} · <a href="${home ? '_docs/chapters/' : ''}${course.chapters.at(-1).slug}.html">Coverage & sources</a></footer></body></html>`;
}
fs.mkdirSync(path.join(docs, 'chapters'), {recursive: true});
for (const [i, c] of course.chapters.entries()) {
  const source = fs.readFileSync(path.join(docs, 'lessons', c.slug + '.md'), 'utf8');
  const previous = course.chapters[i - 1], next = course.chapters[i + 1];
  const bodyHTML = markdown(source);
  const official = '<h2 id="official-reading">Official reading</h2>';
  const toc = [...(bodyHTML + official).matchAll(/<h2 id="([^"]+)">(.+?)<\/h2>/g)].map(m => `<a href="#${m[1]}">${m[2]}</a>`).join('');
  const lesson = sections(bodyHTML.replace(/<h2 id="([^"]+)">(.+?)<\/h2>/g, (all, id, text) => PANELS[id] ? all : `<h2 id="${id}">${text}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h2>`));
  const body = `<div class="page"><article class="lesson"><p class="crumb">${esc(phaseName(c.phase))}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(c.summary)}</p><div class="lesson-meta"><span>Chapter ${c.id} of ${course.chapters.length}</span><span>About ${esc(c.duration)} min</span><span><b>You will have:</b> ${esc(c.outcome)}</span></div>${lesson}<section class="sources">${official}<ul>${c.sources.map(s => `<li><a href="https://payloadcms.com/docs/${s}">${esc(s.replaceAll('/', ' / '))}</a></li>`).join('')}</ul></section><div class="finish"><button id="complete" type="button" aria-pressed="false">Mark chapter complete</button><span id="save-status" role="status" aria-live="polite"></span></div><nav class="chapter-pagination" aria-label="Previous and next chapter">${previous ? `<a href="${href(previous, false)}"><small>Previous</small>${esc(previous.title)}</a>` : '<a href="../../index.html"><small>Back to</small>Course overview</a>'}${next ? `<a href="${href(next, false)}"><small>Next</small>${esc(next.title)}</a>` : '<a href="../../index.html"><small>Back to</small>Course overview</a>'}</nav></article><nav class="toc" aria-label="On this page"><p>On this page</p>${toc}</nav></div>`;
  fs.writeFileSync(path.join(docs, 'chapters', c.slug + '.html'), shell(c.title, body, c.id));
}
const ABOUT = ['Every main idea in Payload, with small exercises.', 'Catalog, storefront, cart and orders.', 'Login, sessions, roles and permissions.', 'S3 uploads, Stripe, branding and SEO.', 'Jobs, migrations, deployment and tests.', 'Make it yours, and look things up.'];
const cards = [...new Set(course.chapters.map(c => c.phase))].map((phase, n) => `<section class="phase-section"><div><h2>${esc(phaseName(phase))}</h2><p>${ABOUT[n]}</p></div><div>${course.chapters.filter(c => c.phase === phase).map(c => `<a class="row" href="${href(c, true)}" data-card="${c.id}"><span>${c.id}</span><b>${esc(c.title)}</b><span>${esc(c.duration)} min</span><small>${esc(c.summary)}</small></a>`).join('')}</div></section>`).join('');
const at = slug => { const c = course.chapters.find(c => c.slug === slug); if (!c) throw new Error('Unknown chapter ' + slug); return c; };
const link = (slug, text) => `<a href="${href(at(slug), true)}">${text}</a>`;
const topics = [['24-permission-based-access', 'Roles and permissions'], ['29-s3-presigned-uploads', 'S3 presigned uploads'], ['31-stripe-checkout', 'Stripe payments'], ['33-dashboard-branding', 'Logo and theme in the dashboard'], ['34-seo', 'SEO']];
const home = `<div class="home"><section class="hero"><h1>Learn Payload CMS by building an online shop</h1><p class="lead">${course.chapters.length} short chapters. Learn the fundamentals first, then add accounts, permissions, uploads, payments and branding, one working part at a time.</p><div class="hero-actions"><a class="button" id="continue" href="${href(course.chapters[0], true)}">Start chapter 1</a>${link('15-plan-the-shop', 'Skip to the shop project')}</div><ul class="topics"><li>Jump to</li>${topics.map(([slug, text]) => `<li>${link(slug, text)}</li>`).join('')}</ul></section>${cards}<section class="about"><h2>About this course</h2><p>Written for Payload ${esc(course.payloadVersion)} and checked against the official docs on ${esc(course.reviewed)}. The finished shop is in <code>_docs/examples/shop</code>. It was compiled, tested and run in a browser, but not with real Stripe, AWS or email accounts.</p><p>Your progress is saved in this browser. The earlier StudioDesk course is <a href="_archive/studiodesk-course/index.html">in the archive</a>.</p></section></div>`;
fs.writeFileSync(path.join(root, 'index.html'), shell('Learn by building', home, null, true));
console.log(`Built index.html and ${course.chapters.length} chapters.`);
