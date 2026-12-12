import {
  type Item,
  type Kind,
  type Pt,
  type Rect,
  type View,
  type Tool,
  isLine,
  clamp,
  newItem,
  expandGroups,
} from './model'
import { get, paintFor } from './store'
import {
  center,
  curveInfo,
  deg,
  delta,
  docking,
  followLinks,
  gridPoint,
  itemBounds,
  length,
  lineEnds,
  lineRect,
  moveItems,
  norm,
  overlap,
  reshape,
  rotate,
  straight,
} from './geometry'
import { inkStroke, type Sample } from './strokes'
import { resizeText } from './lettering'
import { selectRect } from './Selection'

export type Mode =
  | 'pan'
  | 'move'
  | 'marquee'
  | 'make'
  | 'ink'
  | 'erase'
  | 'resize'
  | 'rotate'
  | 'anchor'
  | 'laser'
export type Gesture = {
  mode: Mode
  pointer: number
  pg: string
  tool: Tool
  view: View
  start: Pt
  origin: Pt
  pos: Pt
  item?: Item
  moving: boolean
  pageItems: Item[]
  ids: Set<string>
  originalSelection: Item[]
  handle?: string
  shift: boolean
  alt: boolean
  stylus: boolean
  draft?: Item
  samples: Sample[]
  erased: Set<string>
  originOffset?: Pt
}
export type Preview = { scene?: Item[]; draft?: Item; selected?: string[]; marquee?: Rect }
export const cellSize = (z: number) => 20 * Math.pow(2, Math.floor(Math.log2(1.72 / z)))
export function draftAt(p: Pt, tool: Tool, z: number) {
  const paint = paintFor(tool)
  const boost = Math.min(2, Math.max(1, 0.65 / z))
  return newItem(tool as Kind, p.x, p.y, 0, 0, {
    ...paint,
    size: paint.size * boost,
    sw: tool === 'marker' ? paint.sw * 7 : paint.sw,
  })
}
function makeItem(g: Gesture, p: Pt, click = false): Item {
  const { view, origin, shift, alt, pageItems, draft } = g
  const { z } = view,
    it = draft!,
    type = it.type,
    prefs = get().book.prefs
  const a = gridPoint(origin, prefs.snap, cellSize(z)),
    end = gridPoint(p, prefs.snap, cellSize(z))
  const f = 1 / clamp(z, 0.42, 2.5)
  if (isLine(type)) {
    const b = click
      ? { x: a.x + 135 * f, y: a.y - (type === 'line' ? 70 : 0) * f }
      : shift
        ? straight(a, end)
        : end
    const link = type === 'arrow' && prefs.smartArrows && !alt && length(a, b) * z > 25
    const startLink = link ? docking(a, b, pageItems, z) : null
    const endLink = link ? docking(b, a, pageItems, z, startLink?.binding?.id) : null
    return {
      ...it,
      ...lineRect(startLink?.edge || a, endLink?.edge || b),
      from: startLink?.binding,
      to: endLink?.binding,
    }
  }
  let box = norm(a, end)
  if (type === 'text') {
    const free = click || box.w < 24 / z
    return {
      ...it,
      x: free ? a.x : box.x,
      y: (free ? a.y : box.y) - it.size * (free ? 0.58 : 0),
      w: free ? 140 : box.w,
      h: it.size * 1.27,
      auto: free,
    }
  }
  if (click) {
    const w = (type === 'sticky' ? 176 : 160) * f,
      h = (type === 'sticky' ? 176 : shift ? 160 : 106) * f
    box = { x: a.x - w / 2, y: a.y - h / 2, w, h }
  } else {
    if (shift) {
      const side = Math.max(box.w, box.h)
      box = norm(a, { x: a.x + (end.x < a.x ? -1 : 1) * side, y: a.y + (end.y < a.y ? -1 : 1) * side })
    }
    if (alt) box = { x: a.x - box.w, y: a.y - box.h, w: 2 * box.w, h: 2 * box.h }
    if (type === 'sticky') {
      box.w = Math.max(42 / z, box.w)
      box.h = Math.max(42 / z, box.h)
    }
    box.w = Math.max(5, box.w)
    box.h = Math.max(5, box.h)
  }
  return { ...it, ...box }
}
function rotateSelection(g: Gesture, p: Pt) {
  const { ids, pageItems, originalSelection, origin } = g
  const c = center(selectRect(originalSelection))
  const base = originalSelection.length === 1 ? originalSelection[0].angle : 0
  let angle = deg(Math.atan2(p.y - c.y, p.x - c.x) - Math.atan2(origin.y - c.y, origin.x - c.x))
  if (g.shift) angle = Math.round((angle + base) / 15) * 15 - base
  return followLinks(
    pageItems.map((it) => {
      if (!ids.has(it.id)) return it
      if (isLine(it.type)) {
        const [a, b] = lineEnds(it)
        return {
          ...it,
          ...lineRect(rotate(a, c, angle), rotate(b, c, angle)),
          from: it.from && ids.has(it.from.id) ? it.from : undefined,
          to: it.to && ids.has(it.to.id) ? it.to : undefined,
        }
      }
      const pos = rotate(center(it), c, angle)
      return { ...it, x: pos.x - it.w / 2, y: pos.y - it.h / 2, angle: (it.angle + angle) % 360 }
    }),
  )
}
function reAnchor(g: Gesture, p: Pt) {
  const item = g.originalSelection[0]
  if (!item) return g.pageItems
  const { a, b, m, n } = curveInfo(item)
  let patch: Partial<Item>
  if (g.handle === 'bend') {
    const height = n.x * (p.x - m.x) + n.y * (p.y - m.y)
    patch = { bend: Math.abs(height) * g.view.z < 4 ? 0 : height }
  } else {
    const from = g.handle === 'from',
      other = from ? b : a
    if (g.shift) p = straight(other, p)
    const link =
      item.type === 'arrow' && get().book.prefs.smartArrows && !g.alt
        ? docking(p, other, g.pageItems, g.view.z, from ? item.to?.id : item.from?.id)
        : null
    const point = link?.edge || p
    patch = from
      ? { ...lineRect(point, b), from: link?.binding }
      : { ...lineRect(a, point), to: link?.binding }
  }
  return g.pageItems.map((it) => (it.id === item.id ? { ...item, ...patch } : it))
}
export function preview(g: Gesture, p: Pt, final = false): Preview {
  const { origin, pageItems, ids, originalSelection, shift, view, mode } = g,
    snap = get().book.prefs.snap
  if (mode === 'make') return { draft: makeItem(g, p, !g.moving) }
  if (mode === 'ink') return { draft: inkStroke(g.draft!, g.samples, g.stylus, final) }
  if (mode === 'move') {
    let { x: dx, y: dy } = delta(p, origin)
    if (shift) {
      if (Math.abs(dx) > Math.abs(dy)) dy = 0
      else dx = 0
    }
    if (snap) {
      const rect = selectRect(originalSelection),
        target = gridPoint({ x: rect.x + dx, y: rect.y + dy }, true, cellSize(view.z))
      dx = target.x - rect.x
      dy = target.y - rect.y
    }
    return { scene: moveItems(pageItems, ids, dx, dy), selected: [...ids] }
  }
  if (mode === 'marquee') {
    const marquee = norm(origin, p)
    const selected = expandGroups(
      pageItems,
      pageItems.filter((it) => overlap(marquee, itemBounds(it)) || ids.has(it.id)).map((it) => it.id),
    )
    return { marquee, selected }
  }
  if (mode === 'erase') return { scene: pageItems.filter((it) => !g.erased.has(it.id)) }
  if (mode === 'resize') {
    const rect = selectRect(originalSelection)
    const it = originalSelection.length === 1 ? originalSelection[0] : null
    const mouse = gridPoint(g.originOffset ? delta(p, g.originOffset) : p, snap, cellSize(view.z))
    const keepRatio = it?.type === 'image' || it?.type === 'sticker' || it?.type === 'icon' ? !shift : shift
    const items = reshape(pageItems, ids, rect, g.handle!, mouse, keepRatio)
    return { scene: it?.type === 'text' ? items.map((i) => (i.id === it.id ? resizeText(i) : i)) : items }
  }
  if (mode === 'rotate') return { scene: rotateSelection(g, p) }
  if (mode === 'anchor') return { scene: reAnchor(g, gridPoint(p, snap, cellSize(view.z))) }
  return {}
}
export function fixedOffset(p: Pt, selection: Item[], handle: string) {
  const box = selectRect(selection),
    it = selection.length === 1 ? selection[0] : null
  const x = box.x + (handle.includes('w') ? 0 : handle.includes('e') ? box.w : box.w / 2)
  const y = box.y + (handle.includes('n') ? 0 : handle.includes('s') ? box.h : box.h / 2)
  return delta(p, rotate({ x, y }, center(box), it?.angle || 0))
}
