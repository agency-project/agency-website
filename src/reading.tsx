import { createRoot } from 'react-dom/client'
import { SiteHeader } from './SiteHeader'
import './style.css'
import './blog-base.css'
import './reading.css'

const header = document.getElementById('site-header')!
const section = header.dataset.section
createRoot(header).render(<SiteHeader current={section === 'article' ? 'article' : 'blogs'} />)

for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-copy]')) {
  const code = document.getElementById(button.dataset.copy!)
  if (!code) continue

  let reset: number | undefined
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.innerText)
      button.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      button.textContent = 'Select and copy'
    }

    window.clearTimeout(reset)
    reset = window.setTimeout(() => { button.textContent = 'Copy' }, 1600)
  })
}
