'use strict';

// Progressive enhancements only: links and lesson content work without JavaScript.
const search = document.querySelector('[data-search]');
if (search) {
  document.querySelector('[data-search-label]').hidden = false;
  const cards = [...document.querySelectorAll('[data-lesson-card]')];
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    cards.forEach(card => {
      const match = card.textContent.toLowerCase().includes(query);
      card.hidden = !match;
      if (match) count++;
    });
    document.querySelectorAll('[data-phase]').forEach(phase => {
      phase.hidden = ![...phase.querySelectorAll('[data-lesson-card]')].some(card => !card.hidden);
    });
    document.querySelector('[data-count]').textContent = `${count} ${count === 1 ? 'lesson' : 'lessons'}`;
    document.querySelector('[data-search-count]').textContent = query ? `${count} ${count === 1 ? 'lesson matches' : 'lessons match'} your search.` : '';
    document.querySelector('[data-no-results]').hidden = count !== 0;
  });
}

if (navigator.clipboard && window.isSecureContext) {
  document.querySelectorAll('.command .copy').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const status = document.querySelector('[data-copy-status]');
      try {
        await navigator.clipboard.writeText(button.closest('.command').querySelector('pre code').textContent);
        button.textContent = 'Copied';
        status.textContent = 'Command copied. Paste it in the terminal shown above the command.';
      } catch {
        button.textContent = 'Select text to copy';
        status.textContent = 'Copy is unavailable. Select the command text and copy it manually.';
      }
      setTimeout(() => { button.textContent = 'Copy command'; }, 2400);
    });
  });
}
