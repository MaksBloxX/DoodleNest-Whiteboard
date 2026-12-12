import { newPage, type Item } from '../model'
import {
  art,
  box,
  caption,
  centerText,
  dot,
  hues,
  link,
  list,
  mint,
  peach,
  pink,
  purple,
  rect,
  rule,
  sticky,
  title,
  white,
  yellow,
} from './kit'

export const layouts = ['Mind map', 'Timeline', 'Checklist', 'Sticky notes'] as const
export type Layout = (typeof layouts)[number]
export type Row = { label: string; done: boolean }
export function parseLines(value: string): Row[] {
  return value
    .split(/\r?\n/)
    .map((v) => {
      const row = v.trim().replace(/^(?:[-*•‣]|[\d০-৯]+[.)])\s+/, '')
      return {
        label: row.replace(/^(?:\[[xX ]?\]|[✓✔☑☐□])\s*/, '').trim(),
        done: /^(?:\[[xX]\]|[✓✔☑])/.test(row),
      }
    })
    .filter((row) => row.label)
}
function branches(heading: string, rows: Row[]) {
  const out: Item[] = [],
    n = rows.length
  const root = box(-147, -57, 294, 114, heading, purple, 33, { sw: 3, angle: -1.6, weight: 565 })
  const tall = rows.some((row) => row.label.length > 42),
    height = tall ? 126 : 88
  const gap = tall ? 160 : 139
  rows.forEach(({ label }, i) => {
    const right = i % 2 === 1 || n === 1,
      total = Math.ceil((n - Number(right)) / 2) || 1
    const row = Math.floor(i / 2),
      y = (row - (total - 1) / 2) * gap
    const node = box(right ? 285 : -553, y - height / 2, 268, height, label, hues[(i + 1) % 6], 24, {
      angle: ((i % 3) - 1) * 1.4,
    })
    out.push(link(root, node, (right ? 1 : -1) * Math.sign(y) * Math.min(39, Math.abs(y) * 0.3)), node)
  })
  return [
    ...out,
    root,
    art(-44, -161, 88, 'idea', 88, 7),
    art(-94, -144, 26, 'rays', 28, -15),
    art(46, -127, 33, 'sparkles'),
  ]
}
export function timeline(heading: string, rows: Row[]) {
  const cols = rows.length > 5 ? Math.ceil(rows.length / Math.ceil(rows.length / 5)) : rows.length
  const step = 245,
    yStep = 344
  const out: Item[] = [...title(heading, 'flag', mint)]
  const w = Math.max(step * cols, out[1].w + 67)
  for (let r = 0; r < Math.ceil(rows.length / cols); r++) {
    const day = rows.slice(r * cols, (r + 1) * cols),
      y = yStep * r + 246
    const nodes = day.map((_, i) =>
      dot((w * (i + 0.5)) / day.length, y, 28, hues[(i + r * cols) % 6], {
        text: String(r * cols + i + 1),
        weight: 570,
        size: 22,
      }),
    )
    day.forEach(({ label }, i) => {
      const node = nodes[i],
        x = node.x + 28,
        above = i % 2 === 0
      const card = box(x - 114, y + (above ? -165 : 65), 228, 100, label, node.fill, 22, {
        angle: above ? -1.1 : 1.1,
      })
      out.push(link(node, card, 0, { type: 'line', sw: 2 }), card)
      if (i) out.push(link(nodes[i - 1], node))
    })
    out.push(...nodes)
  }
  return out
}
function checklist(heading: string, rows: Row[]) {
  const cols = rows.length > 6 ? 2 : 1,
    count = Math.ceil(rows.length / cols)
  const out = title(heading, 'check', yellow),
    width = cols === 1 ? 680 : 476
  const height = Math.max(156, count * 44 + 85)
  for (let j = 0; j < cols; j++) {
    const slice = rows.slice(j * count, (j + 1) * count),
      x = j * (width + 23)
    const content = list(
      x + 25,
      152,
      width - 49,
      slice.map((l) => l.label).join('\n'),
      23,
      slice.flatMap((l, i) => (l.done ? [i] : [])),
      { leading: 1.8 },
    )
    out.push(
      rect(x, 100, width, Math.max(content.h + 90, height), white),
      box(
        x + 23,
        80,
        155,
        48,
        slice.length === 1 ? '1' : `${j * count + 1} – ${j * count + slice.length}`,
        j ? peach : mint,
        21,
      ),
      content,
    )
  }
  return out
}
function cards(heading: string, rows: Row[]) {
  const n = rows.length,
    cols = n < 4 ? n : n === 4 ? 2 : n > 6 ? 4 : 3
  const banner = title(heading, 'pencil', pink)
  const start = Math.max(5, (banner[1].w + 67 - (cols * 236 - 34)) / 2)
  return [
    ...banner,
    ...rows.map(({ label }, i) =>
      sticky(
        (i % cols) * 236 + start,
        108 + Math.floor(i / cols) * 236,
        202,
        label,
        hues[(i + 2) % 6],
        [-2, 2, -1.4, 1][i % 4],
        { decor: i % 3 === 1 ? 'tape' : undefined, size: 25 },
      ),
    ),
  ]
}
export function buildBoard(layout: Layout, heading: string, rows: Row[]) {
  if (!rows.length) return newPage(heading)
  const draw = { 'Mind map': branches, Timeline: timeline, Checklist: checklist, 'Sticky notes': cards }[
    layout
  ]
  return newPage(heading, draw(heading, rows))
}
export function scheduleLine() {
  return [
    caption(0, 0, 205, 'Today', yellow, 23),
    rule(0, 80, 228, 80),
    ...['09:00', '12:00', '16:00'].flatMap((time, k) => [
      centerText(42, 98 + k * 52, 84, time, 18),
      box(102, 89 + k * 52, 166, 43, ['Plan', 'Build', 'Reflect'][k], hues[k], 19),
    ]),
  ]
}
