import { bindPoint, center, docking, lineRect } from '../geometry'
import { id, INK, newItem, type Item, type Pt, type Stamp } from '../model'
import { resizeText } from '../lettering'

// Inkflow’s little vocabulary for building editable layouts. Even a caption,
// line, checkbox or connector is a first-class drawing element, not a bitmap.
export const purple = '#d5c2ff',
  pink = '#ffc8d8',
  peach = '#ffd3b4',
  yellow = '#ffeb99',
  mint = '#b9f0d5',
  blue = '#bcddff'
export const white = '#ffffff',
  snow = '#f7f7fb',
  gray = '#737688',
  greyLine = '#b5b7c6',
  violet = '#6b52d7'
export const hues = [purple, mint, yellow, pink, blue, peach]
export const themes = [
  { name: 'Original', colors: hues },
  { name: 'Coast', colors: ['#a5cfff', '#a0eadf', '#e3f6b5', '#99e0fb', '#bebfff', '#b8f1f7'] },
  { name: 'Sunset', colors: ['#ffbd9e', '#ffe6a1', '#f8b2bd', '#ecc3ff', '#f7ccb9', '#fff5bf'] },
  { name: 'Meadow', colors: ['#bee6b9', '#90d7cf', '#faebae', '#c7ecdd', '#dfefb4', '#ffd9b0'] },
  { name: 'Graphite', colors: ['#c6c9d6', '#edeef2', '#dcdfe9', '#b7bacb', '#e0e1eb', '#f5f5f9'] },
]
export function recolor(items: Item[], index: number) {
  if (!index) return items
  return items.map((it) => {
    const pos = hues.indexOf(it.fill === '#ffeb8d' ? yellow : it.fill)
    return pos < 0 ? it : { ...it, fill: themes[index].colors[pos] }
  })
}
const seed = (x: number, y: number) => 1 + (Math.abs(Math.floor(4409 * x + 1307 * y)) % 98761)
export const rect = (x: number, y: number, w: number, h: number, fill = white, more: Partial<Item> = {}) =>
  newItem('rect', x, y, w, h, { fill, sw: 2.35, seed: seed(x, y), ...more })
export const flat = (x: number, y: number, w: number, h: number, fill = white, more: Partial<Item> = {}) =>
  rect(x, y, w, h, fill, { lineStyle: 'solid', sw: 0, ...more })
export const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  fill = white,
  size = 23,
  more: Partial<Item> = {},
) => rect(x, y, w, h, fill, { text, size, weight: 530, ...more })
export const dot = (cx: number, cy: number, r: number, fill = white, more: Partial<Item> = {}) =>
  rect(cx - r, cy - r, r * 2, r * 2, fill, { type: 'ellipse', ...more })
export const text = (x: number, y: number, w: number, value: string, size = 22, more: Partial<Item> = {}) =>
  resizeText(
    newItem('text', x, y, w, size * 1.28, { text: value, align: 'left', size, weight: 430, ...more }),
  )
export const centerText = (
  cx: number,
  y: number,
  w: number,
  value: string,
  size = 22,
  more: Partial<Item> = {},
) => text(cx - w / 2, y, w, value, size, { align: 'center', ...more })
export const small = (x: number, y: number, w: number, value: string, size = 18, more: Partial<Item> = {}) =>
  text(x, y, w, value, size, { font: 'sans', weight: 560, ...more })
export const list = (
  x: number,
  y: number,
  w: number,
  value: string,
  size = 21,
  checked?: number[],
  more: Partial<Item> = {},
) => text(x, y, w, value, size, { list: checked ? 'checks' : 'dots', leading: 1.64, checked, ...more })
export const art = (x: number, y: number, w: number, stamp: Stamp, h = w, angle = 0, color = INK) =>
  newItem('sticker', x, y, w, h, { stamp, color, angle })
export const sticky = (
  x: number,
  y: number,
  w: number,
  value: string,
  fill = yellow,
  angle = 0,
  more: Partial<Item> = {},
) =>
  newItem('sticky', x, y, w, w, { text: value, fill, size: Math.min(24, w * 0.164), angle, sw: 0, ...more })
export function group(...items: Item[]) {
  const g = id()
  return items.map((it) => ({ ...it, group: g }))
}
export function join(a: Pt, b: Pt, opts: Partial<Item> = {}, from?: Item, to?: Item) {
  const r = lineRect(a, b)
  return newItem('arrow', r.x, r.y, r.w, r.h, {
    ...r,
    sw: 2.7,
    seed: seed(r.x, r.y),
    from: from ? bindPoint(a, from) : undefined,
    to: to ? bindPoint(b, to) : undefined,
    ...opts,
  })
}
export const line = (x: number, y: number, u: number, v: number, more: Partial<Item> = {}) =>
  join({ x, y }, { x: u, y: v }, { type: 'line', sw: 2.1, ...more })
export const rule = (x: number, y: number, u: number, v: number, more: Partial<Item> = {}) =>
  line(x, y, u, v, { color: greyLine, lineStyle: 'solid', sw: 1.45, ...more })
