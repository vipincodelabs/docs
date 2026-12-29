(() => {
  const key = 'actions-lab-progress-v1';
  const total = 12;
  let completed = [];
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) completed = [...new Set(saved.filter(id => Number.isInteger(id) && id >= 1 && id <= total))];
  } catch { storageAvailable = false; }

  function renderProgress() {
    document.querySelectorAll('[data-progress-label]').forEach(el => { el.textContent = `${completed.length} of ${total} completed`; });
    document.querySelectorAll('[data-progress-fill]').forEach(el => { el.style.width = `${completed.length / total * 100}%`; });
    document.querySelectorAll('[data-progress-track]').forEach(el => { el.setAttribute('aria-valuenow', String(completed.length)); });
    document.querySelectorAll('[data-lesson-card]').forEach(el => {
      const done = completed.includes(Number(el.dataset.lessonCard));
      el.classList.toggle('is-complete', done);
      const state = el.querySelector('[data-completed-state]');
      if (state) state.textContent = done ? ' · Completed' : '';
    });
    document.querySelectorAll('[data-complete-lesson]').forEach(button => {
      const done = completed.includes(Number(button.dataset.completeLesson));
      button.setAttribute('aria-pressed', String(done));
      button.textContent = done ? '✓ Lesson completed · Undo' : 'Mark lesson complete ✓';
    });
    const resume = document.querySelector('[data-resume]');
    if (resume && completed.length) {
      const next = Array.from(document.querySelectorAll('[data-lesson-card]')).find(el => !completed.includes(Number(el.dataset.lessonCard)));
      resume.href = next ? next.getAttribute('href') : '#curriculum';
      resume.textContent = next ? 'Continue learning →' : 'Review the lessons →';
    }
    if (!storageAvailable) document.querySelectorAll('[data-storage-note]').forEach(el => { el.textContent = 'Progress works for this page visit. Browser storage is unavailable.'; });
  }
  document.querySelectorAll('[data-complete-lesson]').forEach(button => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.completeLesson);
      completed = completed.includes(id) ? completed.filter(item => item !== id) : [...completed, id];
      try { localStorage.setItem(key, JSON.stringify(completed)); } catch { storageAvailable = false; }
      renderProgress();
    });
  });
  renderProgress();

  const search = document.querySelector('[data-search]');
  if (search) search.addEventListener('input', () => {
    const query = search.value.toLowerCase().trim();
    let count = 0;
    document.querySelectorAll('[data-lesson-card]').forEach(card => {
      card.hidden = !card.textContent.toLowerCase().includes(query);
      if (!card.hidden) count++;
    });
    document.querySelectorAll('[data-phase]').forEach(phase => { phase.hidden = !phase.querySelector('[data-lesson-card]:not([hidden])'); });
    document.querySelector('[data-no-results]').hidden = count > 0;
    document.querySelector('[data-result-count]').textContent = query ? `${count} lessons found` : '12 practical lessons';
  });
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const code = button.closest('.code-block').querySelector('code');
      try {
        if (!navigator.clipboard) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied!';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Selected';
        button.title = 'Press Ctrl+C or Command+C to copy the selected code.';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 2500);
    });
  });
})();
