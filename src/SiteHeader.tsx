import agencyLogo from './agency-logo.png'
import docsIcon from './logos/docs-book.svg'
import githubIcon from './logos/github-mark.svg'
import { docs, repository } from './research'

type Section = 'home' | 'research' | 'blogs' | 'article' | 'docs'

export function SiteHeader({ current }: { current: Section }) {
  const blogsCurrent = current === 'article' ? 'location' : current === 'blogs' ? 'page' : undefined
  return (
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="Agency home">
        <span className="wordmark-logo"><img src={agencyLogo} alt="" width="1442" height="1091" /></span>
        <span>Agency</span>
      </a>
      <nav className="brand-nav" aria-label="Main navigation">
        <a href="/" aria-current={current === 'home' ? 'page' : undefined}>Home</a>
        <a href="/?view=research" aria-current={current === 'research' ? 'page' : undefined}>Research</a>
        <a href="/blog/" aria-current={blogsCurrent}>Blogs</a>
        <a href={docs} aria-current={current === 'docs' ? 'page' : undefined}>
          <img className="docs-icon" src={docsIcon} alt="" width="19" height="19" />Docs
        </a>
        <a href={repository} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub (opens in a new tab)"><img src={githubIcon} alt="" width="24" height="24" /></a>
      </nav>
    </header>
  )
}
