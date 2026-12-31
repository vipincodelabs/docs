'use strict';
const search = document.querySelector('#chapter-search');
if (search) {
  const cards = [...document.querySelectorAll('.chapter-card')];
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of cards) {
      card.hidden = !card.dataset.search.includes(query);
      if (!card.hidden) count++;
    }
    document.querySelector('#search-status').textContent = count ? `${count} chapter${count === 1 ? '' : 's'} found` : 'No matching chapters. Try another word.';
  });
}

const progressKey = 'motion-notebook-progress-v1';
let progress = {};
try { progress = JSON.parse(localStorage.getItem(progressKey) || '{}') || {}; } catch { /* Reading still works without storage. */ }
for (const card of document.querySelectorAll('.chapter-card')) {
  if (progress[card.dataset.lesson]) card.querySelector('.completion').textContent = '✓';
}
const done = document.querySelector('.mark-done');
if (done) {
  const update = () => {
    const complete = !!progress[done.dataset.lesson];
    done.setAttribute('aria-pressed', String(complete));
    done.textContent = complete ? 'Lesson complete ✓' : 'Mark lesson complete';
  };
  update();
  done.addEventListener('click', () => {
    progress[done.dataset.lesson] = !progress[done.dataset.lesson];
    update();
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); }
    catch { document.querySelector('.progress-status').textContent = 'Storage is unavailable. This mark will last only on this page.'; }
  });
}
for (const pre of document.querySelectorAll('pre')) {
  const label = pre.previousElementSibling;
  if (!label?.classList.contains('code-label')) continue;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-code';
  button.textContent = 'Copy';
  button.setAttribute('aria-label', 'Copy code example');
  label.append(button);
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code').textContent);
      button.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(pre.querySelector('code'));
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected — press Ctrl+C';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 2400);
  });
}

// Demo controls: loading the frame again replays its animation.
for (const demo of document.querySelectorAll('.demo')) {
  const frame = demo.querySelector('iframe');
  demo.querySelector('button').addEventListener('click', () => {
    const next = frame.cloneNode();
    demo.querySelector('iframe').replaceWith(next);
  });
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const box = document.querySelector('.motion-warning');
  if (box) box.hidden = false;
}
// On a phone, start with the chapter list closed.
if (matchMedia('(max-width: 680px)').matches) document.querySelector('.sidebar details')?.removeAttribute('open');
