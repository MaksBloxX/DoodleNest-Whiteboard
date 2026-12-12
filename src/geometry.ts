import {
  clamp,
  isLine,
  isShape,
  short,
  type Item,
  type Pt,
  type Rect,
  type Binding,
  type StageSize,
  type View,
} from './model'
export const center = (r: Rect): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 })
export const length = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
export const delta = (a: Pt, b: Pt) => ({ x: a.x - b.x, y: a.y - b.y })
export const offset = (a: Pt, b: Pt) => ({ x: a.x + b.x, y: a.y + b.y })
export const norm = (a: Pt, b: Pt): Rect => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  w: Math.abs(a.x - b.x),
  h: Math.abs(a.y - b.y),
})
export const overlap = (a: Rect, b: Rect) =>
  a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y
export const contained = (p: Pt, b: Rect, extra = 0) =>
  p.x >= b.x - extra && p.x <= b.x + b.w + extra && p.y >= b.y - extra && p.y <= b.y + b.h + extra
export const deg = (r: number) => (r * 180) / Math.PI
export const rad = (deg: number) => (deg * Math.PI) / 180
export const rotate = (p: Pt, origin: Pt, angle: number): Pt => {
  if (!angle) return p
  const r = rad(angle),
    cos = Math.cos(r),
    sin = Math.sin(r),
    dx = p.x - origin.x,
    dy = p.y - origin.y
  return { x: origin.x + dx * cos - dy * sin, y: origin.y + dx * sin + dy * cos }
}
export const fromScreen = (p: Pt, v: View, s: StageSize): Pt => ({
  x: (p.x - s.w / 2) / v.z + v.x,
  y: (p.y - s.h / 2) / v.z + v.y,
})
export const toScreen = (p: Pt, v: View, s: StageSize): Pt => ({
  x: (p.x - v.x) * v.z + s.w / 2,
  y: (p.y - v.y) * v.z + s.h / 2,
})
export const lineEnds = (e: Item): [Pt, Pt] => [
  { x: e.x + (e.flipX ? e.w : 0), y: e.y + (e.flipY ? e.h : 0) },
  { x: e.x + (e.flipX ? 0 : e.w), y: e.y + (e.flipY ? 0 : e.h) },
]
export const lineRect = (a: Pt, b: Pt) => ({ ...norm(a, b), flipX: b.x < a.x, flipY: b.y < a.y })
export function curveInfo(e: Item) {
  const [a, b] = lineEnds(e),
    d = length(a, b) || 1,
    m = center(e),
    n = { x: (a.y - b.y) / d, y: (b.x - a.x) / d },
    bend = e.bend || 0
  return {
    a,
    b,
    d,
    n,
    m,
    handle: { x: m.x + n.x * bend, y: m.y + n.y * bend },
    c: { x: m.x + n.x * bend * 2, y: m.y + n.y * bend * 2 },
  }
}
export function itemBounds(e: Item): Rect {
  if (isLine(e.type) && e.bend) {
    const { a, b, c } = curveInfo(e)
    function ext(x: number, y: number, z: number) {
      const t = (x - z) / (x + y - 2 * z)
      const p = t > 0 && t < 1 ? (1 - t) ** 2 * x + 2 * t * (1 - t) * z + t * t * y : x
      return [Math.min(x, y, p), Math.max(x, y, p)]
    }
    const [x, r] = ext(a.x, b.x, c.x),
      [y, bt] = ext(a.y, b.y, c.y)
    return { x, y, w: r - x, h: bt - y }
  }
  if (!e.angle) return e
  const r = rad(e.angle),
    c = Math.abs(Math.cos(r)),
    s = Math.abs(Math.sin(r)),
    w = e.w * c + e.h * s,
    h = e.w * s + e.h * c
  return { x: e.x + (e.w - w) / 2, y: e.y + (e.h - h) / 2, w, h }
}
export function bounds(items: Item[], pad = 0): Rect {
  let x = Infinity,
    y = Infinity,
    r = -Infinity,
    b = -Infinity
  if (!items.length) return { x: -240, y: -140, w: 480, h: 280 }
  for (const e of items) {
    const box = itemBounds(e)
    x = Math.min(x, box.x)
    y = Math.min(y, box.y)
    r = Math.max(r, box.x + box.w)
    b = Math.max(b, box.y + box.h)
  }
  return { x: x - pad, y: y - pad, w: Math.max(1, r - x) + 2 * pad, h: Math.max(1, b - y) + 2 * pad }
}
export function fitView(items: Item[], s: StageSize, initial = false): View {
  if (!items.length || !s.w || !s.h) return { x: 0, y: 0, z: 1 }
  const b = bounds(items),
    p = center(b)
  const availW = s.w - Math.min(164, Math.max(42, s.w * 0.147)),
    availH = Math.max(s.h - 206, s.h * 0.51)
  let z = clamp(Math.min(availW / b.w, availH / b.h), 0.02, initial ? 1.36 : 2.5)
  if (initial && z > 0.966 && z < 1.115) z = 1
  else if (z > 0.35) z = Math.round(z * 20) / 20
  return { x: p.x, y: p.y - (s.h > 510 ? 10 : 3) / z, z }
}
export const atZoom = (z: number, v: View, p: Pt, s: StageSize): View => {
  z = clamp(z, 0.02, 12)
  const a = fromScreen(p, v, s)
  return { z, x: a.x - (p.x - s.w / 2) / z, y: a.y - (p.y - s.h / 2) / z }
}
export const gridPoint = (p: Pt, doSnap: boolean, spacing = 20) =>
  doSnap ? { x: Math.round(p.x / spacing) * spacing, y: Math.round(p.y / spacing) * spacing } : p
