import { memo, useMemo } from 'react'
import { RoughGenerator } from 'roughjs/bin/generator'
import { Art } from './art'
import { Glyph } from './icons/IconVector'
import { families } from './fonts'
import { bounds, curveInfo, itemBounds, overlap } from './geometry'
import { fitText } from './lettering'
import { type Item, type Rect, isLine, isPen, isShape, INK, PAPER, short } from './model'

const rough = new RoughGenerator()
// Keep scroll/zoom/drag independent from path generation. Geometry can be
// reused by the board, a page thumbnail and an export simultaneously.
const cache = new Map<string, string>()
function sketched(path: string, seed: number, noise: number) {
  const key = `${seed},${noise},${path}`
  let d = cache.get(key)
  if (d) return d
  const drawing = rough.path(path, {
    seed,
    roughness: noise,
    disableMultiStroke: true,
    preserveVertices: false,
    bowing: 0.96,
    strokeWidth: 1,
    fill: 'none',
    maxRandomnessOffset: 2.05,
  })
  d = rough.opsToPath(drawing.sets[drawing.sets.length - 1], 2)
  if (cache.size > 2500) cache.clear()
  cache.set(key, d)
  return d
}
export function basePath(
  type: string,
  w: number,
  h: number,
  round = true,
  loose = false,
  seed = 0,
  scale = 1,
) {
  switch (type) {
    case 'ellipse':
      return `M ${w} ${h * 0.5} A ${w * 0.5} ${h * 0.5} 0 1 1 0 ${h * 0.5} A ${w * 0.5} ${h * 0.5} 0 1 1 ${w} ${h * 0.5} Z`
    case 'diamond':
      return `M${w * 0.5} 0L${w} ${h * 0.5}L${w * 0.5} ${h}L0 ${h * 0.5}Z`
    case 'triangle':
      return `M${w * 0.5} 0L${w} ${h}L0 ${h}Z`
    case 'hexagon':
      return `M${w * 0.23} 0H${w * 0.77}L${w} ${h * 0.5}L${w * 0.77} ${h}H${w * 0.23}L0 ${h * 0.5}Z`
    case 'cloud':
      return `M${w * 0.15} ${h * 0.87} C${-w * 0.04} ${h * 0.82} ${-w * 0.05} ${h * 0.39} ${w * 0.13} ${h * 0.32} C${w * 0.09} ${h * 0.11} ${w * 0.29} ${-h * 0.05} ${w * 0.42} ${h * 0.095} C${w * 0.51} ${-h * 0.08} ${w * 0.72} 0 ${w * 0.74} ${h * 0.17} Q${w * 0.93} ${h * 0.06} ${w * 0.92} ${h * 0.39} C${w * 1.06} ${h * 0.48} ${w} ${h * 0.9} ${w * 0.83} ${h * 0.86} Q${w * 0.77} ${h * 1.12} ${w * 0.6} ${h * 0.92} Q${w * 0.48} ${h * 1.09} ${w * 0.39} ${h * 0.9} Q${w * 0.22} ${h * 1.07} ${w * 0.15} ${h * 0.87}Z`
    default: {
      if (!round) return `M0 0H${w}V${h}H0Z`
      const r = Math.min(h * 0.3, w * 0.3, Math.max(14 * scale, w * 0.07))
      if (loose) {
        const a = seed % 2 === 0 ? 1 : -1,
          k = Math.min(scale, h / 35, w / 65)
        return `M${r} 0 Q${w * 0.38} ${a * 3.3 * k} ${w - r} 0 Q${w} 0 ${w} ${r} Q${w - a * 1.35 * k} ${h * 0.38} ${w} ${h - r} Q${w} ${h} ${w - r} ${h} Q${w * 0.43} ${h + a * 3.5 * k} ${r} ${h} Q0 ${h} 0 ${h - r} Q${-a * 2.2 * k} ${h * 0.58} 0 ${r} Q0 0 ${r} 0 Z`
      }
      return `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`
    }
  }
}
const SolidShape = memo(function SolidShape({ it }: { it: Item }) {
  const { type, w, h, color, sw, fill, round, seed, lineStyle } = it
  if (w <= 0 || h <= 0) return null
  const loose = lineStyle === 'sketch',
    dash = lineStyle === 'dashed'
  // A miniature pasted at high zoom should keep the sketch texture, not
  // inherit full-size outline jitter, ink bleed and arrowheads.
  const detail = loose ? Math.min(1, Math.max(0.02, sw / 2)) : 1
  const base = basePath(type, short(w), short(h), round, loose, seed, detail)
  const outline = loose ? sketched(base, seed, (type === 'rect' ? 0.63 : 0.73) * detail) : base
  return (
    <>
      <path d={base} stroke="none" fill={fill} />
      {loose && fill !== 'transparent' && (
        <path
          d={base}
          fill="none"
          transform={`translate(${(seed % 3 === 1 ? -1.3 : 1.65) * detail} ${1.7 * detail})`}
          stroke={fill}
          opacity=".88"
          strokeWidth={sw + detail}
        />
      )}
      <path
        d={outline}
        stroke={color}
        strokeDasharray={dash ? `${sw * 3.2 + 2} ${sw * 2 + 1}` : undefined}
        strokeWidth={sw}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      {it.stamp &&
        (() => {
          const size = Math.min(it.h * 0.64, it.w * 0.23)
          return (
            <Art name={it.stamp} x={it.w * 0.088} y={(it.h - size) / 2} w={size} h={size} color={it.color} />
          )
        })()}
      {it.decor === 'underline' && (
        <path
          d={`M${w * 0.15} ${h * 0.796} Q${w * 0.45} ${h * 0.75} ${w * 0.835} ${h * 0.81} Q${w * 0.56} ${h * 0.795} ${w * 0.32} ${h * 0.865}`}
          stroke="#8757e7"
          fill="none"
          opacity=".92"
          strokeWidth={h * 0.039}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </>
  )
})
function Sticky({ it }: { it: Item }) {
  const { w, h } = it,
    f = Math.min(w, h) * 0.105
  const taped = it.decor === 'tape' || it.decor === 'tapedSmile'
  return (
    <>
      <g>
        {/* Layered translucent copies fake a soft shadow. A CSS filter here made some
            phone GPUs paint black boxes while the canvas was zooming. */}
        {[
          [4.5, 0.05],
          [3.5, 0.06],
          [2.2, 0.07],
        ].map(([dy, o]) => (
          <path
            key={dy}
            transform={`translate(0 ${dy})`}
            d={taped ? `M0 .8L${w} 0V${h}Q${w * 0.55} ${h - 2} 0 ${h}Z` : `M0 0H${w}V${h - f}L${w - f} ${h}H0Z`}
            fill="#27200c"
            opacity={o}
          />
        ))}
        <path
          d={taped ? `M0 .8L${w} 0V${h}Q${w * 0.55} ${h - 2} 0 ${h}Z` : `M0 0H${w}V${h - f}L${w - f} ${h}H0Z`}
          fill={it.fill === 'transparent' ? '#ffec93' : it.fill}
        />
        {!taped && (
          <path d={`M${w} ${h - f}L${w - f} ${h - f}L${w - f} ${h}Z`} fill="#0c1220" opacity=".14" />
        )}
      </g>
      {taped && (
        <g transform={`rotate(-7 ${w / 2} 0)`}>
          <Art name="tape" x={w * 0.26} y={-h * 0.062} w={w * 0.48} h={h * 0.132} />
        </g>
      )}
      {(it.decor === 'smiley' || it.decor === 'tapedSmile') && (
        <g transform={`rotate(-6 ${w / 2} ${h * 0.78})`}>
          <Art name="smile" x={w * 0.37} y={h * 0.686} w={w * 0.26} h={h * 0.19} color={it.color} />
        </g>
      )}
    </>
  )
}
function Connector({ it, live }: { it: Item; live: boolean }) {
  const { sw, seed, color, lineStyle, bend, type } = it
  const { a, b, c, d } = curveInfo({ ...it, x: 0, y: 0 })
  if (d < 0.01) return null
  const loose = lineStyle === 'sketch'
  const ax = short(a.x),
    ay = short(a.y),
    bx = short(b.x),
    by = short(b.y)
  const raw = `M${ax} ${ay}` + (bend ? `Q${short(c.x)} ${short(c.y)} ${bx} ${by}` : `L${bx} ${by}`)
  const detail = Math.min(1, Math.max(0.02, sw / 2.35))
  const main = loose ? sketched(raw, seed, 0.62 * detail) : raw
  const len = Math.min(d * 0.38, sw * 2.9 + 8.2 * detail)
  const t = (Math.atan2(b.y - c.y, b.x - c.x) * 180) / Math.PI
  const head = `M${-len} ${-len * 0.52} Q${-len * 0.56} ${-len * 0.15} 0 0 Q${-len * 0.57} ${len * 0.22} ${-len} ${len * 0.52}`
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={color} strokeWidth={sw}>
      {live && (
        <path d={raw} stroke="transparent" strokeWidth={Math.max(14, sw + 9)} pointerEvents="stroke" />
      )}
      <path d={main} strokeDasharray={lineStyle === 'dashed' ? `${sw * 3.1 + 3} ${sw * 2 + 1}` : undefined} />
      {type === 'arrow' && (
        <path
          transform={`translate(${bx} ${by}) rotate(${t})`}
          d={loose ? sketched(head, seed, 0.47 * detail) : head}
        />
      )}
    </g>
  )
}
function Ink({ it, live }: { it: Item; live: boolean }) {
  const sx = it.w / Math.max(0.01, it.pw || it.w),
    sy = it.h / Math.max(0.01, it.ph || it.h)
  const marker = it.type === 'marker'
  return (
    <g transform={`scale(${sx} ${sy})`}>
      {live && (
        <path
          d={it.path}
          fill="none"
          stroke="transparent"
          pointerEvents="stroke"
          strokeWidth={Math.max(10, it.sw + 6)}
        />
      )}
      <path
        d={it.path}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={marker ? 'none' : it.color}
        stroke={marker ? it.color : 'none'}
        strokeWidth={marker ? it.sw : 0}
        opacity={marker ? 0.41 : 1}
      />
    </g>
  )
}
function Lettering({ it }: { it: Item }) {
  const { fs, lines, lh, box } = fitText(it)
  const x = it.align === 'left' ? box.x : it.align === 'right' ? box.x + box.w : box.x + box.w * 0.5
  const anchor = it.align === 'left' ? 'start' : it.align === 'right' ? 'end' : 'middle'
  const top = box.y + (it.type === 'text' ? 0 : (box.h - lines.length * lh) / 2)
  const baseline =
    (it.font === 'ink' ? 0.34 : it.font === 'script' ? 0.26 : it.font === 'sans' ? 0.338 : 0.32) * fs
  return (
    <g
      fontSize={fs}
      fontFamily={families[it.font]}
      fontWeight={it.weight}
      fill={it.color}
      style={{ whiteSpace: 'pre' }}
    >
      {lines.map(({ str, index }, k) => {
        const y = top + (k + 0.5) * lh
        const checked = it.checked?.includes(index)
        return (
          <g key={k}>
            {index >= 0 && it.list === 'dots' && (
              <circle cx={fs * 0.47} cy={y + fs * 0.035} r={fs * 0.13} fill={it.color} />
            )}
            {index >= 0 && it.list === 'checks' && (
              <g
                data-check={index}
                transform={`translate(${fs * 0.06} ${y - fs * 0.355}) scale(${fs / 23})`}
                strokeLinejoin="round"
                strokeLinecap="round"
                stroke={it.color}
                strokeWidth="2"
                style={{ cursor: 'pointer' }}
              >
                <path d="M1 1Q11.5 0 17 1L17.2 17Q9 17.7 1.2 17.1Z" fill={checked ? '#fff' : 'transparent'} />
                {checked && (
                  <path fill="none" d="M4 7.1L9 13.3Q15 4 21 -1" stroke="#1eae75" strokeWidth="3.3" />
                )}
                <rect x="-4" y="-4" width="28" height="24" stroke="none" fill="transparent" />
              </g>
            )}
            <text x={x} y={y + baseline} textAnchor={anchor}>
              {str}
            </text>
          </g>
        )
      })}
    </g>
  )
}
function BoardIcon({it,editing}:{it:Item;editing:boolean}) {
  // A caption travels with its icon, including during a drag, resize or export.
  const h=it.text || editing ? it.h * .77 : it.h
  const size=Math.min(it.w,h)
  const transform=`translate(${(it.w-size)/2} ${(h-size)/2}) scale(${size/64})`
  return <Glyph id={it.icon!} color={it.color} fill={it.fill} transform={transform} />
}
export const Shape = memo(function Shape({
  it,
  live = false,
  hideText = false,
}: {
  it: Item
  live?: boolean
  hideText?: boolean
}) {
  const { type, x, y, w, h, angle } = it
  const tr = `translate(${x} ${y})${angle ? ` rotate(${angle} ${w * 0.5} ${h * 0.5})` : ''}`
  return (
    <g transform={tr} data-item={live ? it.id : undefined} opacity={it.opacity}>
      {live && !isLine(type) && !isPen(type) && (
        <rect x="-1" y="-1" width={Math.max(w, 1) + 2} height={Math.max(h, 1) + 2} fill="transparent" />
      )}
      {isShape(type) && <SolidShape it={it} />}
      {type === 'sticky' && <Sticky it={it} />}
      {type === 'sticker' && it.stamp && <Art name={it.stamp} w={w} h={h} color={it.color} />}
      {type === 'icon' && it.icon && <BoardIcon it={it} editing={hideText} />}
      {type === 'image' && it.src && (
        <image href={it.src} x="0" y="0" width={w} height={h} preserveAspectRatio="none" />
      )}
      {isLine(type) && <Connector it={it} live={live} />}
      {isPen(type) && <Ink it={it} live={live} />}
      {it.text && !hideText && <Lettering it={it} />}
    </g>
  )
})
export const Drawing = memo(function Drawing({
  items,
  live = false,
  hide,
  clip,
}: {
  items: Item[]
  live?: boolean
  hide?: string
  clip?: Rect
}) {
  return (
    <>
      {items.map((it) =>
        clip && !overlap(itemBounds(it), clip) ? null : (
          <Shape key={it.id} it={it} live={live} hideText={it.id === hide} />
        ),
      )}
    </>
  )
})
export const PagePreview = memo(function PagePreview({
  items,
  paper = PAPER,
  padding = 0.081,
}: {
  items: Item[]
  paper?: string
  padding?: number
}) {
  const box = useMemo(() => {
    const b = bounds(items),
      margin = Math.max(5, Math.min(b.w, b.h) * padding)
    return bounds(items, margin + 3)
  }, [items, padding])
  return (
    <svg
      width="100%"
      height="100%"
      style={{ display: 'block', background: paper === PAPER ? '#fff' : paper, pointerEvents: 'none' }}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      aria-hidden="true"
    >
      <Drawing items={items} />
    </svg>
  )
})
export { INK }
