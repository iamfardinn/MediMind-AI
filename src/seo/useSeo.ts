import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_URL, metaFor } from './meta'

function upsert(selector: string, tag: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement(tag)
    document.head.appendChild(el)
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
}

/** Keeps the head in step with in-app navigation, and starts each page at the top. */
export function useSeo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const m = metaFor(pathname)
    const url = SITE_URL + (pathname.replace(/\/+$/, '') || '/')
    document.title = m.title
    upsert('meta[name="description"]', 'meta', { name: 'description', content: m.description })
    upsert('meta[name="robots"]', 'meta', { name: 'robots', content: m.noindex ? 'noindex' : 'index, follow, max-image-preview:large' })
    upsert('link[rel="canonical"]', 'link', { rel: 'canonical', href: url })
    upsert('meta[property="og:title"]', 'meta', { property: 'og:title', content: m.title })
    upsert('meta[property="og:description"]', 'meta', { property: 'og:description', content: m.description })
    upsert('meta[property="og:url"]', 'meta', { property: 'og:url', content: url })
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach(s => s.remove())
    for (const j of m.jsonLd ?? []) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.textContent = JSON.stringify(j)
      document.head.appendChild(s)
    }
    window.scrollTo(0, 0)
  }, [pathname])
}
