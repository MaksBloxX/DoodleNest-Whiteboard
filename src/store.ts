import { create } from 'zustand'
import { atZoom, bounds, center, fitView, followLinks, moveItems, offset } from './geometry'
import {
  cloneItems,
  copyPage,
  id,
  initialPaint,
  isTextual,
  newItem,
  newPage,
  type Book,
  type Item,
  type Page,
  type Paint,
  type Pt,
  type Rect,
  type StageSize,
  type Stamp,
  type Tool,
  type View,
  STICKY,
} from './model'
import { stampRatios } from './art'
import { responsiveExample, starterBook } from './templates'
import { writeBook } from './storage'
import { resizeText, textStyleChange } from './lettering'

export type MenuName =
  | 'file'
  | 'page'
  | 'more'
  | 'stamps'
  | 'grid'
  | 'zoom'
  | 'stroke'
  | 'fill'
  | 'color'
  | 'type'
  | 'actions'
  | 'context'
  | 'options'
  | 'note'
  | 'arrange'
export type MenuState = {
  name: MenuName
  anchor: Rect
  align: 'start' | 'end' | 'center'
  up?: boolean
  target?: string
  point?: Pt
}
export type DialogName =
  | 'templates'
  | 'icons'
  | 'share'
  | 'export'
  | 'settings'
  | 'help'
  | 'delete'
  | 'rename'
  | 'clear'
  | 'search'
  | 'deleteNote'
  | 'import'
  | 'save'
export type Dialog = { name: DialogName; target?: string; file?: File }
export type EditState = { item: Item; fresh: boolean; selectAll: boolean; repeat?: Tool }
type Toast = { message: string; action?: { label: string; run: () => void } }
type Saved = 'saved' | 'saving' | 'session'
export type BoardState = {
  book: Book
  saved: Saved
  stage: StageSize
  view: View
  fixedView: boolean
  selected: string[]
  tool: Tool
  paint: Paint
  stickyFill: string
  markerColor: string
  sidebar: boolean
  notes: boolean
  noteId: string
  focus: boolean
  edit: EditState | null
  menu: MenuState | null
  dialog: Dialog | null
  toast: Toast | null
  canUndo: boolean
  canRedo: boolean
  importPages?: Page[]
  importNote?: string
  dragging: boolean
}
const first = starterBook()
export const useApp = create<BoardState>(() => ({
  book: first,
  saved: 'saved',
  stage: { w: 0, h: 0 },
  view: { x: 0, y: 0, z: 1 },
  fixedView: false,
  tool: 'select',
  paint: initialPaint,
  stickyFill: STICKY,
  markerColor: '#ffda2e',
  selected: [],
  sidebar: window.innerWidth >= 940,
  notes: false,
  noteId: '',
  focus: false,
  edit: null,
  menu: null,
  dialog: null,
  toast: null,
  canUndo: false,
  canRedo: false,
  dragging: false,
}))
export const get = useApp.getState
export const set = useApp.setState
export const active = (s: BoardState) => s.book.pages.find((p) => p.id === s.book.active) || s.book.pages[0]
export const page = () => active(get())
export const selectedItems = () => {
  const ids = new Set(get().selected)
  return page().items.filter((it) => ids.has(it.id))
}
const remembered = new Map<string, View>()
let timer: number | undefined,
  version = 0,
  dirty = false
