import React, { useEffect, useLayoutEffect, useRef, useMemo, useState } from 'react'
import {
  get,
  set,
  useApp,
  active,
  page,
  setStageSize,
  select,
  commit,
  camera,
  toggleCheck,
  startEdit,
  selectedItems,
} from './store'
import { Drawing, Shape } from './scene'
import {
  type Grid,
  type View,
  type StageSize,
  type Pt,
  type Rect,
  cloneItems,
  isTextual,
  isPen,
  expandGroups,
  clamp,
} from './model'
import { Toolbar, StyleBar, BottomControls } from './Tools'
import { length, delta, fromScreen, atZoom } from './geometry'
import { cellSize, draftAt, preview, fixedOffset, type Gesture, type Preview } from './gestures'
import { newLaser } from './strokes'
import { Selection, Marquee } from './Selection'
import { TextEditor } from './TextEditor'
import { addImage } from './files'
import { importFile } from './imports'

function gridStyle(grid: Grid, v: View, s: StageSize, color: string) {
  const x = s.w / 2 - v.x * v.z,
    y = s.h / 2 - v.y * v.z
  const spacing = cellSize(v.z) * v.z
  const dots = grid === 'dots',
    line = '#9195ab31'
  const backgroundImage = dots
    ? 'radial-gradient(circle at center, #bfc3d3 0px, #c2c4d392 .85px, transparent 1.1px)'
    : grid === 'blank'
      ? 'none'
      : `linear-gradient(to bottom,${line} 1px, transparent 1px)${grid === 'squares' ? `,linear-gradient(to right,${line} 1px,transparent 1px)` : ''}`
  return {
    backgroundColor: color,
    backgroundImage,
    backgroundSize: `${spacing}px ${spacing}px`,
    backgroundPosition: `${(x % spacing) - (dots ? spacing / 2 : 0)}px ${(y % spacing) - (dots ? spacing / 2 : 0)}px`,
  }
}
const erasercursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='21' height='21'%3E%3Ccircle cx='10.5' cy='10.5' r='8' fill='white' stroke='%23332e41' stroke-width='1.5'/%3E%3C/svg%3E") 10 10,crosshair`
const pencilcursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='19' height='19'%3E%3Cpath d='M1 18L3 12 13 2Q18 0 17 6L7 16Z' fill='white' stroke='%23191b20' stroke-linejoin='round' stroke-width='1.4'/%3E%3Cpath d='M1 18l3-6 3 4Z' fill='%23191b20'/%3E%3C/svg%3E") 1 18,crosshair`
const lasercursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='9' fill='%23f4464433'/%3E%3Ccircle cx='10' cy='10' r='5' fill='%23fb3438'/%3E%3C/svg%3E") 10 10,crosshair`
function hitId(el: Element) {
  return el.closest('[data-item]')?.getAttribute('data-item')
}
const mid = (a: Pt, b: Pt) => ({ x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 })
export function cancelGesture() {
  window.dispatchEvent(new Event('inkflow-cancel'))
}
// Separate the frequently changing pointer preview from the persistent notebook.
// At most one draft is rendered per animation frame; storage and history never
// run in the pointermove hot path.
function Surface() {
  const surface = useRef<HTMLDivElement>(null),
    laser = useRef<HTMLCanvasElement>(null),
    trail = useRef<ReturnType<typeof newLaser> | null>(null)
  const pg = useApp(active),
    stage = useApp((s) => s.stage),
    v = useApp((s) => s.view),
    tool = useApp((s) => s.tool),
    sel = useApp((s) => s.selected)
  const edit = useApp((s) => s.edit),
    dragging = useApp((s) => s.dragging)
  const [frame, showFrame] = useState<Preview>({}),
    [space, setSpace] = useState(false),
    [fileOver, setFileOver] = useState(false)
  const gesture = useRef<Gesture | null>(null),
    raf = useRef(0),
    wheelFrame = useRef(0),
    pendingView = useRef<View | null>(null)
  const surfacePos = useRef<Pt>({ x: 0, y: 0 }),
    taps = useRef<{ id?: string | null; time: number; pos: Pt } | null>(null)
  const fingers = useRef(new Map<number, Pt>()),
    pinch = useRef<{ distance: number; at: Pt; z: number } | null>(null)
  const liveTool = space ? 'hand' : tool
  const cursor =
    liveTool === 'hand'
      ? dragging
        ? 'grabbing'
        : 'grab'
      : liveTool === 'select'
        ? 'default'
        : liveTool === 'pen'
          ? pencilcursor
          : liveTool === 'text'
            ? 'text'
            : liveTool === 'eraser'
              ? erasercursor
              : liveTool === 'laser'
                ? lasercursor
                : 'crosshair'
  function measure() {
    const r = surface.current!.getBoundingClientRect()
    surfacePos.current = { x: r.left, y: r.top }
  }
  function screen(e: { clientX: number; clientY: number }) {
    return { x: e.clientX - surfacePos.current.x, y: e.clientY - surfacePos.current.y }
  }
  function takeView(view: View) {
    pendingView.current = view
    if (!wheelFrame.current) wheelFrame.current = requestAnimationFrame(flushView)
  }
  function flushView() {
    if (wheelFrame.current) cancelAnimationFrame(wheelFrame.current)
    wheelFrame.current = 0
    if (pendingView.current) {
      camera(pendingView.current)
      pendingView.current = null
    }
  }
  function stopFrame() {
    if (raf.current) cancelAnimationFrame(raf.current)
    raf.current = 0
  }
  function reset() {
    stopFrame()
    gesture.current = null
    showFrame({})
    set({ dragging: false })
  }
  function cancel() {
    const g = gesture.current
    if (g?.mode === 'pan') camera(g.view)
    reset()
    fingers.current.clear()
    pinch.current = null
    trail.current?.stop()
    taps.current = null
  }
  useEffect(() => {
    const target = surface.current!
    function key(e: KeyboardEvent) {
      if (
        e.code !== 'Space' ||
        e.repeat ||
        get().dialog ||
        get().edit ||
        (e.target as HTMLElement)?.closest('input, textarea, [contenteditable]')
      )
        return
      if (e.type === 'keydown') {
        e.preventDefault()
        setSpace(true)
      } else setSpace(false)
    }
    function blur() {
      setSpace(false)
      if (gesture.current) cancel()
    }
    function wheel(e: WheelEvent) {
      e.preventDefault()
      const s = get()
      if (gesture.current || s.edit || s.dialog) return
      if (s.menu) set({ menu: null })
      const view = pendingView.current || s.view
      const pinch = e.metaKey || e.ctrlKey
      const mode = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 250 : 1
      if (!pinch && (e.shiftKey || s.book.prefs.wheel === 'pan')) {
        takeView({
          ...view,
          x: view.x + ((e.shiftKey ? e.deltaY : e.deltaX) * mode) / view.z,
          y: view.y + ((e.shiftKey ? e.deltaX : e.deltaY) * mode) / view.z,
        })
      } else {
        measure()
        const delta = clamp(e.deltaY * mode * (pinch ? 0.005 : 0.0017), -0.6, 0.6)
        takeView(atZoom(view.z * Math.exp(-delta), view, screen(e), s.stage))
      }
    }
    target.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', blur)
    window.addEventListener('inkflow-cancel', cancel)
    return () => {
      target.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', blur)
      window.removeEventListener('inkflow-cancel', cancel)
      stopFrame()
      cancelAnimationFrame(wheelFrame.current)
      trail.current?.stop()
    }
  }, [])
  function handleErase(g: Gesture, prev: Pt, next: Pt) {
    const steps = clamp(Math.ceil(length(prev, next) / 6), 1, 24)
    for (let i = 1; i <= steps; i++) {
      const x = surfacePos.current.x + prev.x + ((next.x - prev.x) * i) / steps,
        y = surfacePos.current.y + prev.y + ((next.y - prev.y) * i) / steps
      const ent = document.elementFromPoint(x, y)
      if (ent) {
        const id = hitId(ent)
        if (id) g.erased.add(id)
      }
    }
  }
  function pointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 && e.button !== 1 && e.button !== 5) return
    if (e.pointerType === 'mouse' && e.ctrlKey && /Mac|iPhone|iPad/.test(navigator.platform)) return
    e.preventDefault()
    const root = e.currentTarget,
      target = e.target as Element
    let tid = hitId(target)
    if (get().edit) {
      const old = get().edit!.item.id
      ;(document.activeElement as HTMLElement)?.blur()
      if (!tid || tid === old) {
        taps.current = null
        return
      }
    } else if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if (get().menu) set({ menu: null })
    flushView()
    measure()
    const start = screen(e)
    if (e.pointerType === 'touch') {
      fingers.current.set(e.pointerId, start)
      if (fingers.current.size >= 2) {
        root.setPointerCapture(e.pointerId)
        if (fingers.current.size > 2) return
        const [a, b] = [...fingers.current.values()]
        reset()
        const v = get().view
        pinch.current = {
          distance: Math.max(2, length(a, b)),
          at: fromScreen(mid(a, b), v, get().stage),
          z: v.z,
        }
        taps.current = null
        set({ dragging: true })
        return
      }
    }
    if (gesture.current) return
    const state = get(),
      view = state.view
    const p = active(state),
      origin = fromScreen(start, view, state.stage)
    const hit = tid ? p.items.find((it) => it.id === tid) : undefined
    const handle = target.closest('[data-handle]')?.getAttribute('data-handle')
    const activeTool = space || e.button === 1 ? 'hand' : e.button === 5 ? 'eraser' : state.tool
    const g: Gesture = {
      mode: 'pan',
      pg: p.id,
      tool: activeTool,
      pointer: e.pointerId,
      start,
      origin,
      pos: start,
      moving: false,
      view,
      item: hit,
      shift: e.shiftKey,
      alt: e.altKey,
      stylus: e.pointerType === 'pen',
      pageItems: p.items,
      originalSelection: selectedItems(),
      ids: new Set(state.selected),
      erased: new Set(),
      samples: [],
    }
    const last = taps.current,
      now = performance.now()
    const double = last && last.id === tid && now - last.time < 380 && length(last.pos, start) < 8
    taps.current = null
    if (activeTool === 'select') {
      if (handle && state.selected.length) {
        g.mode =
          handle === 'rotate' ? 'rotate' : ['bend', 'from', 'to'].includes(handle) ? 'anchor' : 'resize'
        g.handle = handle
        if (g.mode === 'resize') g.originOffset = fixedOffset(origin, g.originalSelection, handle)
      } else if (hit) {
        const check = target.closest('[data-check]')
        if (check && hit.list === 'checks' && !e.shiftKey) {
          toggleCheck(hit, Number(check.getAttribute('data-check')))
          return
        }
        if (double && isTextual(hit.type)) {
          startEdit(hit, false, true)
          return
        }
        taps.current = { id: tid, time: now, pos: start }
        const many = e.shiftKey || e.metaKey || e.ctrlKey
        const group = expandGroups(p.items, [hit.id])
        if (many) {
          const remove = g.ids.has(hit.id)
          group.forEach((id) => (remove ? g.ids.delete(id) : g.ids.add(id)))
          select([...g.ids])
          if (remove) return
        } else if (!g.ids.has(hit.id)) {
          g.ids = new Set(group)
          select(group)
        }
        g.mode = 'move'
        g.originalSelection = selectedItems()
        if (e.altKey) {
          const clones = cloneItems(g.originalSelection)
          g.pageItems = [...p.items, ...clones]
          g.originalSelection = clones
          g.ids = new Set(clones.map((it) => it.id))
        }
      } else {
        if (double && !e.shiftKey) {
          const item = draftAt(origin, 'text', view.z)
          startEdit({ ...item, y: item.y - item.size * 0.55, auto: true, w: 160, h: item.size * 1.3 }, true)
          return
        }
        taps.current = { id: tid, time: now, pos: start }
        if (!e.shiftKey) {
          g.ids.clear()
          select([])
        }
        g.mode = e.pointerType === 'touch' ? 'pan' : 'marquee'
      }
    } else if (activeTool === 'hand') {
      g.mode = 'pan'
      set({ dragging: true })
    } else if (activeTool === 'laser') {
      g.mode = 'laser'
      trail.current?.stop()
      trail.current = newLaser(laser.current!, state.stage)
      trail.current.point(start)
    } else if (activeTool === 'eraser') {
      g.mode = 'erase'
      if (tid) g.erased.add(tid)
      showFrame(preview(g, origin))
    } else if (activeTool === 'text' && hit && isTextual(hit.type)) {
      startEdit(hit, false, true)
      return
    } else {
      g.draft = draftAt(origin, activeTool, view.z)
      if (isPen(activeTool)) {
        g.mode = 'ink'
        g.samples.push([origin.x, origin.y, e.pressure || 0.5])
        showFrame(preview(g, origin))
      } else g.mode = 'make'
    }
    gesture.current = g
    root.setPointerCapture(e.pointerId)
  }
  function updateGesture(g: Gesture) {
    raf.current = 0
    if (gesture.current !== g) return
    if (g.mode === 'pan') {
      const d = delta(g.pos, g.start)
      camera({ x: g.view.x - d.x / g.view.z, y: g.view.y - d.y / g.view.z, z: g.view.z })
      return
    }
    const p = fromScreen(g.pos, g.view, get().stage)
    showFrame(preview(g, p))
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    if (fingers.current.has(e.pointerId)) fingers.current.set(e.pointerId, screen(e))
    if (pinch.current) {
      if (fingers.current.size < 2) return
      const [a, b] = [...fingers.current.values()]
      const { z, at, distance } = pinch.current,
        scale = clamp((z * length(a, b)) / distance, 0.02, 12),
        center = mid(a, b),
        stage = get().stage
      takeView({
        x: at.x - (center.x - stage.w / 2) / scale,
        y: at.y - (center.y - stage.h / 2) / scale,
        z: scale,
      })
      return
    }
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const prev = g.pos
    g.pos = screen(e)
    g.shift = e.shiftKey
    g.alt = e.altKey
    if (g.mode === 'laser') {
      trail.current?.point(g.pos)
      return
    }
    if (!g.moving) {
      if (!['erase', 'ink', 'pan'].includes(g.mode) && length(g.start, g.pos) < 3) return
      g.moving = true
      taps.current = null
      set({ dragging: true })
    }
    if (g.mode === 'ink') {
      const coalesced = e.nativeEvent.getCoalescedEvents?.(),
        events = coalesced?.length ? coalesced : [e.nativeEvent]
      const z = g.view.z,
        stage = get().stage
      for (const ev of events) {
        const p = fromScreen(screen(ev), g.view, stage),
          last = g.samples[g.samples.length - 1]
        if (Math.hypot(last[0] - p.x, last[1] - p.y) * z > 0.65)
          g.samples.push([p.x, p.y, ev.pressure || last[2]])
      }
    } else if (g.mode === 'erase') handleErase(g, prev, g.pos)
    if (!raf.current) raf.current = requestAnimationFrame(() => updateGesture(g))
  }
  function pointerUp(e: React.PointerEvent<HTMLDivElement>) {
    fingers.current.delete(e.pointerId)
    if (pinch.current) {
      if (!fingers.current.size) {
        pinch.current = null
        flushView()
        set({ dragging: false })
      }
      return
    }
    const g = gesture.current
    if (!g || e.pointerId !== g.pointer) return
    if (g.pg !== page().id) {
      cancel()
      return
    }
    if (length(g.pos, screen(e)) > 0) move(e)
    stopFrame()
    const p = fromScreen(g.pos, g.view, get().stage)
    if (g.mode === 'pan') {
      if (g.moving) updateGesture(g)
    } else if (g.mode === 'erase') {
      if (g.erased.size)
        commit(
          g.pageItems.filter((it) => !g.erased.has(it.id)),
          [],
        )
    } else if (g.mode === 'ink' || g.mode === 'make') {
      const it = preview(g, p, true).draft!
      if (it.type === 'text' || it.type === 'sticky') startEdit(it, true)
      else {
        const pin = get().book.prefs.pinTool || isPen(g.tool)
        commit([...g.pageItems, it], pin ? [] : [it.id])
        if (!pin) set({ tool: 'select' })
      }
    } else if (g.moving && g.mode !== 'laser') {
      const view = preview(g, p, true)
      if (view.scene) commit(view.scene, view.selected || [...g.ids])
      else if (view.selected) select(view.selected)
    }
    reset()
  }
  function contextMenu(e: React.MouseEvent) {
    e.preventDefault()
    if (gesture.current) return
    measure()
    const p = fromScreen(screen(e), get().view, get().stage)
    const tid = hitId(e.target as Element)
    if (tid && !get().selected.includes(tid)) select(expandGroups(page().items, [tid]))
    else if (!tid) select([])
    set({
      menu: { name: 'context', anchor: { x: e.clientX, y: e.clientY, w: 0, h: 0 }, point: p, align: 'start' },
      tool: 'select',
    })
  }
  const current = frame.scene || pg.items
  const renderSelected = frame.selected || sel
  const selected = useMemo(() => {
    if (!renderSelected.length) return []
    const ids = new Set(renderSelected)
    return current.filter((i) => ids.has(i.id))
  }, [current, renderSelected])
  const clip = useMemo<Rect | undefined>(() => {
    if (pg.items.length < 220) return undefined
    const w = (stage.w + 144) / v.z,
      h = (stage.h + 144) / v.z
    return { x: v.x - w / 2, y: v.y - h / 2, w, h }
  }, [v, stage, pg.items.length])
  return (
    <>
      <div
        ref={surface}
        className="surface"
        role="application"
        aria-label={pg.name + ' drawing canvas'}
        data-tool={liveTool}
        style={{ ...gridStyle(pg.grid, v, stage, pg.paper), cursor }}
        onPointerDown={pointerDown}
        onPointerMove={move}
        onPointerUp={pointerUp}
        onPointerCancel={cancel}
        onLostPointerCapture={(e) => {
          if (gesture.current?.pointer === e.pointerId) cancel()
        }}
        onContextMenu={contextMenu}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault()
            setFileOver(true)
          }
        }}
        onDragLeave={() => setFileOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setFileOver(false)
          const f = e.dataTransfer.files[0]
          if (!f) return
          if (/\.(json|inkflow|excalidraw|inklib|excalidrawlib)$/i.test(f.name)) void importFile(f)
          else {
            measure()
            void addImage(f, fromScreen(screen(e), v, stage))
          }
        }}
      >
        <svg className="canvas-scene" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <g transform={`translate(${stage.w / 2 - v.x * v.z} ${stage.h / 2 - v.y * v.z}) scale(${v.z})`}>
            <Drawing items={current} live hide={edit?.item.id} clip={clip} />
            {frame.draft && <Shape it={frame.draft} />}
            {edit?.fresh && <Shape it={edit.item} hideText />}
            {selected.length > 0 && <Selection list={selected} z={v.z} drag={dragging} />}
            {frame.marquee && <Marquee b={frame.marquee} z={v.z} />}
          </g>
        </svg>
        <canvas className="laser-layer" width={1} height={1} ref={laser} />
        {fileOver && <div className="drop-cover">Drop an image, drawing or library file</div>}
      </div>
      {edit && <TextEditor key={edit.item.id} edit={edit} />}
    </>
  )
}
export function Viewport() {
  const ref = useRef<HTMLElement>(null),
    pid = useApp((s) => s.book.active)
  useLayoutEffect(() => {
    const u = () => {
      const r = ref.current!.getBoundingClientRect()
      setStageSize({ w: r.width, h: r.height })
    }
    const obs = new ResizeObserver(u)
    obs.observe(ref.current!)
    u()
    return () => obs.disconnect()
  }, [])
  return (
    <main className="stage" ref={ref}>
      <Surface key={pid} />
      <Toolbar />
      <StyleBar />
      <BottomControls />
    </main>
  )
}
