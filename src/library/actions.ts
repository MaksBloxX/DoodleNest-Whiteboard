import {
  type LibraryData,
  type LibraryItem,
  type Page,
  type Pt,
  type View,
  type Item,
  cloneItems,
  copyPage,
  id,
  newPage,
  clamp,
} from '../model'
import { bounds, center, itemBounds, overlap } from '../geometry'
import { active, addPage, commit, get, updateBook, set, toast } from '../store'
import { type Entry, type EntryKind, catalog } from './catalog'
import { parsePage } from '../imports'
import { download, safeName } from '../files'
import { fromExcalidraw } from '../exchange'
import { recolor } from './kit'
import { iconById } from '../icons/catalog'

export const empty: LibraryData = { personal: [], favorites: [], recent: [] }
export const currentLib = () => get().book.library || empty
export function updateLib(change: Partial<LibraryData>) {
  updateBook({ library: { ...currentLib(), ...change } })
}
export function toggleFavorite(key: string) {
  const { favorites } = currentLib()
  updateLib({ favorites: favorites.includes(key) ? favorites.filter((k) => k !== key) : [key, ...favorites] })
}
function remember(key: string) {
  updateLib({ recent: [key, ...currentLib().recent.filter((k) => k !== key)].slice(0, 30) })
}
export function personalEntry(entry: LibraryItem): Entry {
  return {
    key: entry.key,
    kind: entry.kind,
    title: entry.page.name,
    category: entry.kind === 'block' ? 'Block' : 'Template',
    keywords: 'my library custom saved',
    about:
      entry.kind === 'block'
        ? 'Add a fresh, grouped copy to any canvas.'
        : 'Start a new page or add the drawing to an existing canvas.',
    custom: true,
    getPage: () => entry.page,
  }
}
export function savePersonal(source: Page, name: string, kind: EntryKind, selection: Item[]) {
  const saved = kind === 'page' ? copyPage(source) : newPage(name, cloneItems(selection))
  saved.view = undefined
  saved.notes = []
  saved.name = name.trim()
  const own = { key: 'local-' + id(), kind, page: saved }
  updateLib({ personal: [own, ...currentLib().personal] })
  return own
}
export function renameItem(key: string, name: string) {
  if (name.trim())
    updateLib({
      personal: currentLib().personal.map((t) =>
        t.key === key ? { ...t, page: { ...t.page, name: name.trim() } } : t,
      ),
    })
}
export function deleteItem(key: string) {
  const lib = currentLib()
  updateLib({
    personal: lib.personal.filter((t) => t.key !== key),
    recent: lib.recent.filter((k) => k !== key),
    favorites: lib.favorites.filter((k) => k !== key),
  })
}

