const search = document.querySelector('#search');
const sections = [...document.querySelectorAll('[data-section]')];
search?.addEventListener('input', () => {
  const value = search.value.trim().toLowerCase();
  let matches = 0;
  for (const section of sections) {
    const match = !value || section.textContent.toLowerCase().includes(value);
    section.hidden = !match;
    if (match) matches++;
  }
  document.querySelector('#search-status').textContent = value ? `${matches} matching sections` : '';
  document.querySelector('#no-results').hidden = matches !== 0;
});
// A section may be hidden by search when reached from a concept or Next link.
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
  if (search.value) { search.value = ''; search.dispatchEvent(new Event('input')); }
}));
document.querySelectorAll('.copy').forEach(button => button.addEventListener('click', async () => {
  const value = button.closest('figure').querySelector('code').textContent;
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(value);
    button.textContent = 'Copied';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(button.closest('figure').querySelector('code'));
    selection.removeAllRanges(); selection.addRange(range);
    button.textContent = 'Selected';
  }
  setTimeout(() => { button.textContent = 'Copy'; }, 1800);
}));
document.querySelector('#print')?.addEventListener('click', () => {
  search.value = ''; search.dispatchEvent(new Event('input'));
  document.querySelectorAll('details').forEach(detail => { detail.open = true; });
  window.print();
});
