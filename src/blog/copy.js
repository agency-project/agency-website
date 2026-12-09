// Copy buttons on blog code blocks.
for (const b of document.querySelectorAll('.copy')) {
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).innerText); b.textContent = 'Copied' }
    catch { b.textContent = 'Select and copy' }
    setTimeout(() => { b.textContent = 'Copy' }, 1600)
  })
}