export const arrow = (x: number, y: number, u: number, v: number, bend = 0, more: Partial<Item> = {}) =>
  join({ x, y }, { x: u, y: v }, { bend, ...more })
export function link(from: Item, to: Item, bend = 0, more: Partial<Item> = {}) {
  const a = center(from),
    b = center(to)
  return join(docking(a, b, [from], 1).edge, docking(b, a, [to], 1).edge, { bend, ...more }, from, to)
}
export function title(value: string, stamp: Stamp = 'sparkles', color = purple, x = 0, y = 0) {
  // Measure the title itself so compact generated boards have no invisible
  // oversized hit box; scale long user titles to one line above the contents.
  let heading = text(x + 67, y - 1, 804, value, 36, { weight: 605, auto: true })
  if (heading.w > 804) {
    const size = (36 * 800) / heading.w
    heading = resizeText({ ...heading, size, y: y + 17 - size * 0.5 })
  }
  return [
    art(x, y, 51, stamp, 50, -5),
    heading,
    line(x + 68, y + 51, x + 68 + Math.min(heading.w - 4, 380), y + 49, { color, sw: 7, bend: -2 }),
  ]
}
export function ribbons(x: number, y: number, w: number, heads: string[], colors = hues, gap = 22, h = 62) {
  const cw = (w - gap * (heads.length - 1)) / heads.length
  return heads.map((word, i) =>
    box(x + (cw + gap) * i, y, cw, h, word, colors[i % colors.length], 25, {
      angle: i % 2 === 1 ? 0.7 : -0.7,
    }),
  )
}
export function panel(x: number, y: number, w: number, h: number, label: string, fill: string) {
  return [rect(x, y, w, h, white, { sw: 2 }), box(x + 1, y - 3, w - 2, 53, label, fill, 23)]
}
export function caption(x: number, y: number, w: number, value: string, fill = purple, size = 19) {
  return box(x, y, w, size * 2, value, fill, size, { sw: 0, lineStyle: 'solid', font: 'sans', weight: 650 })
}
export function table(
  x: number,
  y: number,
  widths: number[],
  rows: string[][],
  height: number,
  fs = 19,
  accent = purple,
) {
  const el: Item[] = []
  rows.forEach((cells, i) => {
    let left = x
    cells.forEach((cell, j) => {
      el.push(
        box(
          left,
          y + i * height,
          widths[j],
          height,
          cell,
          i === 0 ? accent : j === 0 ? snow : white,
          i === 0 ? fs + 2 : fs,
          {
            lineStyle: 'solid',
            round: false,
            sw: 1.65,
            weight: i * j === 0 ? 570 : 425,
          },
        ),
      )
      left += widths[j]
    })
  })
  return el
}
export function placeholder(x: number, y: number, w: number, h: number, fill = blue) {
  return group(
    flat(x, y, w, h, fill, { sw: 1.6, round: false }),
    dot(x + w * 0.7, y + h * 0.3, h * 0.103, white, { lineStyle: 'solid', sw: 1.8 }),
    ...[
      [0.01, 0.93, 0.32, 0.33],
      [0.32, 0.33, 0.57, 0.81],
      [0.47, 0.62, 0.59, 0.5],
      [0.59, 0.5, 0.98, 0.95],
    ].map(([a, b, c, d]) => line(x + w * a, y + h * b, x + w * c, y + h * d, { lineStyle: 'solid', sw: 2 })),
  )
}
export function bars(x: number, y: number, w: number, h: number, values: number[]) {
  const step = w / values.length
  return [
    line(x, y, x, y + h),
    ...values.map((v, i) =>
      rect(x + step * (i + 0.2), y + h - h * v, step * 0.6, h * v, hues[i % hues.length], {
        round: false,
        sw: 1.95,
      }),
    ),
    line(x - 4, y + h, x + w + 5, y + h),
  ]
}
export function sparkline(x: number, y: number, w: number, h: number, values: number[]) {
  const pts = values.map((v, i) => ({ x: x + w * (i / (values.length - 1)), y: y + h - h * v }))
  return [
    line(x, y - 7, x, y + h),
    line(x - 5, y + h, x + w + 14, y + h),
    ...pts
      .slice(1)
      .map((pt, i) => join(pts[i], pt, { type: 'line', color: violet, sw: 4, lineStyle: 'solid' })),
    ...pts.map((pt) => dot(pt.x, pt.y, 6, white, { lineStyle: 'solid', color: violet, sw: 3 })),
  ]
}
export function drum(x: number, y: number, w: number, h: number, fill = blue, value = 'Data') {
  return group(
    rect(x, y + h * 0.12, w, h * 0.8, fill, { round: false }),
    rect(x, y + h * 0.75, w, h * 0.25, fill, { type: 'ellipse' }),
    flat(x + 2, y + h * 0.68, w - 4, h * 0.19, fill, { round: false }),
    rect(x, y, w, h * 0.25, fill, { type: 'ellipse' }),
    centerText(x + w / 2, y + h * 0.43, w - 8, value, 0.16 * w, { weight: 560 }),
  )
}
