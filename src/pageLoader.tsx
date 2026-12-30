import { lazy, useState, type ComponentType } from 'react'

/** A code-split page that renders at once when its chunk is already here, so the first paint never blinks. */
export function page(load: () => Promise<{ default: ComponentType }>) {
  let ready: ComponentType | undefined
  const fetchPage = async () => {
    const m = await load()
    ready = m.default
    return m
  }
  const Lazy = lazy(fetchPage)
  function Page() {
    const [View] = useState<ComponentType>(() => ready ?? Lazy)
    return <View />
  }
  return { Page, preload: fetchPage }
}
