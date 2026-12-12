import { createElement, memo, type ReactNode } from "react";
import { type Mark, type IconDef, ink, accent } from "./brush";
import { iconById } from "./catalog";

export const penColor = "#24253b";
// Only local definitions can supply shapes. Imported documents supply the
// identifier and validated colours, never arbitrary SVG, URLs or markup.
const cache = new Map<string, ReactNode>();
function drawing(icon: IconDef, color: string, fill: string) {
  const original = color === penColor && fill === icon.fill;
  if (original && cache.has(icon.id)) return cache.get(icon.id);
  const paint = (f?: string | number) =>
    f === ink ? color : f === accent ? fill : f;
  function render({ type, props, body }: Mark, key: number): ReactNode {
    return createElement(
      type,
      { ...props, fill: paint(props.fill), stroke: paint(props.stroke), key },
      Array.isArray(body) ? body.map(render) : body,
    );
  }
  const art = icon.draw().map(render);
  if (original) cache.set(icon.id, art);
  return art;
}
export const Glyph = memo(function Glyph({
  id,
  color = penColor,
  fill,
  transform,
}: {
  id: string;
  color?: string;
  fill?: string;
  transform?: string;
}) {
  const def = iconById.get(id);
  if (!def) return null;
  return (
    <g
      transform={transform}
      data-icon={id}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawing(def, color, fill ?? def.fill)}
    </g>
  );
});
export const IconVector = memo(function IconVector({
  id,
  size = 64,
}: {
  id: string;
  size?: number;
}) {
  return (
    <svg
      className="icon-vector"
      aria-hidden="true"
      viewBox="0 0 64 64"
      width={size}
      height={size}
    >
      <Glyph id={id} />
    </svg>
  );
});
export function PackMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      stroke={penColor}
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect
        x="2"
        y="9"
        width="24"
        height="23"
        rx="5"
        fill="#c7b7ff"
        transform="rotate(-9 14 21)"
      />
      <g transform="rotate(9 20 16)">
        <circle cx="20" cy="16" r="12" fill="#ffe36d" />
        <path d="M15 14v1.7M25 14v1.7M15 19q5 6.5 10 0" strokeWidth="2.15" />
      </g>
      <path
        d="M8 1Q8.7 7 14.5 8Q9 8.6 8 15Q7.4 9 1 8Q7 7 8 1Z"
        fill="#83ecd9"
        strokeWidth="1.65"
      />
    </svg>
  );
}
