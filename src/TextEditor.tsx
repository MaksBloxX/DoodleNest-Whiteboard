import { useLayoutEffect, useRef, useState } from 'react'
import { endEdit, useApp, type EditState } from './store'
import { fitText, resizeText } from './lettering'
import { families } from './fonts'
import { clamp } from './model'
import { toScreen } from './geometry'

export function TextEditor({ edit }: { edit: EditState }) {
  const ref = useRef<HTMLTextAreaElement>(null),
    v = useApp((s) => s.view),
    s = useApp((s) => s.stage)
  const [value, setValue] = useState(edit.item.text || '')
  const it = resizeText({ ...edit.item, text: value + '\u200b' })
  const text = it.type === 'text',
    auto = text && it.auto
  const { fs, lh, lines, box } = fitText(it)
  const small = fs * v.z < 13
  const zoom = small ? Math.min(40, 16 / fs) : v.z
  const start = toScreen(it, v, s)
  const w = clamp(box.w * zoom + 5, auto ? Math.min(160, s.w * 0.44) : Math.min(30, s.w), s.w - 24)
  const h = clamp(lh * lines.length * zoom + 3, 16, Math.max(80, s.h - 120))
  const naturalX = start.x + box.x * v.z,
    naturalY = start.y + (box.y + (text ? 0 : (box.h - lines.length * lh) / 2)) * v.z
  const x = clamp(naturalX, 10, s.w - w - 10),
    y = clamp(naturalY, 8, s.h - h - 10)
  const detached = small || Math.abs(x - naturalX) > 10 || Math.abs(y - naturalY) > 10
  const plain = text || detached
  useLayoutEffect(() => {
    const el = ref.current!
    el.focus({ preventScroll: true })
    if (edit.selectAll) el.select()
    else el.setSelectionRange(el.value.length, el.value.length)
  }, [edit])
  return (
    <textarea
      ref={ref}
      className="canvas-edit"
      spellCheck={false}
      aria-label="Edit canvas text"
      wrap={auto ? 'off' : 'soft'}
      value={value}
      maxLength={30000}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
          e.preventDefault()
          e.stopPropagation()
          endEdit(edit, value)
        }
      }}
      onBlur={(e) => endEdit(edit, e.currentTarget.value)}
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        overflowY: h >= s.h - 120 ? 'auto' : 'hidden',
        fontSize: fs * zoom,
        fontWeight: it.weight,
        lineHeight: `${lh * zoom}px`,
        fontFamily: families[it.font],
        textAlign: it.align,
        whiteSpace: auto ? 'pre' : 'pre-wrap',
        color: it.color,
        background: plain ? (text && !detached ? '#ffffffcd' : 'white') : 'transparent',
        transform: detached ? 'none' : `rotate(${it.angle}deg)`,
        transformOrigin: `${(it.w * v.z) / 2 - box.x * v.z}px ${(it.h * v.z) / 2 + start.y - y}px`,
      }}
    />
  )
}
