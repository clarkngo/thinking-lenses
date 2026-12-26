import { createContentLoader } from 'vitepress'

export interface TopicPage {
  url: string
  title: string
  area: string
  lenses: string[]
  summary?: string
  cards: { q: string; a: string }[]
}

declare const data: TopicPage[]
export { data }

// Every topic page lists the lenses it uses in frontmatter (`lenses: [cause-effect, feedback-loops]`).
// Lens pages read this to show "Applied in", so the lens <-> topic links never need hand-editing.
export default createContentLoader('topics/**/*.md', {
  transform(raw): TopicPage[] {
    return raw
      .filter((p) => !p.url.endsWith('/'))
      .map((p) => ({
        url: p.url,
        title: p.frontmatter.title,
        area: p.url.split('/')[2] ?? '',
        lenses: p.frontmatter.lenses ?? [],
        summary: p.frontmatter.summary,
        cards: p.frontmatter.cards ?? []
      }))
      .sort((a, b) => a.title.localeCompare(b.title))
  }
})
