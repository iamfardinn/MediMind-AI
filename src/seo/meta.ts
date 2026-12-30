import { FAQ } from '../data/faq'
import { SPECIALTY_INFO, bySlug, doctorsIn, lowestFee } from '../data/specialties'

export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || 'https://medimindai1.netlify.app').replace(/\/$/, '')

export interface PageMeta {
  title: string
  description: string
  /** Private or transactional pages stay out of search results */
  noindex?: boolean
  jsonLd?: object[]
}

const crumbs = (...items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path })),
})

const PAGES: Record<string, PageMeta> = {
  '/': {
    title: 'MediMind AI: See a Doctor Online by Video or In Person',
    description: 'Book heart, skin, brain, eye and child specialists by video or in person. Check symptoms and ask the AI health assistant free, any time of day.',
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'Organization', name: 'MediMind AI', url: SITE_URL + '/', logo: SITE_URL + '/favicon.svg' },
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'MediMind AI', url: SITE_URL + '/' },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  },
  '/doctors': {
    title: 'Find a Doctor Online: 10 Specialties | MediMind AI',
    description: 'Compare doctors by specialty, fee and experience, then book a video or in-person consultation. See every fee before you book.',
    jsonLd: [crumbs(['Home', '/'], ['Doctors', '/doctors'])],
  },
  '/chat': {
    title: 'Free AI Health Chat: Ask About Any Symptom | MediMind AI',
    description: 'Ask health questions in plain language and get clear answers, day or night. 20 free messages a day, and it tells you when to see a doctor.',
    jsonLd: [crumbs(['Home', '/'], ['AI health chat', '/chat'])],
  },
  '/symptoms': {
    title: 'Symptom Checker: Know How Urgent It Is | MediMind AI',
    description: 'Describe what you feel and find out whether it is routine, needs a doctor soon, or is an emergency, with clear next steps.',
    jsonLd: [crumbs(['Home', '/'], ['Symptom checker', '/symptoms'])],
  },
  '/pricing': {
    title: 'Pricing: Free, Standard and Premium Plans | MediMind AI',
    description: 'Start free with 20 AI messages a day. Standard is $9 a month with the symptom checker, Premium is $19 a month with detailed health reports.',
    jsonLd: [crumbs(['Home', '/'], ['Pricing', '/pricing'])],
  },
}

const PRIVATE: Record<string, string> = {
  '/login': 'Sign in',
  '/my-dashboard': 'My dashboard',
  '/checkout': 'Checkout',
  '/payment/success': 'Payment complete',
  '/payment/fail': 'Payment failed',
  '/payment/cancel': 'Payment cancelled',
}

export function metaFor(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (PAGES[path]) return PAGES[path]
  const s = path.startsWith('/doctors/') ? bySlug(path.slice(9)) : undefined
  if (s) {
    const n = doctorsIn(s.name).length
    const video = doctorsIn(s.name).some(d => d.online)
    return {
      title: `${s.plural}: Book ${video ? 'Online or ' : ''}In Person | MediMind AI`,
      description: `See ${n === 1 ? 'a doctor' : `${n} doctors`} for ${s.treats}. ${video ? 'Video or in-person visits' : 'In-person visits'} from $${lowestFee(s.name)}, with the fee shown before you book.`,
      jsonLd: [crumbs(['Home', '/'], ['Doctors', '/doctors'], [s.plural, path])],
    }
  }
  return { title: `${PRIVATE[path] ?? 'Page not found'} | MediMind AI`, description: 'MediMind AI, online doctors and AI health chat.', noindex: true }
}

/** Every page search engines should index; drives prerendering and the sitemap */
export const PUBLIC_PATHS = [...Object.keys(PAGES), ...SPECIALTY_INFO.map(s => `/doctors/${s.slug}`)]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Head tags for the prerendered file */
export function headHtml(path: string) {
  const m = metaFor(path)
  const url = SITE_URL + path
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="MediMind AI" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE_URL}/og.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="MediMind AI: see a doctor, skip the waiting room" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(m.jsonLd ?? []).map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ]
  return tags.join('\n    ')
}
