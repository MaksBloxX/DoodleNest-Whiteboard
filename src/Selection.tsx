import { bounds, curveInfo } from './geometry'
import { isLine, type Item, type Rect } from './model'

const active = '#7859ef'
function Handle({
  x,
  y,
  s,
  name,
  cursor,
  circle = false,
  filled = false,
}: {
  x: number
  y: number
  s: number
  name: string
  cursor: string
  circle?: boolean
  filled?: boolean
}) {
  const size = circle ? 10 : 8
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      data-handle={name}
      pointerEvents="all"
      style={{ cursor }}
    >
      <rect x="-9" y="-9" width="18" height="18" fill="transparent" />
      <rect
        x={-size / 2}
        y={-size / 2}
        width={size}
        height={size}
        rx={circle ? 6 : 1.6}
        fill={filled ? '#cec2ff' : '#fff'}
        stroke={active}
        strokeWidth={1.45}
      />
    </g>
  )
}
export function selectRect(list: Item[]): Rect {
  return list.length === 1 ? list[0] : bounds(list)
}
export function Selection({ list, z, drag = false }: { list: Item[]; z: number; drag?: boolean }) {
  const it = list.length === 1 ? list[0] : undefined,
    s = 1 / z
  if (!list.length) return null
  if (it && isLine(it.type)) {
    const { a, b, c, handle } = curveInfo(it)
    return (
      <g pointerEvents="none">
        <path
          d={`M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`}
          stroke={active}
          strokeOpacity=".19"
          strokeWidth={it.sw + 5 * s}
          fill="none"
        />
        <Handle {...a} s={s} name="from" circle cursor="grab" />
        <Handle {...b} s={s} name="to" circle cursor="grab" />
        <Handle {...handle} s={s * 0.89} name="bend" circle cursor="move" filled />
      </g>
    )
  }
  const { x, y, w, h } = selectRect(list),
    r = it?.angle || 0,
    pad = s * 4
  return (
    <g pointerEvents="none">
      {!it &&
        !drag &&
        list.length <= 15 &&
        (!list[0].group || !list.every((e) => e.group === list[0].group)) &&
        list.map((e) => (
          <rect
            key={e.id}
            x={e.x - s}
            y={e.y - s}
            width={e.w + 2 * s}
            height={e.h + 2 * s}
            fill="none"
            stroke={active}
            strokeWidth={s}
            strokeOpacity=".4"
            transform={`rotate(${e.angle} ${e.x + e.w / 2} ${e.y + e.h / 2})`}
          />
        ))}
      <g transform={`translate(${x} ${y}) rotate(${r} ${w / 2} ${h / 2})`}>
        <rect
          x={-pad}
          y={-pad}
          width={w + pad * 2}
          height={h + pad * 2}
          fill="none"
          stroke={active}
          strokeWidth={s * 1.4}
          rx={s * 2}
        />
        {!drag && (
          <>
            <path d={`M${w / 2} ${-pad}l0 ${-24 * s}`} fill="none" stroke={active} strokeWidth={s * 1.25} />
            <Handle x={w / 2} y={-pad - 24 * s} circle name="rotate" s={s} cursor="grab" />
            {h > 45 * s && (
              <>
                <Handle x={-pad} y={h / 2} name="w" s={s * 0.85} cursor="ew-resize" />
                <Handle x={w + pad} y={h / 2} name="e" s={s * 0.85} cursor="ew-resize" />
              </>
            )}
            {w > 45 * s && it?.type !== 'text' && (
              <>
                <Handle x={w / 2} y={-pad} name="n" s={s * 0.85} cursor="ns-resize" />
                <Handle x={w / 2} y={h + pad} name="s" s={s * 0.85} cursor="ns-resize" />
              </>
            )}
            <Handle x={-pad} y={-pad} name="nw" cursor="nwse-resize" s={s} />
            <Handle x={w + pad} y={-pad} name="ne" cursor="nesw-resize" s={s} />
            <Handle x={-pad} y={h + pad} name="sw" cursor="nesw-resize" s={s} />
            <Handle x={w + pad} y={h + pad} name="se" cursor="nwse-resize" s={s} />
          </>
        )}
      </g>
    </g>
  )
}
export function Marquee({ b, z }: { b: Rect; z: number }) {
  return (
    <rect
      x={b.x}
      y={b.y}
      width={b.w}
      height={b.h}
      fill="#694ce115"
      stroke={active}
      strokeWidth={1 / z}
      pointerEvents="none"
    />
  )
}