export const straight = (a: Pt, b: Pt) => {
  const angle = (Math.round(Math.atan2(b.y - a.y, b.x - a.x) / (Math.PI / 4)) * Math.PI) / 4,
    d = length(a, b)
  return { x: a.x + Math.cos(angle) * d, y: a.y + Math.sin(angle) * d }
}
export function bindPoint(point: Pt, e: Item): Binding {
  const q = rotate(point, center(e), -e.angle)
  return { id: e.id, u: (q.x - e.x) / (e.w || 1), v: (q.y - e.y) / (e.h || 1) }
}
export function unbindPoint(b: Binding, byId: Map<string, Item>): Pt | null {
  const t = byId.get(b.id)
  if (!t) return null
  return rotate({ x: t.x + t.w * b.u, y: t.y + t.h * b.v }, center(t), t.angle)
}
// Project a connector onto the actual edge of the shape rather than its bounding box.
export function docking(p: Pt, other: Pt, items: Item[], z: number, ignore?: string) {
  for (let k = items.length - 1; k >= 0; k--) {
    const t = items[k]
    if (
      !(isShape(t.type) || t.type === 'sticky' || t.type === 'image' || t.type === 'text' || t.type === 'icon') ||
      t.id === ignore ||
      t.w < 4 ||
      t.h < 4
    )
      continue
    const c = center(t),
      local = rotate(p, c, -t.angle)
    if (!contained(local, t, 8 / z)) continue
    const dir = contained(local, t) ? rotate(other, c, -t.angle) : local
    const dx = (dir.x - c.x) / (t.w / 2),
      dy = (dir.y - c.y) / (t.h / 2)
    const k0 =
      t.type === 'ellipse'
        ? Math.hypot(dx, dy)
        : t.type === 'diamond'
          ? Math.abs(dx) + Math.abs(dy)
          : Math.max(Math.abs(dx), Math.abs(dy))
    if (k0 < 0.001) continue
    const edge = rotate(
      { x: c.x + (dx / k0) * (t.w / 2 + 6), y: c.y + (dy / k0) * (t.h / 2 + 6) },
      c,
      t.angle,
    )
    return { edge, binding: bindPoint(edge, t) }
  }
  return { edge: p, binding: undefined }
}
export function followLinks(items: Item[]): Item[] {
  const linked = items.some((i) => i.to || i.from)
  if (!linked) return items
  const map = new Map(items.map((i) => [i.id, i]))
  return items.map((it) => {
    if (!it.to && !it.from) return it
    const [a, b] = lineEnds(it)
    const first = it.from ? unbindPoint(it.from, map) : null,
      last = it.to ? unbindPoint(it.to, map) : null
    if ((!it.from || (first && length(first, a) < 0.0001)) && (!it.to || (last && length(last, b) < 0.0001)))
      return it
    return {
      ...it,
      ...lineRect(first || a, last || b),
      from: first ? it.from : undefined,
      to: last ? it.to : undefined,
    }
  })
}
export function moveItems(items: Item[], sel: Set<string>, dx: number, dy: number) {
  return followLinks(
    items.map((it) =>
      sel.has(it.id)
        ? {
            ...it,
            x: short(it.x + dx),
            y: short(it.y + dy),
            from: it.from && sel.has(it.from.id) ? it.from : undefined,
            to: it.to && sel.has(it.to.id) ? it.to : undefined,
          }
        : it,
    ),
  )
}
export function reshape(
  items: Item[],
  sel: Set<string>,
  orig: Rect,
  handle: string,
  mouse: Pt,
  keepRatio: boolean,
) {
  const only = sel.size === 1 ? items.find((it) => sel.has(it.id)) : null,
    angle = only?.angle || 0
  const local = rotate(mouse, center(orig), -angle)
  let l = orig.x,
    t = orig.y,
    r = l + orig.w,
    b = t + orig.h
  const west = handle.includes('w'),
    east = handle.includes('e'),
    north = handle.includes('n'),
    south = handle.includes('s')
  if (west) l = Math.min(local.x, r - 6)
  if (east) r = Math.max(local.x, l + 6)
  if (north) t = Math.min(local.y, b - 6)
  if (south) b = Math.max(local.y, t + 6)
  if (keepRatio && (north || south) && (east || west)) {
    const scale = Math.max((r - l) / Math.max(1, orig.w), (b - t) / Math.max(1, orig.h))
    if (west) l = r - orig.w * scale
    else r = l + orig.w * scale
    if (north) t = b - orig.h * scale
    else b = t + orig.h * scale
  }
  const sx = (r - l) / Math.max(1, orig.w),
    sy = (b - t) / Math.max(1, orig.h)
  const box = { x: l, y: t, w: r - l, h: b - t }
  const diff = delta(rotate(center(box), center(orig), angle), center(box))
  return followLinks(
    items.map((it) => {
      if (!sel.has(it.id)) return it
      const scale = Math.min(sx, sy)
      return {
        ...it,
        x: l + diff.x + (it.x - orig.x) * sx,
        y: t + diff.y + (it.y - orig.y) * sy,
        w: it.w * sx,
        h: it.h * sy,
        auto: false,
        size: clamp(it.size * ((east || west) && (north || south) ? scale : 1), 4, 460),
        bend: it.bend ? it.bend * scale : undefined,
        from: it.from && sel.has(it.from.id) ? it.from : undefined,
        to: it.to && sel.has(it.to.id) ? it.to : undefined,
      }
    }),
  )
}
