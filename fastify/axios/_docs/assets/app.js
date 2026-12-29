(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } },
  };
  let toastTimer;
  function toast(message) {
    const element = $('.toast');
    element.textContent = message;
    element.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('visible'), 2500);
  }

  $('.theme-toggle').addEventListener('click', () => {
    const explicit = document.documentElement.dataset.theme;
    const dark = explicit ? explicit === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    storage.set('axios-guide-theme', theme);
    $('.theme-toggle').setAttribute('aria-label', 'Switch to ' + (dark ? 'dark' : 'light') + ' theme');
  });

  const menu = $('.menu-button');
  function closeMenu() {
    document.body.classList.remove('nav-open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open chapter menu');
  }
  menu.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', (open ? 'Close' : 'Open') + ' chapter menu');
  });
  $('.nav-backdrop').addEventListener('click', closeMenu);
  $$('.sidebar a').forEach((link) => link.addEventListener('click', closeMenu));
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
      closeMenu();
      menu.focus();
    }
  });

  // Syntax colors are progressive enhancement. The original text stays copyable.
  const tokenPattern = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*|#[^\n]*|\b(?:import|from|export|default|const|let|async|await|function|return|if|else|try|catch|throw|new|type|as|interface|for|of|void|true|false|null|undefined)\b|\b\d+(?:[._]\d+)*\b)/g;
  $$('pre code').forEach((code) => {
    const text = code.textContent;
    const fragment = document.createDocumentFragment();
    let position = 0;
    for (const match of text.matchAll(tokenPattern)) {
      fragment.append(document.createTextNode(text.slice(position, match.index)));
      const span = document.createElement('span');
      const token = match[0];
      span.className = token.startsWith('//') || token.startsWith('#') ? 'token-comment'
        : token.startsWith('"') || token.startsWith("'") ? 'token-string'
        : /^\d/.test(token) ? 'token-number' : 'token-keyword';
      span.textContent = token;
      fragment.append(span);
      position = match.index + token.length;
    }
    fragment.append(document.createTextNode(text.slice(position)));
    code.replaceChildren(fragment);
  });

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
    } catch { /* File URLs can require the older selection-based path. */ }
    const input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (!copied) throw new Error('Copy unavailable');
  }
  $$('.copy-code').forEach((button) => button.addEventListener('click', async () => {
    try {
      await copyText($('pre code', button.closest('.code-block')).textContent);
      button.textContent = 'Copied!';
      toast('Code copied to clipboard');
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    } catch { toast('Copy unavailable. Select the code and copy it manually.'); }
    button.focus();
  }));

  let completed = [];
  try {
    const value = JSON.parse(storage.get('axios-guide-progress') || '[]');
    if (Array.isArray(value)) completed = [...new Set(value.filter((x) => typeof x === 'string'))];
  } catch { /* Ignore damaged local progress. */ }
  const chapterIds = new Set($$('.sidebar [data-chapter]').map((a) => a.dataset.chapter));
  completed = completed.filter((slug) => chapterIds.has(slug));
  function renderProgress() {
    $('[data-progress-count]').textContent = completed.length + ' / ' + chapterIds.size;
    $('[data-progress-bar]').style.width = (completed.length / chapterIds.size * 100) + '%';
    $$('[data-chapter]').forEach((a) => a.classList.toggle('is-complete', completed.includes(a.dataset.chapter)));
    const button = $('[data-mark-complete]');
    if (button) {
      const done = completed.includes(button.dataset.markComplete);
      button.setAttribute('aria-pressed', String(done));
      button.textContent = done ? 'Completed ✓ · Undo' : 'Mark as complete ✓';
    }
  }
  renderProgress();
  $('[data-mark-complete]')?.addEventListener('click', () => {
    const slug = document.body.dataset.page;
    completed = completed.includes(slug) ? completed.filter((x) => x !== slug) : [...completed, slug];
    const saved = storage.set('axios-guide-progress', JSON.stringify(completed));
    renderProgress();
    toast(saved ? 'Learning progress updated' : 'Updated for this page. Browser storage is unavailable.');
  });

  const dialog = $('.search-dialog');
  const searchInput = $('#guide-search');
  const resultsRoot = $('.search-results');
  let opener;
  function openSearch() {
    if (dialog.open) return;
    opener = document.activeElement;
    closeMenu();
    dialog.showModal();
    searchInput.focus();
    searchInput.select();
    search();
  }
  function closeSearch() { dialog.close(); }
  $('.search-trigger').addEventListener('click', openSearch);
  $('.close-search').addEventListener('click', closeSearch);
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeSearch();
  } });
  document.addEventListener('keydown', (event) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable;
    if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') || (event.key === '/' && !typing)) {
      event.preventDefault();
      openSearch();
    }
    if (dialog.open && event.target === searchInput && event.key === 'ArrowDown') {
      event.preventDefault();
      $('.search-result', resultsRoot)?.focus();
    }
    if (dialog.open && event.target === searchInput && event.key === 'Enter') {
      const first = $('.search-result', resultsRoot);
      if (first) { event.preventDefault(); first.click(); }
    }
  });
  function search() {
    const query = searchInput.value.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    const data = window.AXIOS_GUIDE_SEARCH || [];
    let matches;
    if (!terms.length) {
      matches = data.filter((x) => /cookie flow|session belongs|choose direct|a json token|give requests/.test(x.title.toLowerCase())).slice(0, 6);
    } else {
      matches = data.map((item) => {
        const title = (item.chapter + ' ' + item.title).toLowerCase();
        const body = item.text.toLowerCase();
        if (!terms.every((term) => title.includes(term) || body.includes(term))) return null;
        const score = terms.reduce((sum, term) => sum + (title.includes(term) ? 8 : 1), 0);
        return { ...item, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 16);
    }
    resultsRoot.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'No results. Try a shorter phrase such as “cookie”, “JWT”, or “Next.js”.';
      resultsRoot.append(empty);
    }
    matches.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'search-result';
      link.href = item.url;
      const chapter = document.createElement('small');
      chapter.textContent = item.number + ' · ' + item.chapter;
      const title = document.createElement('strong');
      title.textContent = item.title;
      const snippet = document.createElement('p');
      let start = 0;
      if (terms.length) {
        const index = item.text.toLowerCase().indexOf(terms[0]);
        start = Math.max(0, index - 45);
      }
      snippet.textContent = (start ? '…' : '') + item.text.slice(start, start + 160) + (item.text.length > start + 160 ? '…' : '');
      link.append(chapter, title, snippet);
      link.addEventListener('click', closeSearch);
      resultsRoot.append(link);
    });
  }
  searchInput.addEventListener('input', search);

  let scheduled = false;
  function updateReading() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    $('.reading-progress').style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
    scheduled = false;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateReading); }
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
    updateReading();
  });
  updateReading();
  const tocLinks = $$('.page-toc nav a');
  const headings = tocLinks.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.filter((x) => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!entry) return;
      tocLinks.forEach((a) => a.classList.toggle('current', a.hash === '#' + entry.target.id));
    }, { rootMargin: '-90px 0px -65% 0px', threshold: 0 });
    headings.forEach((heading) => observer.observe(heading));
  }
})();
