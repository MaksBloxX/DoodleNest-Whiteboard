import {
  MousePointer2,
  Blocks,
  WandSparkles,
  Hand,
  Square,
  Diamond,
  Circle,
  ArrowUpRight,
  Pencil,
  Type,
  StickyNote,
  Image,
  Eraser,
  Shapes,
  Triangle,
  Highlighter,
  Hexagon,
  Cloud,
  Zap,
  ChevronDown,
  Minus,
  Plus,
  Maximize,
  Minimize,
  CircleHelp,
  Undo2,
  Redo2,
  LockOpen,
  Lock,
  Copy,
  Trash2,
  Ellipsis,
  Group,
  Ungroup,
  AlignStartVertical,
} from 'lucide-react'
import { itemBounds, toScreen } from './geometry'
import { isLine, isPen, isShape, isTextual, type Tool } from './model'
import { IconButton, Divider, Slash, FitIcon, GridIcon, type SvgIcon } from './ui'
import {
  useApp,
  set,
  active,
  pick,
  travel,
  zoomStep,
  zoomFit,
  setMenu,
  openDialog,
  paintFor,
  preferences,
  duplicateItems,
  removeSelection,
  groupItems,
} from './store'
import { askImage } from './files'
import { LibraryMark } from './library/LibraryArt'
import { PackMark } from './icons/IconVector'

