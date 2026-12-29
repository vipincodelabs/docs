(() => {
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const toast = message => { const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('visible'); setTimeout(() => el.classList.remove('visible'), 2000); };
  const portable = new URLSearchParams(location.search);
  const portableTheme = portable.get('theme');
  const savedTheme = ['light', 'dark'].includes(portableTheme) ? portableTheme : read('rhf-theme', 'system');
  document.documentElement.dataset.theme = savedTheme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : savedTheme;
  document.querySelector('#theme-toggle').addEventListener('click', () => { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = next; write('rhf-theme', next); sync(); });
  const menu = document.querySelector('#menu-toggle');
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); document.querySelector('#sidebar').classList.toggle('is-open', open); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { menu.setAttribute('aria-expanded', 'false'); document.querySelector('#sidebar').classList.remove('is-open'); } });
  const search = document.querySelector('#chapter-search');
  search.addEventListener('input', () => {
    const query = search.value.toLowerCase().trim(); let count = 0;
    document.querySelectorAll('.nav-group').forEach(group => { let visible = 0; group.querySelectorAll('a').forEach(link => { const match = link.textContent.toLowerCase().includes(query); link.hidden = !match; if (match) { visible++; count++; } }); group.hidden = visible === 0; });
    document.querySelector('#search-status').textContent = query ? `${count} matching chapter${count === 1 ? '' : 's'}` : '';
  });
  document.querySelectorAll('.copy-code').forEach(button => button.addEventListener('click', async () => {
    const code = button.closest('.code-block').querySelector('code').textContent;
    try { await navigator.clipboard.writeText(code); toast('Code copied'); } catch {
      const selection = getSelection(); const range = document.createRange(); range.selectNodeContents(button.closest('.code-block').querySelector('code')); selection.removeAllRanges(); selection.addRange(range); toast('Code selected. Press Ctrl+C or Cmd+C.');
    }
  }));
  let learned = portable.has('learned') ? portable.get('learned').split(',').filter(s => /^\d{2}-[a-z-]+$/.test(s)) : read('rhf-learned', []);
  if (!Array.isArray(learned)) learned = [];
  learned = [...new Set(learned)];
  write('rhf-learned', learned);
  const slug = document.body.dataset.chapter;
  const complete = document.querySelector('.mark-complete');
  const sync = () => {
    if (complete) { const done = learned.includes(slug); complete.setAttribute('aria-pressed', String(done)); complete.textContent = done ? 'Learned ✓' : 'Mark as learned'; }
    document.querySelectorAll('[data-card]').forEach(card => { card.querySelector('.learned-badge').hidden = !learned.includes(card.dataset.card); });
    const progress = document.querySelector('#learning-progress'); if (progress) progress.textContent = `${document.querySelectorAll('[data-card]').length ? [...document.querySelectorAll('[data-card]')].filter(c => learned.includes(c.dataset.card)).length : 0} / 23 learned`;
    // Carry preferences between file:// pages whose storage may be isolated.
    document.querySelectorAll('a[href]').forEach(link => {
      const target = new URL(link.getAttribute('href'), location.href);
      if (target.protocol === location.protocol && target.origin === location.origin && target.pathname.endsWith('.html')) {
        target.searchParams.set('learned', learned.join(','));
        target.searchParams.set('theme', document.documentElement.dataset.theme);
        link.href = target.href;
      }
    });
  };
  complete?.addEventListener('click', () => { learned = learned.includes(slug) ? learned.filter(s => s !== slug) : [...learned, slug]; write('rhf-learned', learned); sync(); }); sync();
})();
