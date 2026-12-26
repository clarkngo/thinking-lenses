import { defineConfig, type DefaultTheme } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'

const DOCS = path.resolve(__dirname, '..')

// Read `title` and `order` from a page's frontmatter (falls back to the first `# ` heading).
function pageMeta(file: string) {
  const src = fs.readFileSync(file, 'utf8')
  const fm = src.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  const title =
    fm.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ??
    src.match(/^#\s+(.+)$/m)?.[1] ??
    path.basename(file, '.md')
  const order = Number(fm.match(/^order:\s*(\d+)/m)?.[1] ?? 999)
  return { title, order }
}

// Build a sidebar group from every .md file in a folder, so adding a page = adding one file.
function group(dir: string, text: string, collapsed = false): DefaultTheme.SidebarItem {
  const abs = path.join(DOCS, dir)
  const items = fs
    .readdirSync(abs)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => ({ ...pageMeta(path.join(abs, f)), link: `/${dir}/${f.replace(/\.md$/, '')}` }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    .map(({ title, link }) => ({ text: title, link }))
  const hasIndex = fs.existsSync(path.join(abs, 'index.md'))
  return { text, ...(hasIndex && { link: `/${dir}/` }), collapsed, items }
}

export default defineConfig({
  base: '/thinking-lenses/',
  title: 'Thinking Lenses',
  description:
    'Analytical and systems thinking applied to data structures & algorithms, AI concepts and system design.',
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    nav: [
      { text: 'Lenses', link: '/lenses/' },
      { text: 'DSA', link: '/topics/dsa/' },
      { text: 'AI', link: '/topics/ai/' },
      { text: 'System Design', link: '/topics/system-design/' },
      { text: 'Review', link: '/review' },
      { text: 'clarkngo.github.io', link: 'https://clarkngo.github.io/' }
    ],
    sidebar: {
      '/lenses/': [
        group('lenses/analytical', 'Analytical lenses'),
        group('lenses/systems', 'Systems lenses')
      ],
      '/topics/': [
        group('topics/dsa', 'Data Structures & Algorithms'),
        group('topics/ai', 'AI Concepts'),
        group('topics/system-design', 'System Design')
      ]
    },
    search: { provider: 'local' },
    outline: [2, 3],
    socialLinks: [{ icon: 'github', link: 'https://github.com/clarkngo/thinking-lenses' }],
    footer: { message: 'Notes by Clark Ngo, written with Claude.' }
  }
})
