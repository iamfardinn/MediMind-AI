import { createElement } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import { text } from 'node:stream/consumers'
import App from './App'
import { preload } from './routes'

export { PUBLIC_PATHS, SITE_URL, headHtml } from './seo/meta'

export async function render(path: string) {
  await preload(path)
  const { prelude } = await prerenderToNodeStream(
    createElement(StaticRouter, { location: path }, createElement(App)),
    { progressiveChunkSize: Infinity },
  )
  return text(prelude)
}