export const tools: {
  id: Tool
  name: string
  icon: SvgIcon
  hotkey: string
  priority?: number
  sep?: boolean
}[] = [
  { id: 'select', name: 'Select', icon: MousePointer2, hotkey: 'V' },
  { id: 'hand', name: 'Hand (pan)', icon: Hand, hotkey: 'H', sep: true },
  { id: 'rect', name: 'Rectangle', icon: Square, hotkey: 'R' },
  { id: 'diamond', name: 'Diamond', icon: Diamond, hotkey: 'D', priority: 3 },
  { id: 'ellipse', name: 'Ellipse', icon: Circle, hotkey: 'O', priority: 3 },
  { id: 'arrow', name: 'Arrow', icon: ArrowUpRight, hotkey: 'A', priority: 1 },
  { id: 'line', name: 'Line', icon: Slash, hotkey: 'L', priority: 3 },
  { id: 'pen', name: 'Draw', icon: Pencil, hotkey: 'P' },
  { id: 'text', name: 'Text', icon: Type, hotkey: 'T' },
  { id: 'sticky', name: 'Sticky note', icon: StickyNote, hotkey: 'S' },
  { id: 'image', name: 'Insert image', icon: Image, hotkey: 'I', priority: 3 },
  { id: 'eraser', name: 'Eraser', icon: Eraser, hotkey: 'E', priority: 2 },
  { id: 'marker', name: 'Highlighter', icon: Highlighter, hotkey: 'M', priority: 4 },
  { id: 'triangle', name: 'Triangle', icon: Triangle, hotkey: '', priority: 4 },
  { id: 'hexagon', name: 'Hexagon', icon: Hexagon, hotkey: '', priority: 4 },
  { id: 'cloud', name: 'Cloud', icon: Cloud, hotkey: '', priority: 4 },
  { id: 'laser', name: 'Laser pointer', icon: Zap, hotkey: 'K', priority: 4 },
]
export function chooseTool(id: Tool) {
  if (id === 'image') askImage()
  else pick(id)
}
function maxPriority(w: number) {
  return w < 368 ? 0 : w < 412 ? 1 : w < 560 ? 2 : 3
}
export function Toolbar() {
  const tool = useApp((s) => s.tool),
    menu = useApp((s) => s.menu?.name),
    w = useApp((s) => s.stage.w)
  const visible = tools.filter((t) => (t.priority || 0) <= maxPriority(w))
  const other = tools.find((t) => t.id === tool && !visible.includes(t))
  return (
    <div className="draw-tools floatbar" role="toolbar" aria-label="Drawing tools">
      {visible.map(({ id, name, icon: Icon, hotkey, sep }) => (
        <div className="tool-slot" key={id}>
          <IconButton
            className={'tool tool-' + id}
            tip={name}
            shortcut={hotkey}
            active={tool === id}
            aria-pressed={tool === id}
            onClick={() => chooseTool(id)}
          >
            <Icon
              size={id === 'arrow' ? 23 : id === 'hand' ? 21 : 20.5}
              strokeWidth={id === 'line' || id === 'arrow' ? 2 : 1.85}
              fill={id === 'select' ? 'currentColor' : 'none'}
            />
          </IconButton>
          {sep && <Divider />}
        </div>
      ))}
      <Divider />
      <IconButton className="tool tool-icons" tip="Icon packs" aria-label="Browse icons" shortcut="Shift + I" onClick={()=>openDialog('icons')}>
        <PackMark size={23}/>
      </IconButton>
      <IconButton
        className="tool tool-more"
        tip="More tools"
        data-trigger="more"
        glyph={other?.icon || Shapes}
        size={21.5}
        active={menu === 'more' || !!other || menu === 'stamps'}
        onClick={(e) => setMenu('more', e.currentTarget, 'end')}
      />
    </div>
  )
}
export function StyleBar() {
  const tool = useApp((s) => s.tool),
    sel = useApp((s) => s.selected),
    p = useApp((s) => active(s).items)
  const pin = useApp((s) => s.book.prefs.pinTool),
    drag = useApp((s) => s.dragging),
    edit = useApp((s) => s.edit)
  const menu = useApp((s) => s.menu?.name)
  const lower = useApp((s) => {
    if (s.selected.length !== 1 || s.stage.h < 350) return false
    const it = active(s).items.find((i) => i.id === s.selected[0])
    if (!it) return false
    const b = itemBounds(it),
      pos = toScreen(b, s.view, s.stage)
    return (
      pos.y < 155 &&
      pos.y + b.h * s.view.z < s.stage.h * 0.6 &&
      pos.x < s.stage.w * 0.5 + 180 &&
      pos.x + b.w * s.view.z > s.stage.w * 0.5 - 180
    )
  })
  useApp((s) => s.paint)
  useApp((s) => s.stickyFill)
  useApp((s) => s.markerColor)
  if (drag || edit || (!sel.length && !isPen(tool) && !isLine(tool) && !isTextual(tool))) return null
  const one = p.find((it) => it.id === sel[0]),
    kind = one?.type || tool,
    multi = sel.length > 1
  const groupSet = one?.group ? new Set(p.filter((i) => i.group === one.group).map((it) => it.id)) : null
  const grouped = !!groupSet && sel.every((k) => groupSet.has(k))
  const paint = one || paintFor(tool)
  const text = !multi && isTextual(kind) && (!!one?.text || !(isShape(kind) || kind === 'icon'))
  const iconSet = kind==='icon' && (!multi || p.every(it=>it.type==='icon' || !sel.includes(it.id)))
  const stroke = (multi && !iconSet) || isLine(kind) || isShape(kind) || (isPen(kind) && !one)
  const fill = multi || isShape(kind) || kind === 'sticky' || kind === 'icon'
  const showColor = kind !== 'image' || multi
  const swatch = paint.fill === 'transparent'
  return (
    <div
      className={'style-tools floatbar' + (lower ? ' style-under' : '')}
      aria-label="Formatting"
      role="toolbar"
    >
      {showColor && (
        <IconButton
          tip={iconSet ? 'Icon outline & label' : text ? 'Text color' : 'Stroke color'}
          className="color-option"
          active={menu === 'color'}
          data-trigger="color"
          onClick={(e) => setMenu('color', e.currentTarget)}
        >
          <i className="line-swatch" style={{ background: paint.color }} />
          <ChevronDown size={13} />
        </IconButton>
      )}
      {fill && (
        <IconButton
          tip="Fill color"
          className="color-option"
          active={menu === 'fill'}
          data-trigger="fill"
          onClick={(e) => setMenu('fill', e.currentTarget)}
        >
          <i
            className={'fill-swatch ' + (swatch ? 'no-color' : '')}
            style={{ backgroundColor: paint.fill }}
          />
          <ChevronDown size={13} />
        </IconButton>
      )}
      {stroke && (
        <IconButton
          tip="Stroke style"
          active={menu === 'stroke'}
          data-trigger="stroke"
          onClick={(e) => setMenu('stroke', e.currentTarget)}
        >
          <svg width="22" height="21" fill="none" stroke="currentColor" strokeLinecap="round">
            <path strokeWidth={1.6} d="M3 6.25H19" />
            <path strokeWidth={3.6} d="M3 13H19" />
          </svg>
        </IconButton>
      )}
      {text && (
        <IconButton
          tip="Text style"
          className="type-option"
          active={menu === 'type'}
          data-trigger="type"
          onClick={(e) => setMenu('type', e.currentTarget)}
        >
          <span>Aa</span>
          <ChevronDown size={13} />
        </IconButton>
      )}
      {multi && (
        <>
          <IconButton
            tip="Align"
            glyph={AlignStartVertical}
            size={17}
            data-trigger="arrange"
            onClick={(e) => setMenu('arrange', e.currentTarget)}
          />
          <IconButton
            tip={grouped ? 'Ungroup' : 'Group'}
            glyph={grouped ? Ungroup : Group}
            onClick={() => groupItems(grouped)}
          />
        </>
      )}
      {!one && !isPen(kind) && (
        <>
          <Divider />
          <IconButton
            tip={pin ? 'Tool pinned · Click to unpin' : 'Keep tool active'}
            glyph={pin ? Lock : LockOpen}
            size={16}
            active={pin}
            onClick={() => preferences({ pinTool: !pin })}
          />
        </>
      )}
      {one && (
        <>
          {showColor && <Divider />}
          <IconButton
            glyph={Copy}
            tip="Duplicate"
            shortcut="Ctrl + D"
            size={16.5}
            onClick={() => duplicateItems()}
          />
          <IconButton
            className="trash"
            glyph={Trash2}
            tip="Delete"
            shortcut="Del"
            size={17}
            onClick={removeSelection}
          />
          <IconButton
            glyph={Ellipsis}
            tip="More actions"
            data-trigger="actions"
            active={menu === 'actions'}
            onClick={(e) => setMenu('actions', e.currentTarget, 'end')}
          />
        </>
      )}
    </div>
  )
}
// A blank page never forces a template choice. These optional shortcuts only
// occupy the space of the style bar and disappear when drawing starts.
function StartPage() {
  const show = useApp(
    (s) =>
      s.book.prefs.showHints &&
      !s.focus &&
      !s.notes &&
      !s.edit &&
      !s.dragging &&
      s.tool === 'select' &&
      !active(s).items.length,
  )
  if (!show) return null
  return (
    <div className="start-page" aria-label="Quick start">
      <button onClick={() => openDialog('templates')}>
        <LibraryMark size={19} />
        Templates
      </button>
      <button onClick={() => openDialog('templates', 'blocks')}>
        <Blocks size={15} />
        Blocks
      </button>
      <button onClick={() => openDialog('templates', 'builder')}>
        <WandSparkles size={15} />
        Note to board
      </button>
    </div>
  )
}
function Hints() {
  const t = useApp((s) => s.tool),
    editing = useApp((s) => s.edit),
    hide = useApp((s) => s.selected.length > 0 || s.dragging || !s.book.prefs.showHints),
    wheel = useApp((s) => s.book.prefs.wheel)
  if (hide) return null
  let hint: React.ReactNode = (
    <>
      {' '}
      <kbd>Space</kbd> + drag to pan <span>·</span> {wheel === 'zoom' ? 'Scroll' : 'Ctrl + scroll'} to
      zoom{' '}
    </>
  )
  if (editing)
    hint = (
      <>
        Click outside or press <kbd>Esc</kbd> to finish editing
      </>
    )
  else if (t === 'hand') hint = <>Drag to move around the canvas</>
  else if (t === 'pen' || t === 'marker')
    hint = (
      <>
        Drag to draw <span>·</span>
        <kbd>Esc</kbd> to finish
      </>
    )
  else if (t === 'laser')
    hint = (
      <>
        Drag to point <span>·</span> The trail fades automatically
      </>
    )
  else if (t === 'eraser') hint = <>Click or drag over objects to erase</>
  else if (t === 'text') hint = <>Click anywhere to type</>
  else if (t === 'sticky') hint = <>Click or drag to place a note</>
  else if (t === 'arrow') hint = <>Drag between shapes to connect them</>
  else if (isShape(t) || t === 'line')
    hint = (
      <>
        Click or drag to draw <span>·</span> Hold <kbd>Shift</kbd> to constrain
      </>
    )
  return <div className="canvas-hint">{hint}</div>
}
export function BottomControls() {
  const zoom = useApp((s) => Math.round(s.view.z * 100)),
    menu = useApp((s) => s.menu?.name),
    focus = useApp((s) => s.focus)
  const canUndo = useApp((s) => s.canUndo),
    canRedo = useApp((s) => s.canRedo)
  return (
    <>
      <div className="bottom-controls left">
        <div className="floatbar zoom-tools">
          <IconButton
            tip="Zoom out"
            shortcut="−"
            size={17}
            glyph={Minus}
            disabled={zoom <= 2}
            onClick={() => zoomStep(-1)}
          />
          <button
            className={'zoom-value ' + (menu === 'zoom' ? 'active' : '')}
            data-trigger="zoom"
            aria-label="Zoom options"
            onClick={(e) => setMenu('zoom', e.currentTarget, 'start', undefined, true)}
          >
            {zoom}%
          </button>
          <IconButton
            tip="Zoom in"
            shortcut="+"
            size={17}
            glyph={Plus}
            disabled={zoom >= 1200}
            onClick={() => zoomStep(1)}
          />
          <Divider />
          <IconButton
            tip="Zoom to fit"
            shortcut="Shift + 1"
            glyph={FitIcon}
            size={18}
            onClick={() => zoomFit()}
          />
        </div>
        <div className="floatbar bottom-history">
          <IconButton
            glyph={Undo2}
            tip="Undo"
            shortcut="Ctrl + Z"
            onClick={() => travel('undo')}
            disabled={!canUndo}
          />
          <IconButton
            glyph={Redo2}
            tip="Redo"
            shortcut="Ctrl + Shift + Z"
            onClick={() => travel('redo')}
            disabled={!canRedo}
          />
        </div>
      </div>
      <StartPage />
      <Hints />
      <div className="bottom-controls right">
        <div className="floatbar canvas-options">
          <IconButton
            tip="Canvas background"
            active={menu === 'grid'}
            data-trigger="grid"
            onClick={(e) => setMenu('grid', e.currentTarget, 'end', undefined, true)}
          >
            <GridIcon size={19.5} />
            <ChevronDown size={13.5} />
          </IconButton>
          <Divider />
          <IconButton
            tip={focus ? 'Exit focus mode' : 'Focus mode'}
            shortcut={focus ? 'Esc' : 'F'}
            glyph={focus ? Minimize : Maximize}
            size={17.5}
            onClick={() => set({ focus: !focus, menu: null })}
          />
        </div>
        <div className="floatbar help-wrap">
          <IconButton
            glyph={CircleHelp}
            tip="Help & shortcuts"
            shortcut="?"
            size={19.5}
            onClick={() => openDialog('help')}
          />
        </div>
      </div>
    </>
  )
}
