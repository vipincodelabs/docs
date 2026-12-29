// Builds the shared parts of every page: sidebar, theme toggle, "on this page" list, code blocks, prev/next.
(function () {
  const course = window.COURSE;
  const body = document.body;
  const current = body.dataset.chapter || null;

  // ---------- theme ----------
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem('tsr-course-theme');
    if (saved) root.dataset.theme = saved;
  } catch (e) { /* storage blocked: follow the system */ }
  function toggleTheme() {
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('tsr-course-theme', root.dataset.theme); } catch (e) {}
  }

  // ---------- sidebar ----------
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    let html = '<a class="brand" href="index.html"><span class="brand-mark">TR</span><span>' +
      course.title + '<small>' + course.subtitle + '</small></span></a>';
    course.parts.forEach(function (part) {
      html += '<div class="side-part">Part ' + part.id + ' · ' + part.title + '</div>';
      course.chapters.filter(function (c) { return c.part === part.id; }).forEach(function (c) {
        html += '<a class="side-link' + (c.n === current ? ' active' : '') + '" href="' + c.file + '">' +
          '<span class="num">' + c.n + '</span><span>' + c.title + '</span></a>';
      });
    });
    html += '<div class="side-tools"><a class="btn" href="index.html">Contents</a>' +
      '<button class="btn" type="button" id="theme-btn">Light / dark</button></div>';
    sidebar.innerHTML = html;
    document.getElementById('theme-btn').addEventListener('click', toggleTheme);

    const menu = document.createElement('button');
    menu.className = 'menu-toggle';
    menu.type = 'button';
    menu.textContent = '☰ Chapters';
    menu.addEventListener('click', function () { body.classList.toggle('menu-open'); });
    body.appendChild(menu);
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('a')) body.classList.remove('menu-open');
    });
  }

  // ---------- index page: chapter list ----------
  const index = document.getElementById('chapter-index');
  if (index) {
    let html = '';
    course.parts.forEach(function (part) {
      html += '<section class="part-block"><p class="eyebrow">Part ' + part.id + '</p><h2>' + part.title + '</h2><ul class="chapter-list">';
      course.chapters.filter(function (c) { return c.part === part.id; }).forEach(function (c) {
        html += '<li><a href="' + c.file + '"><span class="n">' + c.n + '</span><span><span class="t">' +
          c.title + '</span><span class="d">' + c.desc + '</span></span></a></li>';
      });
      html += '</ul></section>';
    });
    index.innerHTML = html;
  }

  // ---------- code blocks ----------
  // Code is written raw inside <script type="text/code" data-lang="tsx" data-file="src/x.tsx">, so no HTML escaping.
  function dedent(text) {
    const lines = text.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
    const indents = lines.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^ */)[0].length; });
    const min = indents.length ? Math.min.apply(null, indents) : 0;
    return lines.map(function (l) { return l.slice(min); }).join('\n');
  }
  document.querySelectorAll('script[type="text/code"]').forEach(function (node) {
    const lang = node.dataset.lang || 'tsx';
    const file = node.dataset.file;
    const wrap = document.createElement('div');
    wrap.className = 'code';
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = (file ? '<span class="file"></span>' : '<span class="lang">' + lang + '</span>') +
      '<button class="copy-btn" type="button">Copy</button>';
    if (file) head.querySelector('.file').textContent = file;
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.className = 'language-' + lang;
    code.textContent = dedent(node.textContent);
    pre.appendChild(code);
    wrap.appendChild(head);
    wrap.appendChild(pre);
    head.querySelector('.copy-btn').addEventListener('click', function (e) {
      const btn = e.currentTarget;
      const done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1200); };
      if (navigator.clipboard) navigator.clipboard.writeText(code.textContent).then(done, function () {});
    });
    node.replaceWith(wrap);
  });
  if (window.Prism) window.Prism.highlightAll();

  // ---------- "on this page" ----------
  const toc = document.getElementById('toc');
  if (toc) {
    const heads = document.querySelectorAll('.content h2');
    let items = '';
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 's' + (i + 1) + '-' + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      items += '<li><a href="#' + h.id + '">' + h.textContent + '</a></li>';
    });
    toc.className = 'toc-local';
    toc.innerHTML = '<strong>On this page</strong><ol>' + items + '</ol>';
  }

  // ---------- prev / next ----------
  const pager = document.getElementById('pager');
  if (pager && current) {
    const i = course.chapters.findIndex(function (c) { return c.n === current; });
    const prev = course.chapters[i - 1];
    const next = course.chapters[i + 1];
    pager.className = 'pager';
    pager.innerHTML =
      (prev ? '<a class="prev" href="' + prev.file + '"><small>← Previous · ' + prev.n + '</small>' + prev.title + '</a>'
            : '<a class="prev" href="index.html"><small>← Back</small>Contents</a>') +
      (next ? '<a class="next" href="' + next.file + '"><small>Next · ' + next.n + ' →</small>' + next.title + '</a>'
            : '<a class="next" href="index.html"><small>Done →</small>Back to contents</a>');
  }
})();
