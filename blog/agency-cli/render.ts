import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { marked, Renderer, type Tokens } from 'marked'
import type { Plugin } from 'vite'
import { parse } from 'yaml'
import { icons } from './icons.ts'

const source = resolve('blog/agency-cli/index.md')
const diagram = resolve('blog/agency-cli/pointers.html')
const articlePage = resolve('blog/agency-cli/index.html')
const listingPage = resolve('blog/index.html')

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

const figureSizes: Record<string, string> = {
  '/blog/figures/fig8.png': 'width="1800" height="824"',
  '/blog/figures/fig10.png': 'width="1801" height="822"',
  '/blog/figures/fig9.png': 'width="1800" height="680"',
}

class ArticleRenderer extends Renderer {
  private codeCount = 0
  private figureCount = 0

  override heading({ text, tokens, depth }: Tokens.Heading) {
    // Keep published fragment links stable when a section gets a new headline.
    const anchor = /\s*<!-- #([\w-]+) -->$/
    const id = text.match(anchor)?.[1] ?? text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const label = this.parser.parseInline(tokens).replace(anchor, '')
    return `<h${depth} id="${id}">${label}</h${depth}>\n`
  }

  override html(token: Tokens.HTML | Tokens.Tag) {
    if (token.block && token.text.trim() === '<!-- pointers -->') return readFileSync(diagram, 'utf8')
    return super.html(token)
  }

  override link(token: Tokens.Link) {
    const link = super.link(token)
    return /^https?:\/\//i.test(token.href)
      ? link.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ')
      : link
  }

  override code(token: Tokens.Code) {
    const id = `code${++this.codeCount}`
    const block = super.code(token).replace('<code', `<code id="${id}"`)
    return `<div class="cpwrap"><button type="button" class="copy" data-copy="${id}">Copy</button>${block}</div>\n`
  }

  override paragraph(token: Tokens.Paragraph) {
    const [image] = token.tokens
    if (token.tokens.length !== 1 || image.type !== 'image' || !image.title) return super.paragraph(token)

    const n = ++this.figureCount
    const src = escapeHtml(image.href)
    return `<figure class="wide">
      <div class="pcard"><span class="tag">Fig. ${n}</span>
        <a target="_blank" rel="noopener noreferrer" aria-label="Open Figure ${n} at full size" class="pzoom" href="${src}">
          <img alt="${escapeHtml(image.text)}" class="pfig" src="${src}" ${figureSizes[src] ?? ''} loading="lazy" />
        </a>
      </div>
      <figcaption><b>Fig. ${n}.</b> ${escapeHtml(image.title)}</figcaption>
    </figure>\n`
  }

  override table(token: Tokens.Table) {
    if (token.header.map(cell => cell.text).join('|') !== 'Problem|Why|The fix') return super.table(token)

    const cards = token.rows.map((row, index) => {
      const [problem, why, fix] = row.map(cell => this.parser.parseInline(cell.tokens))
      return `<div class="pf-card">
        <span class="pf-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[index] ?? ''}</svg></span>
        <div>
          <p class="pf-prob">${problem}</p>
          <p class="pf-why">${why}</p>
          <p class="pf-fix"><span class="pf-lbl">The fix</span>${fix}</p>
        </div>
      </div>`
    })
    return `<div class="pf">${cards.join('\n')}</div>\n`
  }
}

function readPost() {
  const markdown = readFileSync(source, 'utf8').replaceAll('\r\n', '\n')
  const header = /^---\n([\s\S]*?)\n---\n/.exec(markdown)
  if (!header) throw new Error(`Missing YAML front matter in ${source}`)
  const fields = parse(header[1])
  function field(name: string): string {
    const value = fields?.[name]
    if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing or invalid ${name} in ${source}`)
    return escapeHtml(value)
  }

  const date = field('date')
  const published = new Date(date)
  if (isNaN(published.getTime()) || published.toISOString().slice(0, 10) !== date) {
    throw new Error(`Expected a YYYY-MM-DD date in ${source}`)
  }
  const label = published.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
  return {
    title: field('title'),
    description: field('description'),
    listingTitle: field('listingTitle'),
    summary: field('summary'),
    meta: `${field('category')} · <time datetime="${date}">${label}</time>`,
    article: marked.parse(markdown.slice(header[0].length), { renderer: new ArticleRenderer(), async: false }),
  }
}

export const agencyPost: Plugin = {
  name: 'agency-markdown-post',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { filename }) {
      if (filename !== listingPage && filename !== articlePage) return html
      const post = readPost()
      return html.replace(/{{(\w+)}}/g, (_, key: keyof typeof post) => post[key])
    },
  },
  handleHotUpdate({ file, server }) {
    if (file !== source && file !== diagram) return
    server.ws.send({ type: 'full-reload' })
    return []
  },
}