// Prefer a visible gap, trying the center first. If the board fills the view,
// add the selection beside the drawing and pan just far enough to reveal it.
function freeSpot(w: number, h: number): { at: Pt; view?: View } {
  const state = get(),
    s = state.stage,
    v = state.view,
    z = v.z,
    ext = active(state).items.map(itemBounds)
  const compact = innerWidth < 940
  const reservedTop = s.h < 500 ? 120 : 157,
    reservedBottom = compact ? 130 : 87
  const shiftY = (reservedTop - reservedBottom) / (2 * z)
  const sx = Math.max(0, (s.w - 88) / z - w) / 2,
    sy = Math.max(0, (s.h - reservedTop - reservedBottom) / z - h) / 2
  const a = v.x,
    b = v.y + shiftY,
    pad = 18 / z
  const points: Pt[] = []
  for (const u of [0, -0.54, 0.54, -1, 1])
    for (const k of [0, 0.54, -0.54, 1, -1]) points.push({ x: a + sx * u, y: b + sy * k })
  points.sort((p, q) => Math.hypot(p.x - a, p.y - b) - Math.hypot(q.x - a, q.y - b))
  const room = ({ x, y }: Pt) =>
    !ext.some((r) =>
      overlap(r, { x: x - w * 0.5 - pad, y: y - h * 0.5 - pad, w: w + pad * 2, h: h + pad * 2 }),
    )
  const space = points.find(room)
  if (space) return { at: space }
  const all = bounds(active(state).items)
  // Check neighboring gaps before using the outside of a very large scene.
  const next: Pt[] = [
    { x: all.x + all.w + pad * 2 + w / 2, y: b },
    { x: a, y: all.y + all.h + pad * 2 + h / 2 },
  ]
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ]) {
    for (const f of [1, 1.45, 1.9])
      next.push({ x: a + dx * (sx + 0.65 * w) * f, y: b + dy * (sy + 0.65 * h) * f })
  }
  next.sort(
    (p, q) => Math.hypot((p.x - a) / s.w, (p.y - b) / s.h) - Math.hypot((q.x - a) / s.w, (q.y - b) / s.h),
  )
  const found = next.find(room) || next[next.length - 1]
  return {
    at: found,
    view: { z, x: clamp(a, found.x - sx, found.x + sx), y: clamp(b, found.y - sy, found.y + sy) - shiftY },
  }
}
export function applyLayout(p: Page, kind: EntryKind, palette: number, asPage: boolean, key?: string) {
  if (key) remember(key)
  const items = recolor(p.items, palette)
  if (asPage) {
    addPage({ ...p, view: undefined, items })
    return
  }
  const natural = key?.startsWith('local-') ? clamp(get().view.z, 0.55, 1.4) : 1
  placeDrawing(items, kind === 'block', natural)
}
// Shared by templates, blocks and icon selections. Everything inserted by a
// single action shares one undo record, including an automatic camera change.
export function placeDrawing(items:Item[],block=false,natural=1,message?:string){
  if (!items.length) return
  const { stage, view } = get()
  const b = bounds(items),
    c = center(b)
  const maxHeight = Math.max(90, stage.h - (stage.h < 500 ? 195 : innerWidth < 940 ? 287 : 244))
  const scale = clamp(Math.min(natural, (stage.w - 72) / b.w, maxHeight / b.h) / view.z, 0.002, 50)
  const base = active(get()),
    { at, view: moveTo } = freeSpot(b.w * scale, b.h * scale),
    group = block && items.length > 1 ? id() : null
  const copies = cloneItems(items).map((it) => ({
    ...it,
    group: group || it.group,
    x: at.x + (it.x - c.x) * scale,
    y: at.y + (it.y - c.y) * scale,
    w: it.w * scale,
    h: it.h * scale,
    sw: it.type === 'marker' ? it.sw : it.sw * scale,
    size: it.size * scale,
    bend: it.bend ? it.bend * scale : undefined,
  }))
  set({
    tool: 'select',
    menu: null,
    dialog: null,
    sidebar: get().sidebar && innerWidth >= 940,
    notes: innerWidth >= 940 && get().notes,
  })
  commit(
    [...base.items, ...copies],
    copies.map((it) => it.id),
    moveTo,
  )
  toast(message || (block ? 'Block added · Drag to move' : 'Added to this page · Drag to move'))
}
export function downloadLibrary() {
  const lib = currentLib()
  const doc = { version: 1, format: 'inkflow-library', favorites: lib.favorites, iconFavorites:lib.iconFavorites, personal: lib.personal }
  download(
    new Blob([JSON.stringify(doc)], { type: 'application/json' }),
    safeName(get().book.name) + ' - Library.inklib',
  )
}
export type Incoming = {
  name: string
  entries: LibraryItem[]
  favorites: string[]
  iconFavorites:string[]
  skipped: number
  external: boolean
}
export function addCollection(pack: Incoming) {
  const base = currentLib()
  updateLib({
    personal: [...pack.entries, ...base.personal],
    favorites: [...new Set([...base.favorites, ...pack.favorites])],
    iconFavorites: [...new Set([...(base.iconFavorites || []), ...pack.iconFavorites])],
  })
}
// Only import a local file chosen by the user. No third-party symbol sets are
// bundled, fetched or requested. Strip side notes, links, scripts and embeds.
export async function readCollection(file: File): Promise<Incoming> {
  if (file.size > 30_000_000) throw new Error('Choose a library smaller than 30 MB.')
  const doc = JSON.parse(await file.text())
  const name = file.name.replace(/\.[^.]+$/, '')
  const entries: LibraryItem[] = [],
    favorites: string[] = []
  const local = doc?.format === 'inkflow-library' && doc.version === 1
  const ext = doc?.type === 'excalidrawlib'
  const collection = local ? doc.personal : ext ? doc.libraryItems || doc.library : null
  if (!Array.isArray(collection)) throw new Error('Choose an .inklib or .excalidrawlib library.')
  if (collection.length > 1500) throw new Error('Choose a smaller library (up to 1,500 items).')
  const wanted = new Set<unknown>(local && Array.isArray(doc.favorites) ? doc.favorites : [])
  let skipped = 0,
    slice = performance.now()
  for (const [i, item] of collection.entries()) {
    // Yield between batches for larger local collections.
    if (performance.now() - slice > 12) {
      await new Promise((resolve) => setTimeout(resolve, 0))
      slice = performance.now()
    }
    try {
      const key = 'local-' + id(),
        kind = local && item.kind === 'page' ? 'page' : 'block'
      const title = (typeof item.name === 'string' && item.name.trim()) || name + ' ' + (i + 1)
      const p = local
        ? parsePage(item.page)
        : fromExcalidraw({ elements: Array.isArray(item) ? item : item.elements, files: doc.files }, title)
            .page
      if (!p.items.length) {
        skipped++
        continue
      }
      p.notes = []
      entries.push({ key, kind, page: p })
      if (wanted.has(item.key)) favorites.push(key)
    } catch {
      skipped++
    }
  }
  for (const e of catalog) if (wanted.has(e.key)) favorites.push(e.key)
  const iconFavorites=local && Array.isArray(doc.iconFavorites) ? [...new Set<string>(doc.iconFavorites.filter((v: unknown)=>typeof v==='string' && iconById.has(v)))] : []
  if (!entries.length && !favorites.length && !iconFavorites.length)
    throw new Error('No supported drawing objects or favorites found.')
  return { name, entries, favorites, iconFavorites, skipped, external: ext }
}
