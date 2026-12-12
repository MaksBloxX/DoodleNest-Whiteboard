import { type Item, newItem, clamp, type StageSize } from "../model";
import { get } from "../store";
import { currentLib, updateLib, placeDrawing } from "../library/actions";
import { join } from "../library/kit";
import { penColor } from "./IconVector";
import { findIcons } from "./catalog";

// Join the visible silhouettes on horizontal runs; leave room for the
// caption on vertical runs. The anchors are real, movable board bindings.
function connect(a: Item, b: Item) {
  const cy = (i: Item) => i.y + i.h * (i.text ? 0.385 : 0.5);
  const offset = a.text ? a.w * 0.13 : 0;
  const right = b.x > a.x;
  const down = b.y > a.y;
  const start = down
    ? { x: a.x + a.w / 2, y: a.y + a.h + 5 }
    : { x: a.x + (right ? a.w - offset + 4 : offset - 4), y: cy(a) };
  const end = down
    ? { x: b.x + b.w / 2, y: b.y - 5 }
    : { x: b.x + (right ? offset - 4 : b.w - offset + 4), y: cy(b) };
  return join(
    start,
    end,
    { color: "#424463", lineStyle: "solid", sw: 2.55 },
    a,
    b,
  );
}
export function makeIcons(
  ids: string[],
  labels: boolean,
  connected: boolean,
  stage: StageSize,
) {
  const defs = findIcons(ids);
  const n = defs.length;
  if (!n) return [];
  const ratio = clamp(
    (stage.w - 60) / Math.max(125, stage.h - 230),
    0.55,
    2.45,
  );
  const wide = ratio > 1.2;
  const cols =
    n <= (wide ? 5 : 2)
      ? n
      : connected && n <= 4 && ratio < 0.85
        ? 1
        : Math.ceil(Math.sqrt(n * ratio));
  const width = labels ? 124 : 100,
    height = labels ? 119 : 100,
    gap = connected ? 61 : 28;
  const nodes = defs.map((def, i) => {
    const r = Math.floor(i / cols);
    const c = connected && r % 2 ? cols - 1 - (i % cols) : i % cols;
    return newItem(
      "icon",
      c * (width + gap),
      r * (height + gap),
      width,
      height,
      {
        icon: def.id,
        color: penColor,
        fill: def.fill,
        text: labels ? def.name : "",
        size: 15.5,
        weight: 600,
        font: "sans",
        lineStyle: "solid",
      },
    );
  });
  const arrows = connected
    ? nodes.slice(1).map((item, i) => connect(nodes[i], item))
    : [];
  return [...arrows, ...nodes];
}
export function placeIcons(ids: string[], labels: boolean, connected: boolean) {
  const n = ids.length;
  if (!n) return;
  const drawing = makeIcons(ids, labels, connected, get().stage);
  const previous = currentLib().recentIcons || [];
  updateLib({
    recentIcons: [...new Set([...ids, ...previous])].slice(0, 36),
    showIconLabels: labels,
  });
  placeDrawing(
    drawing,
    false,
    1,
    n === 1
      ? matchMedia("(pointer:coarse)").matches
        ? "Icon added · Double-tap to edit its label"
        : "Icon added · Double-click to edit its label"
      : `${n} icons added${connected ? " · Connected in order" : ""}`,
  );
}
