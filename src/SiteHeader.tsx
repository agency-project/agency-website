import agencyLogo from './agency-logo.png'
import docsIcon from './logos/docs-book.svg'
import githubIcon from './logos/github-mark.svg'
import { docs, repository } from './links'

type Section = 'blogs' | 'article'

export function SiteHeader({ current }: { current: Section }) {
  return (
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="Agency home">
        <span className="wordmark-logo"><img src={agencyLogo} alt="" width="1442" height="1091" /></span>
        <span>Agency</span>
      </a>
      <nav className="brand-nav" aria-label="Main navigation">
        <a href="/">Home</a>
        <a href="/blog/" aria-current={current === 'article' ? 'location' : 'page'}>Blogs</a>
        <a href={docs}>
          <img className="docs-icon" src={docsIcon} alt="" width="19" height="19" />Docs
        </a>
        <a href={repository} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub (opens in a new tab)"><img src={githubIcon} alt="" width="24" height="24" /></a>
      </nav>
    </header>
  )
}
