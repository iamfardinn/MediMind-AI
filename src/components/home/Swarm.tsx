import { useEffect, useRef } from 'react'
import { SHAPES, type ShapeId } from './shapes'

/** The swarm draws an organ, or spells something: "text:$9" */
export type SwarmShape = ShapeId | `text:${string}`

/** Halftone cells across the artwork */
const CELLS = 74
const STRAYS = 170

type Dot = { x: number; y: number; r: number }
type Particle = Dot & { vx: number; vy: number; tx: number; ty: number; tr: number; wait: number; seed: number; stray: boolean }

const cache = new Map<SwarmShape, Promise<Dot[]>>()

const N = 400

/** Lettering in the display face. Prices sit flush left so they line up with the text below; the rest is centred. */
async function letter(ctx: CanvasRenderingContext2D, text: string) {
  await document.fonts.load("200px 'Anton'", text)
  ctx.font = "200px 'Anton', Impact, sans-serif"
  const wide = ctx.measureText(text).width
  ctx.font = `${Math.min(300, (200 * N * 0.98) / wide)}px 'Anton', Impact, sans-serif`
  ctx.fillStyle = '#fff'
  const m = ctx.measureText(text)
  ctx.fillText(text, text.startsWith('$') ? 4 : (N - m.width) / 2, (N + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
}

const picture = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image()
  img.onload = () => resolve(img)
  img.onerror = reject
  img.src = src
})

/** Screens the artwork like a printer would: a 45° grid, dot size following brightness. Units are 0..1. */
function screen(id: SwarmShape) {
  let job = cache.get(id)
  if (!job) {
    job = (async () => {
      const c = document.createElement('canvas')
      c.width = c.height = N
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      if (id.startsWith('text:')) await letter(ctx, id.slice(5))
      else ctx.drawImage(await picture(SHAPES[id as ShapeId]), 0, 0, N, N)
      const px = ctx.getImageData(0, 0, N, N).data
      const dots: Dot[] = []
      const step = N / CELLS
      const half = step / 2
      for (let row = 0; row * half < N; row++) {
        for (let x = row % 2 ? half : 0; x < N; x += step) {
          const y = row * half
          const i = ((y | 0) * N + (x | 0)) * 4
          const light = (px[i] / 255) * (px[i + 3] / 255)
          if (light > 0.12) dots.push({ x: x / N, y: y / N, r: (light ** 0.75 * step * 0.46) / N })
        }
      }
      return dots
    })()
    cache.set(id, job)
  }
  return job
}

/** Two quick beats, then rest */
function beat(t: number) {
  const p = t % 1.15
  return Math.exp(-(((p - 0.12) / 0.06) ** 2)) + 0.6 * Math.exp(-(((p - 0.34) / 0.07) ** 2))
}

interface SwarmProps {
  shape: SwarmShape
  /** Leave out when the same thing is written beside it */
  label?: string
  color?: string
}

