(() => {
  const key = 'payload-fieldnotes-progress-v1';
  const read = (k, fallback) => { try { const value = JSON.parse(localStorage.getItem(k)); return value ?? fallback; } catch { return fallback; } };
  const write = (k, value) => { try { localStorage.setItem(k, JSON.stringify(value)); return true; } catch { return false; } };
  let completed = read(key, []);
  if (!Array.isArray(completed)) completed = [];
  completed = [...new Set(completed.filter(n => Number.isInteger(n) && n >= 1 && n <= 36))];
  const theme = read('payload-fieldnotes-theme', null);
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
  document.querySelector('#theme')?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    write('payload-fieldnotes-theme', next);
  });
  const menu = document.querySelector('#menu');
  menu?.addEventListener('click', () => { const open = document.querySelector('#sidebar').classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  const current = Number(document.body.dataset.chapterId);
  const button = document.querySelector('#complete');
  function update() {
    document.querySelector('#progress').value = completed.length;
    document.querySelector('#progress-label').textContent = `${completed.length} of 36 chapters complete`;
    document.querySelectorAll('[data-chapter]').forEach(el => el.classList.toggle('done', completed.includes(Number(el.dataset.chapter))));
    document.querySelectorAll('[data-card]').forEach(el => el.classList.toggle('done', completed.includes(Number(el.dataset.card))));
    if (button) { const done = completed.includes(current); button.textContent = done ? 'Completed — mark as unread' : 'Mark chapter complete'; button.setAttribute('aria-pressed', String(done)); }
    const next = document.querySelector('.nav-chapter:not(.done)');
    const resume = document.querySelector('#continue');
    if (resume && next && completed.length) { resume.href = next.getAttribute('href'); resume.textContent = `Continue chapter ${next.dataset.chapter.padStart(2, '0')} →`; }
    if (resume && completed.length === 36) { resume.href = '#main'; resume.textContent = 'All 36 chapters complete ✓'; }
  }
  button?.addEventListener('click', () => { completed = completed.includes(current) ? completed.filter(n => n !== current) : [...completed, current]; const saved = write(key, completed); update(); document.querySelector('#save-status').textContent = saved ? 'Progress saved in this browser.' : 'Updated for this page. Browser storage is unavailable.'; });
  document.querySelector('#search')?.addEventListener('input', event => {
    const words = event.target.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    document.querySelectorAll('.nav-chapter').forEach(el => { const visible = words.every(word => (el.dataset.search || el.textContent).toLowerCase().includes(word)); el.hidden = !visible; if (visible) count++; });
    document.querySelectorAll('.nav-phase').forEach(el => { let next = el.nextElementSibling, any = false; while (next && !next.classList.contains('nav-phase')) { if (!next.hidden) any = true; next = next.nextElementSibling; } el.hidden = !any; });
    document.querySelector('#no-results').hidden = count > 0;
  });
  document.querySelectorAll('.copy').forEach(el => el.addEventListener('click', async () => { const text = el.closest('.code-wrap').querySelector('code').textContent; try { await navigator.clipboard.writeText(text); el.textContent = 'Copied'; } catch { const range = document.createRange(); range.selectNodeContents(el.closest('.code-wrap').querySelector('code')); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); el.textContent = 'Selected — copy manually'; } }));
  update();
})();
