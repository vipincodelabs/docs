(() => {
  const key = 'payload-fieldnotes-progress-v2';
  const total = document.querySelectorAll('[data-chapter]').length;
  const read = (k, fallback) => { try { const value = JSON.parse(localStorage.getItem(k)); return value ?? fallback; } catch { return fallback; } };
  const write = (k, value) => { try { localStorage.setItem(k, JSON.stringify(value)); return true; } catch { return false; } };
  // Chapters 1-14 kept their topics in the shop edition, so keep that progress. Later numbers changed meaning.
  const old = read('payload-fieldnotes-progress-v1', []);
  let completed = read(key, Array.isArray(old) ? old.filter(n => n <= 14) : []);
  if (!Array.isArray(completed)) completed = [];
  completed = [...new Set(completed.filter(n => Number.isInteger(n) && n >= 1 && n <= total))];
  document.querySelector('#theme')?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    write('payload-fieldnotes-theme', next);
  });
  const menu = document.querySelector('#menu');
  menu?.addEventListener('click', () => { const open = document.querySelector('#sidebar').classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : ''; });
  const current = Number(document.body.dataset.chapterId);
  const button = document.querySelector('#complete');
  function update() {
    document.querySelector('#progress').value = completed.length;
    document.querySelector('#progress-label').textContent = `${completed.length} of ${total} chapters complete`;
    document.querySelectorAll('[data-chapter]').forEach(el => el.classList.toggle('done', completed.includes(Number(el.dataset.chapter))));
    document.querySelectorAll('[data-card]').forEach(el => el.classList.toggle('done', completed.includes(Number(el.dataset.card))));
    document.querySelectorAll('.nav-group').forEach(el => { el.querySelector('small').textContent = `${el.querySelectorAll('.done').length}/${el.querySelectorAll('.nav-chapter').length}`; });
    if (button) { const done = completed.includes(current); button.textContent = done ? '✓ Completed (click to undo)' : 'Mark chapter complete'; button.setAttribute('aria-pressed', String(done)); }
    const next = document.querySelector('.nav-chapter:not(.done)');
    const resume = document.querySelector('#continue');
    if (resume && next && completed.length) { resume.href = next.getAttribute('href'); resume.textContent = `Continue chapter ${next.dataset.chapter}`; }
    if (resume && completed.length === total) { resume.href = '#main'; resume.textContent = `All ${total} chapters complete ✓`; }
  }
  button?.addEventListener('click', () => { completed = completed.includes(current) ? completed.filter(n => n !== current) : [...completed, current]; const saved = write(key, completed); update(); document.querySelector('#save-status').textContent = saved ? 'Progress saved in this browser.' : 'Updated for this page. Browser storage is unavailable.'; });
  document.querySelector('#search')?.addEventListener('input', event => {
    const words = event.target.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    document.querySelectorAll('.nav-chapter').forEach(el => { const visible = words.every(word => (el.dataset.search || el.textContent).toLowerCase().includes(word)); el.hidden = !visible; if (visible) count++; });
    document.querySelectorAll('.nav-group').forEach(el => { el.hidden = !el.querySelector('.nav-chapter:not([hidden])'); el.open = words.length ? true : el.dataset.open === 'true'; });
    document.querySelector('#no-results').hidden = count > 0;
  });
  document.addEventListener('keydown', event => { if (event.key === '/' && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { const box = document.querySelector('#search'); if (box.offsetParent) { event.preventDefault(); box.focus(); } } });
  document.querySelectorAll('.more').forEach(el => el.addEventListener('click', () => { const wrap = el.closest('.code-wrap'); const open = wrap.classList.toggle('open'); el.setAttribute('aria-expanded', String(open)); el.textContent = open ? 'Show less' : el.dataset.label; if (!open) wrap.scrollIntoView({ block: 'nearest' }); }));
  document.querySelectorAll('.copy').forEach(el => el.addEventListener('click', async () => { const text = el.closest('.code-wrap').querySelector('code').textContent; try { await navigator.clipboard.writeText(text); el.textContent = 'Copied'; setTimeout(() => { el.textContent = 'Copy'; }, 1800); } catch { const range = document.createRange(); range.selectNodeContents(el.closest('.code-wrap').querySelector('code')); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); el.textContent = 'Selected — copy manually'; } }));
  // Highlight the section being read in "On this page".
  const links = [...document.querySelectorAll('.toc a')];
  const heads = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const spy = () => { let at = 0; heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < 140) at = i; }); if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) at = links.length - 1; links.forEach((a, i) => a.classList.toggle('here', i === at)); };
  if (links.length) { addEventListener('scroll', spy, { passive: true }); spy(); }
  update();
  const active = document.querySelector('.nav-chapter.active');
  const first = active || document.querySelector('.nav-chapter:not(.done)');
  const group = first?.closest('.nav-group');
  if (group) { group.open = true; group.dataset.open = 'true'; }
  if (active) { const side = document.querySelector('#sidebar'); side.scrollTop = active.offsetTop - side.clientHeight / 2; }
})();