export default function Swarm({ shape, label, color = '#fff' }: SwarmProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const morph = useRef<(id: SwarmShape) => void>(() => {})
  const wanted = useRef(shape)

  useEffect(() => {
    wanted.current = shape
    morph.current(shape)
  }, [shape])

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const parts: Particle[] = []
    const pointer = { x: -1e4, y: -1e4 }
    let w = 0, h = 0, size = 0, ox = 0, oy = 0
    let raf = 0, last = 0, clock = 0, since = 0
    let current: SwarmShape = wanted.current
    let visible = true, dead = false

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const spells = wanted.current.startsWith('text:')
      size = spells ? Math.min(w, h / 0.68) : Math.min(w, h) * 0.94
      ox = wanted.current.startsWith('text:$') ? 0 : (w - size) / 2
      oy = (h - size) / 2
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color
      ctx.beginPath()
      for (const p of parts) {
        if (p.r < 0.15) continue
        ctx.moveTo(p.x + p.r, p.y)
        ctx.arc(p.x, p.y, p.r, 0, 6.2832)
      }
      ctx.fill()
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000 || 0.016, 0.033)
      const f = dt * 60
      last = now
      clock += dt
      since += dt
      // Lettering has to be readable sooner than an organ does
      const chaos = current.startsWith('text:') ? 0.5 * Math.exp(-since * 4) : Math.exp(-since * 2.2)
      const pulse = current === 'heart' ? 0.03 * beat(clock) : 0.008 * Math.sin(clock * 1.6)
      const damp = Math.pow(0.83, f)
      for (const p of parts) {
        const px = ox + p.tx * size, py = oy + p.ty * size
        const cx = ox + size / 2, cy = oy + size / 2
        let gx = cx + (px - cx) * (1 + pulse), gy = cy + (py - cy) * (1 + pulse)
        if (p.stray) {
          gx += Math.cos(clock * 0.5 + p.seed * 9) * 16
          gy += Math.sin(clock * 0.62 + p.seed * 7) * 16
        }
        // Each dot leaves at its own moment, and flocks on a shared current until it lands
        if (since > p.wait) {
          p.vx += (gx - p.x) * 0.034 * f
          p.vy += (gy - p.y) * 0.034 * f
          p.r += (p.tr * size - p.r) * 0.1 * f
        }
        const a = Math.sin(p.y * 0.011 + clock * 2) * 3 + Math.cos(p.x * 0.013 - clock * 1.4) * 3
        p.vx += Math.cos(a) * 3.4 * chaos * f
        p.vy += Math.sin(a) * 3.4 * chaos * f
        const dx = p.x - pointer.x, dy = p.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 5600 && d2 > 0.01) {
          const push = ((1 - d2 / 5600) * 3.2 * f) / Math.sqrt(d2)
          p.vx += dx * push
          p.vy += dy * push
        }
        p.vx *= damp
        p.vy *= damp
        p.x += p.vx * f
        p.y += p.vy * f
      }
      draw()
      raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      cancelAnimationFrame(raf)
      if (still || !visible || document.hidden || !parts.length) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const settle = () => {
      for (const p of parts) {
        p.x = ox + p.tx * size
        p.y = oy + p.ty * size
        p.r = p.tr * size
      }
      draw()
    }

    morph.current = id => {
      void screen(id).then(dots => {
        if (dead || wanted.current !== id) return
        current = id
        measure()
        since = 0
        const need = dots.length + STRAYS
        // Words print in place so they can be read at once; they only swarm when they change
        const print = !parts.length && id.startsWith('text:')
        while (parts.length < need) {
          // Newcomers pour in from the edges
          const a = Math.random() * 6.2832
          parts.push({ x: w / 2 + Math.cos(a) * w * 0.75, y: h / 2 + Math.sin(a) * h * 0.75, r: 0, vx: 0, vy: 0, tx: 0, ty: 0, tr: 0, wait: 0, seed: Math.random(), stray: false })
        }
        for (let i = parts.length - 1; i > 0; i--) {
          const j = (Math.random() * (i + 1)) | 0
          ;[parts[i], parts[j]] = [parts[j], parts[i]]
        }
        parts.forEach((p, i) => {
          const d = dots[i]
          p.stray = !d
          p.wait = Math.random() * 0.4
          if (d) {
            p.tx = d.x; p.ty = d.y; p.tr = d.r
          } else {
            const a = p.seed * 6.2832, reach = 0.5 + Math.random() * 0.22
            p.tx = 0.5 + Math.cos(a) * reach
            p.ty = 0.5 + Math.sin(a) * reach
            p.tr = i < need ? 0.0012 + Math.random() * 0.003 : 0
          }
          if (print) {
            p.x = ox + p.tx * size
            p.y = oy + p.ty * size
            p.r = p.tr * size * 0.75
          }
        })
        if (print) since = 9
        if (still) settle()
        else wake()
      }).catch(() => { /* the artwork is decoration; the page works without it */ })
    }

    measure()
    morph.current(wanted.current)

    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect()
      pointer.x = e.clientX - b.left
      pointer.y = e.clientY - b.top
    }
    const onLeave = () => { pointer.x = pointer.y = -1e4 }
    const ro = new ResizeObserver(() => { measure(); if (still) settle() })
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() })
    ro.observe(canvas)
    io.observe(canvas)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', wake)
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [color])

  return <canvas ref={canvasRef} className="swarm" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />
}
