import { getStroke } from 'perfect-freehand'
import { short, type Item, type Pt } from './model'

export type Sample = [number, number, number]
const local = (a: number, b: number) => short(a - b)
// Pressure is converted to a closed outline once, not re-simulated while the
// user pans the viewport, edits a different page, or renders a thumbnail.
export function inkStroke(base: Item, samples: Sample[], stylus: boolean, last: boolean): Item {
  const marker = base.type === 'marker',
    sw = base.sw
  const pts = marker
    ? samples
    : getStroke(samples, {
        size: sw * 1.34,
        thinning: stylus ? 0.65 : 0.15,
        simulatePressure: !stylus,
        smoothing: 0.54,
        streamline: 0.37,
        last,
      })
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity
  const pad = marker ? sw / 2 : 0
  for (const [x, y] of pts) {
    l = Math.min(l, x - pad)
    t = Math.min(t, y - pad)
    r = Math.max(r, x + pad)
    b = Math.max(b, y + pad)
  }
  if (!pts.length) return base
  const w = Math.max(0.01, r - l),
    h = Math.max(0.01, b - t)
  let d = ''
  if (pts.length === 1) d = `M${w / 2} ${h / 2}l.01 .01`
  else {
    const [f, g] = pts[0]
    d = `M${local(f, l)} ${local(g, t)}`
    for (let i = 1; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i],
        [bx, by] = pts[i + 1]
      d += `Q${local(ax, l)} ${local(ay, t)} ${local((ax + bx) * 0.5, l)} ${local((ay + by) * 0.5, t)}`
    }
    const [ax, ay] = pts[pts.length - 1]
    d += `L${local(ax, l)} ${local(ay, t)}` + (marker ? '' : 'Z')
  }
  return { ...base, x: l, y: t, w, h, pw: w, ph: h, path: d }
}
export function newLaser(canvas: HTMLCanvasElement, s: { w: number; h: number }) {
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.width = s.w * ratio
  canvas.height = s.h * ratio
  const ctx = canvas.getContext('2d')!
  ctx.scale(ratio, ratio)
  let trail: (Pt & { time: number })[] = [],
    frame = 0
  const tick = () => {
    const now = performance.now()
    ctx.clearRect(0, 0, s.w, s.h)
    while (trail.length && now - trail[0].time > 675) trail.shift()
    ctx.shadowBlur = 6
    ctx.shadowColor = '#ff4141'
    ctx.strokeStyle = '#ff3940'
    ctx.lineCap = 'round'
    for (let i = 0; i < trail.length; i++) {
      const a = trail[Math.max(i - 1, 0)],
        b = trail[i],
        fraction = Math.max(0.02, 1 - (now - b.time) / 675)
      ctx.globalAlpha = Math.min(1, fraction * 1.6)
      ctx.lineWidth = fraction * 5.8
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x + 0.01, b.y)
      ctx.stroke()
    }
    frame = trail.length ? requestAnimationFrame(tick) : 0
  }
  return {
    point(p: Pt) {
      trail.push({ ...p, time: performance.now() })
      if (!frame) frame = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, s.w, s.h)
      trail = []
    },
  }
}
