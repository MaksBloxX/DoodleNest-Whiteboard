import { families } from './fonts'
import { type Item, type Rect, clamp } from './model'
const context = document.createElement('canvas').getContext('2d')!
const widths = new Map<string, number>()
function width(text: string, it: Item, size: number) {
  const font = `${it.weight} ${size}px ${families[it.font]}`
  const key = font + ';' + text
  let w = widths.get(key)
  if (w === undefined) {
    context.font = font
    w = context.measureText(text).width
    if (widths.size > 5000) widths.clear()
    widths.set(key, w)
  }
  return w
}
export function contentRect(it: Item, fs = it.size): Rect {
  let x = 0,
    y = 0,
    w = it.w,
    h = it.h
  const pad = (frac: number) => Math.min(Math.min(w, h) * 0.2, fs * frac)
  if (it.type === 'icon') {
    y = h * .77
    h -= y
  } else if (it.type === 'sticky') {
    const p = pad(0.57)
    x = p
    y = p
    w -= p * 2
    h -= p * 2
    if (it.decor === 'tapedSmile' || it.decor === 'smiley') {
      y += it.h * 0.02
      h -= it.h * 0.24
    }
  } else if (it.type === 'rect') {
    const p = pad(0.48)
    x = p
    w -= p * 2
    if (it.stamp) {
      const iconSize = Math.min(it.h * 0.64, it.w * 0.23)
      x = it.w * 0.093 + iconSize + it.w * 0.04
      w = it.w - x - it.w * 0.07
    }
    if (it.decor === 'underline') h -= it.h * 0.08
  } else if (it.type === 'ellipse' || it.type === 'hexagon' || it.type === 'cloud') {
    x = w * 0.13
    w *= 0.74
    y = h * 0.13
    h *= 0.74
  } else if (it.type === 'diamond') {
    x = w * 0.24
    w *= 0.52
    y = h * 0.22
    h *= 0.56
  } else if (it.type === 'triangle') {
    x = w * 0.24
    w *= 0.52
    y = h * 0.48
    h *= 0.44
  } else if (it.list) {
    x = fs * 1.18
    w -= x
  }
  return { x, y, w: Math.max(w, 1), h: Math.max(h, 1) }
}
function wrap(line: string, max: number, it: Item, fs: number) {
  if (!line || width(line, it, fs) <= max + 0.5) return [line]
  const out: string[] = []
  let current = ''
  const words = line.split(' ')
  for (let word of words) {
    const merged = (current ? current + ' ' : '') + word
    if (width(merged, it, fs) <= max + 0.5) {
      current = merged
      continue
    }
    if (current) out.push(current)
    if (width(word, it, fs) > max + 0.5) {
      // Do not split combining marks when wrapping long words or Bengali text.
      const Seg = (Intl as any).Segmenter
      const chars: string[] = Seg
        ? Array.from(new Seg().segment(word), (x: any) => x.segment)
        : Array.from(word)
      let part = ''
      for (const ch of chars) {
        if (part && width(part + ch, it, fs) > max + 0.5) {
          out.push(part)
          part = ''
        }
        part += ch
      }
      word = part
    }
    current = word
  }
  out.push(current)
  return out
}
export function fitText(it: Item) {
  let fs = it.size
  const leading = it.leading || (it.type === 'sticky' ? 1.13 : 1.27)
  const text = (it.text || '').split('\n')
  function layout() {
    const box = contentRect(it, fs)
    const lines = text.flatMap((line, k) =>
      (it.type === 'text' && it.auto ? [line] : wrap(line, box.w, it, fs)).map((str, j) => ({
        str,
        index: !j ? k : -1,
      })),
    )
    return { box, lines, fs, lh: leading * fs }
  }
  let result = layout()
  if (it.type !== 'text') {
    for (let i = 0; i < 25 && result.lines.length * result.lh > result.box.h + 1; i++) {
      fs = fs * 0.916
      result = layout()
    }
  }
  return result
}
export const resizeText = (it: Item): Item => {
  if (it.type !== 'text') return it
  let w = it.w
  if (it.auto) {
    const widest = (it.text || '').split('\n').reduce((a, t) => Math.max(a, width(t, it, it.size)), 10)
    w = Math.max(15, widest + 3 + (it.list ? it.size * 1.18 : 0))
  }
  const { lines, lh } = fitText({ ...it, w })
  return { ...it, w, h: Math.max(lh, lines.length * lh) }
}
export function textStyleChange(it: Item, p: Partial<Item>): Item {
  const next = { ...it, ...p }
  if (p.size) next.size = clamp(p.size, 6, 460)
  if (it.type === 'text' && (p.size || p.font || p.weight || p.list !== undefined || p.text !== undefined))
    return resizeText(next)
  return next
}