export function startStore(book: Book | undefined, available: boolean) {
  if (book) set({ book: { ...book, prefs: { ...first.prefs, ...book.prefs } } })
  if (!available) set({ saved: 'session' })
  const p = page()
  if (p.view) set({ view: p.view, fixedView: true })
  useApp.subscribe((s, prev) => {
    if (s.book === prev.book) return
    dirty = true
    version++
    if (s.saved === 'saved') set({ saved: 'saving' })
    clearTimeout(timer)
    timer = window.setTimeout(saveNow, 260)
  })
  const flush = () => {
    document.querySelector<HTMLTextAreaElement>('.canvas-edit')?.blur()
    if (dirty) void saveNow()
  }
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush()
  })
}
export async function saveNow() {
  const requested = version
  clearTimeout(timer)
  const ok = await writeBook(get().book)
  if (requested === version) {
    dirty = !ok
    set({ saved: ok ? 'saved' : 'session' })
  }
  return ok
}
let toastTime = 0
export function toast(message: string, action?: Toast['action']) {
  clearTimeout(toastTime)
  set({ toast: { message, action } })
  toastTime = window.setTimeout(() => set({ toast: null }), action ? 5600 : 2450)
}
export function setMenu(
  name: MenuName,
  el: HTMLElement,
  align: MenuState['align'] = 'center',
  target?: string,
  up = false,
) {
  const m = get().menu
  const { x, y, width: w, height: h } = el.getBoundingClientRect()
  set({
    menu:
      m?.name === name && m.target === target ? null : { name, align, target, anchor: { x, y, w, h }, up },
  })
}
export function openDialog(name: DialogName, target?: string, file?: File) {
  set({ dialog: { name, target, file }, menu: null, toast: null })
}
export function dismiss() {
  set({ menu: null, dialog: null })
}
export function toggleSidebar() {
  set((s) => ({ sidebar: !s.sidebar, menu: null, notes: window.innerWidth < 940 ? false : s.notes }))
}
export function toggleNotes() {
  set((s) => ({ notes: !s.notes, menu: null, sidebar: window.innerWidth < 940 ? false : s.sidebar }))
}
export function updateBook(update: Partial<Book>) {
  set((s) => ({ book: { ...s.book, ...update } }))
}
export function preferences(update: Partial<Book['prefs']>) {
  updateBook({ prefs: { ...get().book.prefs, ...update } })
}
function patch(book: Book, pid: string, update: Partial<Page>) {
  return { ...book, pages: book.pages.map((p) => (p.id === pid ? { ...p, ...update } : p)) }
}
export function updatePage(update: Partial<Page>, pid = page().id) {
  set((s) => ({ book: patch(s.book, pid, update) }))
}
export function select(ids: string[]) {
  set({ selected: ids, menu: null })
}
export function pick(tool: Tool) {
  set({ tool, menu: null, selected: [], edit: null })
}
export function selectAll() {
  select(page().items.map((it) => it.id))
  set({ tool: 'select' })
}
export function setStageSize(stage: StageSize) {
  const s = get(),
    p = active(s)
  if (stage.w === s.stage.w && stage.h === s.stage.h) return
  const items =
    s.fixedView || s.edit || s.dragging || s.selected.length ? p.items : responsiveExample(p.items)
  const view = s.fixedView ? s.view : fitView(items, stage, true)
  const book = items === p.items ? s.book : patch(s.book, p.id, { items })
  set({ stage, view, book })
}
export function camera(v: View, fixed = true) {
  if (fixed) remembered.set(page().id, v)
  else remembered.delete(page().id)
  set({ view: v, fixedView: fixed })
}
export function changeZoom(z: number, at?: Pt) {
  const { stage, view } = get()
  camera(atZoom(z, view, at || { x: stage.w / 2, y: stage.h / 2 }, stage))
}
export function zoomStep(dir: 1 | -1) {
  const v = get().view.z
  const levels = [
    0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.33, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5,
    6, 8, 10, 12,
  ]
  changeZoom(
    dir === 1
      ? levels.find((l) => l > v + 0.001) || 12
      : [...levels].reverse().find((l) => l < v - 0.001) || 0.02,
  )
}
export function zoomFit(sel = false) {
  const els = sel && get().selected.length ? selectedItems() : page().items
  camera(fitView(els, get().stage), true)
  set({ menu: null })
}
export function focusItem(it: Item) {
  const s = get(),
    b = bounds([it])
  camera({ ...center(b), z: Math.max(0.04, Math.min(1.4, (s.stage.h - 180) / b.h, (s.stage.w - 90) / b.w)) })
  select([it.id])
  set({ tool: 'select', dialog: null })
}
// History stores immutable, shared item references. Only the changed objects
// are allocated; a pointer stroke, eraser sweep or group drag is one action.
// Only actions that move the camera themselves restore its position on undo.
// Regular drawing and erasing should never reset a user's current zoom or pan.
type Snapshot = { items: Item[]; selected: string[]; view?: View }
type History = { past: Snapshot[]; future: Snapshot[] }
const histories = new Map<string, History>()
function historyFor(pid: string) {
  if (!histories.has(pid)) histories.set(pid, { past: [], future: [] })
  return histories.get(pid)!
}
function historyFlags(pid: string) {
  const h = historyFor(pid)
  return { canUndo: !!h.past.length, canRedo: !!h.future.length }
}
export function commit(items: Item[], selection?: string[], moveTo?: View) {
  const s = get(),
    p = active(s),
    h = historyFor(p.id)
  const view = moveTo || s.view
  if (moveTo) remembered.set(p.id, view)
  h.past.push({ items: p.items, selected: s.selected, view: moveTo ? s.view : undefined })
  if (h.past.length > 100) h.past.shift()
  h.future = []
  const updated = followLinks(items)
  const currentIds = new Set(items.map((it) => it.id))
  const selected = (selection || s.selected).filter((k) => currentIds.has(k))
  set({
    view,
    book: patch(s.book, p.id, { items: updated, view }),
    fixedView: true,
    ...historyFlags(p.id),
    selected,
    menu: null,
    edit: null,
  })
}
export function travel(dir: 'undo' | 'redo') {
  const s = get(),
    p = active(s),
    h = historyFor(p.id)
  const next = (dir === 'undo' ? h.past : h.future).pop()
  if (!next) return
  ;(dir === 'undo' ? h.future : h.past).push({
    items: p.items,
    selected: s.selected,
    view: next.view ? s.view : undefined,
  })
  if (next.view) remembered.set(p.id, next.view)
  const allowed = new Set(next.items.map((i) => i.id))
  set({
    view: next.view || s.view,
    book: patch(s.book, p.id, { items: next.items, view: next.view || p.view }),
    selected: s.tool === 'select' ? next.selected.filter((k) => allowed.has(k)) : [],
    edit: null,
    menu: null,
    ...historyFlags(p.id),
  })
}
function switchTo(p: Page, book: Book) {
  const view = remembered.get(p.id) || p.view
  set({
    book: { ...book, active: p.id },
    ...historyFlags(p.id),
    selected: [],
    edit: null,
    menu: null,
    dialog: null,
    tool: 'select',
    noteId: '',
    dragging: false,
    fixedView: !!view,
    view: view || fitView(p.items, get().stage, true),
    sidebar: get().sidebar && window.innerWidth >= 940,
  })
}
export function goPage(pid: string) {
  const s = get(),
    p = s.book.pages.find((p) => p.id === pid)
  if (p) switchTo(p, s.book)
}
export function uniqueName(start: string) {
  const names = new Set(get().book.pages.map((p) => p.name))
  let nam = start,
    k = 2
  while (names.has(nam)) nam = start + ' ' + k++
  return nam
}
export function addPage(template?: Page) {
  const { book } = get()
  const p = template ? copyPage(template) : newPage(uniqueName(`Page ${book.pages.length + 1}`))
  if (template) p.name = uniqueName(p.name)
  else p.grid = book.prefs.grid
  switchTo(p, { ...book, pages: [...book.pages, p] })
  set({ notes: false })
  if (template) toast('Added “' + p.name + '” as a new page')
}
export function includePages(incoming: Page[]) {
  if (!incoming.length) return
  const { book } = get(),
    added = incoming.map(copyPage)
  switchTo(added[0], { ...book, pages: [...book.pages, ...added] })
  set({ importPages: undefined, notes: false })
  toast(`${added.length} ${added.length === 1 ? 'page' : 'pages'} added to your notebook`)
}
export function duplicatePage(pid: string) {
  const { book } = get(),
    pages = [...book.pages],
    k = pages.findIndex((p) => p.id === pid)
  if (k < 0) return
  const copy = copyPage(pages[k])
  copy.name = uniqueName(copy.name + ' copy')
  pages.splice(k + 1, 0, copy)
  switchTo(copy, { ...book, pages })
}
export function removePage(pid: string) {
  const { book } = get(),
    pages = [...book.pages],
    k = pages.findIndex((p) => p.id === pid)
  if (k < 0) return
  const [removed] = pages.splice(k, 1)
  if (!pages.length) pages.push(newPage('Page 1'))
  switchTo(pid === book.active ? pages[k] || pages[k - 1] : page(), { ...book, pages })
  toast('Page deleted', {
    label: 'Undo',
    run: () => {
      const current = get().book
      const next = [...current.pages]
      next.splice(k, 0, removed)
      switchTo(removed, { ...current, pages: next })
    },
  })
}
export function movePage(pid: string, to: number) {
  const pages = [...get().book.pages],
    k = pages.findIndex((p) => p.id === pid)
  if (k >= 0 && k !== to) {
    const [p] = pages.splice(k, 1)
    pages.splice(to, 0, p)
    updateBook({ pages })
  }
  set({ menu: null })
}
export function startEdit(item: Item, fresh = false, selectAll = false) {
  if (!isTextual(item.type)) return
  const repeat =
    fresh && get().book.prefs.pinTool && (get().tool === 'text' || get().tool === 'sticky')
      ? get().tool
      : undefined
  set({ edit: { item, fresh, selectAll, repeat }, menu: null, selected: [], tool: 'select' })
}
export function endEdit(edit: EditState, value: string) {
  if (edit !== get().edit) return
  const { item, fresh } = edit
  set({ edit: null, tool: edit.repeat || 'select' })
  const text = value.trimEnd()
  if ((!fresh && text === item.text) || (!text && fresh && item.type === 'text')) return
  const updated = resizeText({ ...item, text })
  let list = fresh ? [...page().items, updated] : page().items.map((it) => (it.id === item.id ? updated : it))
  if (!text && item.type === 'text') list = list.filter((it) => it.id !== item.id)
  commit(list, [])
}
export function paintFor(kind: Tool): Paint {
  const { paint, stickyFill, markerColor } = get()
  if (kind === 'sticky') return { ...paint, fill: stickyFill }
  if (kind === 'marker') return { ...paint, color: markerColor }
  if (kind === 'text') return { ...paint, align: 'left' }
  return paint
}
export function applyPaint(field: Partial<Item>, stay = false) {
  const s = get()
  if (s.selected.length) {
    const ids = new Set(s.selected)
    commit(page().items.map((it) => (ids.has(it.id) ? textStyleChange(it, field) : it)))
  } else {
    const patch = { ...field }
    if (s.tool === 'sticky' && field.fill) {
      set({ stickyFill: field.fill })
      delete patch.fill
    }
    if (s.tool === 'marker' && field.color) {
      set({ markerColor: field.color })
      delete patch.color
    }
    set({ paint: { ...s.paint, ...patch }, menu: null })
  }
  if (stay) set({ menu: s.menu })
}
export function toggleCheck(i: Item, k: number) {
  const checked = new Set(i.checked)
  if (checked.has(k)) checked.delete(k)
  else checked.add(k)
  commit(
    page().items.map((it) => (it.id === i.id ? { ...i, checked: [...checked] } : it)),
    [],
  )
}
export function removeSelection() {
  const ids = new Set(get().selected)
  if (!ids.size) return
  commit(
    page().items.filter((it) => !ids.has(it.id)),
    [],
  )
}
export function duplicateItems(items = selectedItems(), at?: Pt) {
  if (!items.length) return
  const c = center(bounds(items)),
    z = get().view.z
  const target = at || offset(c, { x: 24 / z, y: 24 / z })
  const copied = cloneItems(items, target.x - c.x, target.y - c.y)
  commit(
    [...page().items, ...copied],
    copied.map((i) => i.id),
  )
  set({ tool: 'select' })
}
export function groupItems(ungroup = false) {
  const group = ungroup ? undefined : id(),
    ids = new Set(get().selected)
  if (!ids.size) return
  commit(page().items.map((it) => (ids.has(it.id) ? { ...it, group } : it)))
}
export function reorder(front: boolean) {
  const ids = new Set(get().selected),
    list = page().items
  const a = list.filter((it) => ids.has(it.id)),
    b = list.filter((it) => !ids.has(it.id))
  commit(front ? [...b, ...a] : [...a, ...b])
}
export function nudge(dx: number, dy: number) {
  const ids = new Set(get().selected)
  if (!ids.size) return
  commit(moveItems(page().items, ids, dx, dy))
}
export type Alignment = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom'
export function alignItems(dir: Alignment) {
  const selected = selectedItems(),
    ids = new Set(get().selected),
    b = bounds(selected)
  if (selected.length < 2) return
  commit(
    page().items.map((it) => {
      if (!ids.has(it.id)) return it
      const r = bounds([it])
      let dx = 0,
        dy = 0
      if (dir === 'left') dx = b.x - r.x
      if (dir === 'right') dx = b.x + b.w - r.w - r.x
      if (dir === 'hcenter') dx = center(b).x - center(r).x
      if (dir === 'top') dy = b.y - r.y
      if (dir === 'bottom') dy = b.y + b.h - r.h - r.y
      if (dir === 'vcenter') dy = center(b).y - center(r).y
      return { ...it, x: it.x + dx, y: it.y + dy }
    }),
  )
}
export function insertItem(it: Item) {
  commit([...page().items, it], [it.id])
  set({ tool: 'select', menu: null })
}
export function addSticker(name: Stamp, at?: Pt) {
  const { view } = get(),
    p = at || view,
    w = 128 / view.z,
    h = w / (stampRatios[name] || 1)
  insertItem(newItem('sticker', p.x - w / 2, p.y - h / 2, w, h, { stamp: name }))
}
export function placeText(text: string, pt?: Pt) {
  const p = pt || get().view
  const item = resizeText(
    newItem('text', 0, 0, 360, 52, { ...paintFor('text'), auto: text.length < 34, text }),
  )
  insertItem({ ...item, x: p.x - item.w / 2, y: p.y - item.h / 2 })
}
