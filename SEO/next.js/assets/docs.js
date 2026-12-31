// Chapter menu on small screens
const menu = document.querySelector('.menu')
const chapters = document.querySelector('.chapters')
menu.addEventListener('click', () => {
  const open = chapters.classList.toggle('open')
  menu.setAttribute('aria-expanded', String(open))
})

// Copy buttons on code examples
document.querySelectorAll('.copy').forEach((button) => {
  button.addEventListener('click', async () => {
    const text = button.closest('.code').querySelector('pre').innerText
    try {
      await navigator.clipboard.writeText(text)
      button.textContent = 'Copied'
    } catch {
      button.textContent = 'Select the text to copy'
    }
    setTimeout(() => (button.textContent = 'Copy'), 1500)
  })
})

// Checklist: remember ticks in this browser
document.querySelectorAll('.checks input').forEach((box) => {
  const key = `seo-docs:${box.dataset.key}`
  try {
    box.checked = localStorage.getItem(key) === '1'
    box.addEventListener('change', () => localStorage.setItem(key, box.checked ? '1' : '0'))
  } catch {
    // Storage is blocked. The checklist still works, but ticks are not saved.
  }
})
