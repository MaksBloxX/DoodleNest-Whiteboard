import React, { useEffect, useRef } from 'react'
import { Check, X } from 'lucide-react'
import { get, set, useApp } from './store'

// Editing is entirely local: Enter and the adjacent action button perform
// the same operation, without requiring a form submission or navigation.
export function onEnter(run: () => void) {
  return (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    e.preventDefault()
    run()
  }
}
export type SvgIcon = React.ComponentType<any>
type IconProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  glyph?: SvgIcon
  tip: string
  active?: boolean
  shortcut?: string
  size?: number
}
export const IconButton = React.forwardRef<HTMLButtonElement, IconProps>(function IconButton(
  { glyph: Glyph, tip, active = false, shortcut, size = 19, children, className = '', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={'icon-btn ' + (active ? 'active ' : '') + className}
      data-tip={tip}
      data-key={shortcut}
      aria-label={tip}
      {...rest}
    >
      {Glyph ? <Glyph size={size} /> : children}
    </button>
  )
})
export function Divider() {
  return <span className="vline" aria-hidden="true" />
}
export function MenuRow({
  icon: Icon,
  children,
  onClick,
  shortcut,
  danger = false,
  disabled = false,
  marked = false,
  className = '',
}: {
  icon?: SvgIcon
  children: React.ReactNode
  onClick: () => void
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  marked?: boolean
  className?: string
}) {
  return (
    <button
      role="menuitem"
      className={`menu-row ${danger ? 'danger ' : ''}${marked ? 'marked ' : ''}${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={17.5} />}
      <span>{children}</span>
      {marked ? <Check size={16} /> : shortcut ? <em>{shortcut}</em> : null}
    </button>
  )
}
export function MenuDivider() {
  return <div className="menu-divider" role="separator" />
}
export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      aria-label={label}
      role="switch"
      className="toggle"
      aria-checked={value}
      onClick={() => onChange(!value)}
    >
      <i />
    </button>
  )
}
export function Toast() {
  const toast = useApp((s) => s.toast)
  if (!toast) return null
  return (
    <div className="toast" role="status">
      <span>{toast.message}</span>
      {toast.action && (
        <button
          onClick={() => {
            set({ toast: null })
            toast.action?.run()
          }}
        >
          {toast.action.label}
        </button>
      )}
      <IconButton tip="Dismiss" glyph={X} size={14} onClick={() => set({ toast: null })} />
    </div>
  )
}
// One tooltip for all controls. No layout work is done until the pointer rests.
export function Tooltips() {
  const node = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let timer = 0,
      el: HTMLElement | null = null
    const tip = node.current!
    const hide = () => {
      el = null
      tip.style.visibility = 'hidden'
      clearTimeout(timer)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) return
      const t = (e.target as HTMLElement)?.closest<HTMLElement>('[data-tip]')
      if (t === el) return
      hide()
      el = t
      if (!t) return
      timer = window.setTimeout(() => {
        if (!t.isConnected || !t.dataset.tip || get().dragging) return
        tip.textContent = t.dataset.tip
        if (t.dataset.key) {
          const k = document.createElement('kbd')
          k.textContent = t.dataset.key
          tip.appendChild(k)
        }
        const r = t.getBoundingClientRect(),
          w = tip.offsetWidth,
          h = tip.offsetHeight
        tip.style.left = Math.min(window.innerWidth - w - 6, Math.max(6, r.left + (r.width - w) / 2)) + 'px'
        tip.style.top = (r.bottom + h + 14 > window.innerHeight ? r.top - h - 9 : r.bottom + 9) + 'px'
        tip.style.visibility = 'visible'
      }, 560)
    }
    document.addEventListener('pointerover', move)
    document.addEventListener('pointerdown', hide, true)
    document.addEventListener('keydown', hide)
    document.addEventListener('scroll', hide, true)
    window.addEventListener('blur', hide)
    document.addEventListener('pointerleave', hide)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointerover', move)
      document.removeEventListener('pointerdown', hide, true)
      document.removeEventListener('keydown', hide)
      document.removeEventListener('scroll', hide, true)
      window.removeEventListener('blur', hide)
      document.removeEventListener('pointerleave', hide)
    }
  }, [])
  return <div ref={node} className="tooltip" aria-hidden="true" />
}
export function FitIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 3H4a1 1 0 0 0-1 1v4m18 0V4a1 1 0 0 0-1-1h-4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4" />
      <rect x="7.5" y="8.5" width="9" height="7" rx=".9" />
    </svg>
  )
}
export function GridIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      {[5, 12, 19].map((x) => [5, 12, 19].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.48} />))}
    </svg>
  )
}
export function Slash({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M5 19L19 5" />
    </svg>
  )
}
