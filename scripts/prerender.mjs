// Runs after `vite build`: writes real HTML for every public page, plus sitemap.xml and robots.txt,
// so search engines and link previews see the content without running any JavaScript.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, loadEnv } from 'vite'

// Firebase refuses to start without a key; nothing is sent anywhere while prerendering
const env = loadEnv('production', process.cwd(), 'VITE_')
process.env.VITE_FIREBASE_API_KEY ||= env.VITE_FIREBASE_API_KEY || 'prerender'
process.env.VITE_FIREBASE_PROJECT_ID ||= env.VITE_FIREBASE_PROJECT_ID || 'prerender'

const out = path.resolve('dist')
const ssr = path.resolve('node_modules/.prerender')
await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.ts', outDir: ssr, emptyOutDir: true, copyPublicDir: false } })

const { render, headHtml, PUBLIC_PATHS, SITE_URL } = await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href)

const shell = await readFile(path.join(out, 'index.html'), 'utf8')
if (!shell.includes('<!--head-->') || !shell.includes('<!--app-->')) throw new Error('index.html is missing its <!--head--> or <!--app--> marker')

// Private pages and unknown URLs get the empty shell, never a copy of the home page
await writeFile(path.join(out, 'app.html'), shell.replace('<!--head-->', '<title>MediMind AI</title>\n    <meta name="robots" content="noindex" />'))

for (const p of PUBLIC_PATHS) {
  const html = await render(p)
  if (!html.includes('<h1')) throw new Error(`${p} prerendered without an <h1>`)
  const file = p === '/' ? 'index.html' : `${p.slice(1)}.html`
  await mkdir(path.dirname(path.join(out, file)), { recursive: true })
  await writeFile(path.join(out, file), shell.replace('<!--head-->', () => headHtml(p)).replace('<!--app-->', () => html))
}

await writeFile(path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_PATHS.map(p => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
await rm(ssr, { recursive: true, force: true })
console.log(`Prerendered ${PUBLIC_PATHS.length} pages for ${SITE_URL}`)
process.exit(0) // Firebase keeps a timer alive
