import type { Font } from './fonts'
export type Pt = { x: number; y: number }
export type Rect = Pt & { w: number; h: number }
export type View = Pt & { z: number }
export type StageSize = { w: number; h: number }
export type Binding = { id: string; u: number; v: number }
export const stamps = [
  'rocket',
  'target',
  'people',
  'bolt',
  'flag',
  'heart',
  'smile',
  'star',
  'idea',
  'sun',
  'planet',
  'coffee',
  'check',
  'flower',
  'rainbow',
  'sparkles',
  'swirl',
  'pencil',
  'pin',
  'tape',
  'rays',
  'underline',
] as const
export type Stamp = (typeof stamps)[number]
export const kinds = [
  'rect',
  'ellipse',
  'diamond',
  'triangle',
  'hexagon',
  'cloud',
  'line',
  'arrow',
  'pen',
  'marker',
  'text',
  'sticky',
  'image',
  'sticker',
  'icon',
] as const
export type Kind = (typeof kinds)[number]
export type Tool = Kind | 'select' | 'hand' | 'eraser' | 'laser'
export type LineStyle = 'sketch' | 'solid' | 'dashed'
export type Grid = 'dots' | 'squares' | 'lines' | 'blank'
export type Paint = {
  color: string
  fill: string
  sw: number
  lineStyle: LineStyle
  round: boolean
  font: Font
  size: number
  weight: number
  align: 'left' | 'center' | 'right'
  opacity: number
}
export type Item = Rect &
  Paint & {
    id: string
    type: Kind
    angle: number
    seed: number
    text?: string
    list?: 'checks' | 'dots'
    checked?: number[]
    leading?: number
    stamp?: Stamp
    icon?: string
    decor?: 'underline' | 'tape' | 'smiley' | 'tapedSmile'
    group?: string
    src?: string
    path?: string
    pw?: number
    ph?: number
    flipX?: boolean
    flipY?: boolean
    bend?: number
    from?: Binding
    to?: Binding
    auto?: boolean
  }
export type Note = { id: string; title: string; text: string; updated: number }
export type Page = {
  id: string
  name: string
  items: Item[]
  notes: Note[]
  grid: Grid
  paper: string
  view?: View
}
export type LibraryItem = { key: string; kind: 'page' | 'block'; page: Page }
export type LibraryData = {
  favorites: string[]
  recent: string[]
  personal: LibraryItem[]
  iconFavorites?: string[]
  recentIcons?: string[]
  showIconLabels?: boolean
}
export type Book = {
  library?: LibraryData
  version: 1
  name: string
  active: string
  pages: Page[]
  prefs: {
    snap: boolean
    pinTool: boolean
    showHints: boolean
    wheel: 'zoom' | 'pan'
    smartArrows: boolean
    grid: Grid
  }
}
export const INK = '#202127'
export const PAPER = '#fdfdfe'
export const STICKY = '#ffed91'
export const COLORS = [
  INK,
  '#626575',
  '#c6c8d6',
  '#ffffff',
  '#694ce1',
  '#3d77ea',
  '#2596af',
  '#27a777',
  '#ed513f',
  '#f09827',
  '#f7cb26',
  '#e05388',
]
export const FILLS = [
  'transparent',
  '#ffffff',
  '#ececf1',
  '#353740',
  '#d8caff',
  '#c2ddff',
  '#bdeff3',
  '#b8f0d8',
  '#ffcedc',
  '#ffd3ae',
  '#ffeb99',
  '#ebcdfd',
]
export const PAPERS = [PAPER, '#fcf9f1', '#f2f7ff', '#f5f1fc', '#f1f9f4', '#fcf2f4']
export const initialPaint: Paint = {
  color: INK,
  fill: 'transparent',
  sw: 2.4,
  lineStyle: 'sketch',
  round: true,
  font: 'ink',
  size: 24,
  weight: 460,
  align: 'center',
  opacity: 1,
}
export const id = () => {
  const data = crypto.getRandomValues(new Uint32Array(2))
  return data[0].toString(36) + data[1].toString(36)
}
export const newItem = (
  type: Kind,
  x: number,
  y: number,
  w: number,
  h: number,
  fields: Partial<Item> = {},
): Item => ({
  ...initialPaint,
  id: id(),
  seed: Math.floor(Math.random() * 100000) + 1,
  type,
  x,
  y,
  w,
  h,
  angle: 0,
  ...fields,
})
export const newNote = (title = '', text = ''): Note => ({ id: id(), title, text, updated: Date.now() })
export const newPage = (name: string, items: Item[] = [], notes: Note[] = []): Page => ({
  id: id(),
  name,
  items,
  notes,
  grid: 'dots',
  paper: PAPER,
})
export const isShape = (kind: string) =>
  ['rect', 'ellipse', 'diamond', 'triangle', 'hexagon', 'cloud'].includes(kind)
export const isLine = (kind: string) => kind === 'arrow' || kind === 'line'
export const isPen = (kind: string) => kind === 'pen' || kind === 'marker'
export const isTextual = (kind: string) => kind === 'sticky' || kind === 'text' || kind === 'icon' || isShape(kind)
export const isDrawable = (kind: string) => isTextual(kind) || isLine(kind) || isPen(kind)
export const clamp = (a: number, min: number, max: number) => Math.min(max, Math.max(min, a))
export const short = (a: number) => Math.round(a * 100) / 100
export function cloneItems(items: Item[], dx = 0, dy = 0): Item[] {
  const ids = new Map(items.map((it) => [it.id, id()]))
  const groups = new Map<string, string>()
  function link(b?: Binding) {
    return b && ids.has(b.id) ? { ...b, id: ids.get(b.id)! } : undefined
  }
  return items.map((it) => {
    if (it.group && !groups.has(it.group)) groups.set(it.group, id())
    return {
      ...it,
      id: ids.get(it.id)!,
      x: it.x + dx,
      y: it.y + dy,
      group: it.group ? groups.get(it.group) : undefined,
      from: link(it.from),
      to: link(it.to),
    }
  })
}
export function copyPage(pg: Page): Page {
  return { ...pg, id: id(), items: cloneItems(pg.items), notes: pg.notes.map((n) => ({ ...n, id: id() })) }
}
export function expandGroups(items: Item[], ids: string[]) {
  const all = new Set(ids),
    groups = new Set(items.flatMap((i) => (all.has(i.id) && i.group ? [i.group] : [])))
  if (groups.size) for (const i of items) if (i.group && groups.has(i.group)) all.add(i.id)
  return [...all]
}
