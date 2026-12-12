/** Local, one-way importer for the common JSON drawing elements used by
 * Excalidraw. No scripts, links, remote embeds or external libraries are loaded.
 * Complicated paths are represented by grouped, editable native elements. */
import { type Item, type Page, type Pt, type Kind, newItem, newPage, id, clamp, INK, PAPER } from './model'
import { deg, rotate, bindPoint, lineRect, length } from './geometry'
import { resizeText } from './lettering'
import { inkStroke, type Sample } from './strokes'

type Fields = Record<string, unknown>
function object(v: unknown): v is Fields {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}
const number = (v: unknown, def = 0) =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(v, -2_000_000, 2_000_000) : def
const readColor = (v: unknown, fallback: string) =>
  typeof v === 'string' && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v) ? v : fallback
function textFormat(el: Fields): Partial<Item> {
  return {
    font:
      el.fontFamily === 2 || el.fontFamily === 6
        ? 'sans'
        : el.fontFamily === 3 || el.fontFamily === 8
          ? 'mono'
          : 'ink',
    align: el.textAlign === 'center' || el.textAlign === 'right' ? el.textAlign : 'left',
    weight: 430,
    size: clamp(number(el.fontSize, 20), 1, 460),
    leading: clamp(number(el.lineHeight, 1.25), 0.8, 4),
    text: typeof el.text === 'string' ? el.text.slice(0, 60000) : '',
  }
}
function toStyle(el: Fields): Partial<Item> {
  return {
    color: readColor(el.strokeColor, INK),
    fill: readColor(el.backgroundColor, 'transparent'),
    opacity: clamp(number(el.opacity, 100) / 100, 0, 1),
    sw: el.strokeColor === 'transparent' ? 0 : clamp(number(el.strokeWidth, 2), 0.3, 80),
    angle: deg(number(el.angle)) % 360,
    round: !!el.roundness,
    lineStyle:
      el.strokeStyle === 'dotted' || el.strokeStyle === 'dashed'
        ? 'dashed'
        : el.roughness === 0
          ? 'solid'
          : 'sketch',
  }
}
function rotatedPoints(v: unknown, x: number, y: number, angle: number) {
  if (!Array.isArray(v) || v.length > 80000) return []
  const pts: Pt[] = []
  let l = Infinity,
    r = -Infinity,
    t = Infinity,
    b = -Infinity
  for (const a of v) {
    if (!Array.isArray(a)) continue
    const p = { x: x + number(a[0]), y: y + number(a[1]) }
    l = Math.min(l, p.x)
    r = Math.max(r, p.x)
    t = Math.min(t, p.y)
    b = Math.max(b, p.y)
    pts.push(p)
  }
  const center = { x: (l + r) / 2, y: (t + b) / 2 }
  return angle ? pts.map((pt) => rotate(pt, center, angle)) : pts
}
export function fromExcalidraw(data: Fields, filename: string): { page: Page; warning: string } {
  if (!Array.isArray(data.elements) || data.elements.length > 25000) throw new Error('Invalid drawing')
  const elements = data.elements.filter(object).filter((el) => el.isDeleted !== true)
  const appState = object(data.appState) ? data.appState : {},
    files = object(data.files) ? data.files : {}
  const page = newPage(filename.replace(/\.(excalidraw|json)$/i, '').slice(0, 110) || 'Imported drawing')
  page.paper = readColor(appState.viewBackgroundColor, PAPER)
  page.grid = appState.gridSize && appState.gridModeEnabled !== false ? 'squares' : 'blank'
  const items = page.items,
    ids = new Map<unknown, Item>(),
    groups = new Map<unknown, string>()
  const boundText = new Map<unknown, Fields>(),
    supported = new Set(['rectangle', 'ellipse', 'diamond'])
  const bindings: { item: Item; at: Pt; binding: unknown; side: 'from' | 'to' }[] = []
  let skip = 0,
    pointCount = 0
  for (const el of elements) if (el.containerId && el.type === 'text') boundText.set(el.containerId, el)
  const boxes = new Set(elements.filter((el) => supported.has(String(el.type))).map((el) => el.id))
  for (const el of elements) {
    if (items.length > 30000 || pointCount > 300000) throw new Error('Drawing too large')
    const x = number(el.x),
      y = number(el.y),
      w = Math.min(Math.abs(number(el.width)), 500000),
      h = Math.min(Math.abs(number(el.height)), 500000)
    const style = toStyle(el),
      kind = el.type
    if (Array.isArray(el.groupIds) && el.groupIds.length) {
      const gid = el.groupIds[el.groupIds.length - 1]
      if (!groups.has(gid)) groups.set(gid, id())
      style.group = groups.get(gid)
    }
    if (supported.has(String(kind))) {
      const text = boundText.get(el.id),
        label = text ? textFormat(text) : null
      const shape = newItem(
        kind === 'rectangle' ? 'rect' : (kind as Kind),
        x,
        y,
        Math.max(w, 1),
        Math.max(h, 1),
        { ...style, ...label },
      )
      ids.set(el.id, shape)
      items.push(shape)
    } else if (kind === 'text') {
      if (el.containerId && boxes.has(el.containerId) && boundText.get(el.containerId) === el) continue
      const it = resizeText(newItem('text', x, y, w, h, { ...style, ...textFormat(el), auto: true }))
      if (it.align === 'center') it.x += (w - it.w) / 2
      if (it.align === 'right') it.x += w - it.w
      ids.set(el.id, it)
      items.push(it)
    } else if (kind === 'arrow' || kind === 'line' || kind === 'draw' || kind === 'freedraw') {
      const points = rotatedPoints(el.points, x, y, style.angle || 0)
      pointCount += points.length
      if (!points.length) {
        skip++
        continue
      }
      const pen = kind === 'freedraw' || kind === 'draw'
      if (pen || points.length > 180) {
        const pressures = Array.isArray(el.pressures) ? el.pressures : []
        const samples: Sample[] = points.map((p, i) => [p.x, p.y, clamp(number(pressures[i], 0.5), 0, 1)])
        const base = newItem('pen', x, y, w, h, { ...style, angle: 0 })
        items.push(inkStroke(base, samples, pressures.length > 0, true))
        continue
      }
      if (points.length < 2) {
        skip++
        continue
      }
      const group = style.group || (points.length > 2 ? id() : undefined)
      for (let i = 1; i < points.length; i++) {
        const first = i === 1,
          last = i === points.length - 1
        let a = points[i - 1],
          b = points[i]
        if (length(a, b) < 0.001) continue
        const endArrow = last && !!el.endArrowhead,
          startArrow = first && !!el.startArrowhead
        const reverse = startArrow && !endArrow
        if (reverse) [a, b] = [b, a]
        const r = lineRect(a, b)
        const it = newItem(
          startArrow || endArrow || (kind === 'arrow' && last && el.endArrowhead === undefined)
            ? 'arrow'
            : 'line',
          r.x,
          r.y,
          r.w,
          r.h,
          { ...style, angle: 0, ...r, group },
        )
        items.push(it)
        if (first && el.startBinding)
          bindings.push({ item: it, at: points[0], binding: el.startBinding, side: reverse ? 'to' : 'from' })
        if (last && el.endBinding)
          bindings.push({ item: it, at: points[i], binding: el.endBinding, side: reverse ? 'from' : 'to' })
      }
    } else if (kind === 'image' && typeof el.fileId === 'string') {
      const file = files[el.fileId],
        src = object(file) ? file.dataURL : undefined
      if (
        typeof src !== 'string' ||
        !/^data:image\/(?:png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(src)
      ) {
        skip++
        continue
      }
      const it = newItem('image', x, y, w, h, { ...style, src })
      ids.set(el.id, it)
      items.push(it)
    } else skip++
  }
  for (const { item, at, binding, side } of bindings) {
    if (!object(binding)) continue
    const shape = ids.get(binding.elementId)
    if (shape) item[side] = bindPoint(at, shape)
  }
  return {
    page,
    warning:
      'Excalidraw import: fonts, fills and complex connectors are approximated.' +
      (skip ? ` ${skip} unsupported element${skip === 1 ? ' was' : 's were'} skipped.` : ''),
  }
}
