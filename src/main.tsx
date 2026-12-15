import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import { Home } from './home/Home'
import { ResearchFooter, ResearchSections } from './ResearchSections'
import { SiteHeader } from './SiteHeader'

const isResearch = new URLSearchParams(window.location.search).get('view') === 'research'

if (isResearch) document.title = 'Agency | Research'
else document.body.classList.add('is-home')

function App() {
  useEffect(() => {
    const anchor = window.location.hash.slice(1)
    if (anchor) document.getElementById(anchor)?.scrollIntoView()
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader current={isResearch ? 'research' : 'home'} />
      <main id="main">
        {isResearch ? <ResearchSections /> : <Home />}
      </main>
      {isResearch && <ResearchFooter />}
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
