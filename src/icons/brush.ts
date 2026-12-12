// Each icon is a small drawing in a 64 x 64 frame. Only its stable identifier
// is stored in a notebook. Ink and the primary fill stay editable on the board.
export const ink = "@ink",
  accent = "@accent",
  white = "#ffffff",
  shade = "#20214821",
  shine = "#ffffff61",
  dark = "#464668",
  silver = "#d7deee",
  paper = "#f4f6ff",
  blue = "#7ebfff",
  sky = "#a8e4ff",
  purple = "#b7a0ff",
  mint = "#74e3bf",
  teal = "#60dbe6",
  yellow = "#ffdb59",
  orange = "#ffaa65",
  pink = "#ff98bf",
  red = "#ff7378",
  lime = "#ade589";
export type Mark = {
  type: "path" | "circle" | "rect" | "ellipse" | "text" | "g";
  props: Record<string, string | number>;
  body?: Mark[] | string;
};
export type IconDef = {
  id: string;
  name: string;
  tags: string;
  fill: string;
  draw: () => Mark[];
};
export function icon(
  id: string,
  name: string,
  tags: string,
  fill: string,
  draw: () => Mark[],
): IconDef {
  return { id, name, tags, fill, draw };
}
export function path(
  d: string,
  fill = accent,
  strokeWidth = 2.25,
  stroke = ink,
): Mark {
  return {
    type: "path",
    props: { d, fill, strokeWidth, stroke: strokeWidth ? stroke : "none" },
  };
}
export const line = (d: string, w = 2.25, color = ink) =>
  path(d, "none", w, color);
export const patch = (d: string, fill: string) => path(d, fill, 0);
export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  rx = 3,
  fill = accent,
  strokeWidth = 2.25,
  stroke = ink,
): Mark {
  return {
    type: "rect",
    props: {
      x,
      y,
      width,
      height,
      rx,
      fill,
      strokeWidth,
      stroke: strokeWidth ? stroke : "none",
    },
  };
}
export function dot(
  cx: number,
  cy: number,
  r: number,
  fill = ink,
  strokeWidth = 0,
  stroke = ink,
): Mark {
  return {
    type: "circle",
    props: {
      cx,
      cy,
      r,
      fill,
      strokeWidth,
      stroke: strokeWidth ? stroke : "none",
    },
  };
}
export function oval(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill = accent,
  strokeWidth = 2.25,
  stroke = ink,
): Mark {
  return {
    type: "ellipse",
    props: {
      cx,
      cy,
      rx,
      ry,
      fill,
      strokeWidth,
      stroke: strokeWidth ? stroke : "none",
    },
  };
}
export function word(
  value: string,
  x: number,
  y: number,
  fontSize: number,
  fill = ink,
  fontWeight = 800,
): Mark {
  return {
    type: "text",
    props: {
      x,
      y,
      fontSize,
      fontFamily: "DM, sans-serif",
      fontWeight,
      textAnchor: "middle",
      fill,
      stroke: "none",
      letterSpacing: "-0.04em",
    },
    body: value,
  };
}
export const group = (transform: string, ...body: Mark[]): Mark => ({
  type: "g",
  props: { transform },
  body,
});
export const repeat = (n: number, f: (i: number) => Mark) =>
  Array.from({ length: n }, (_, i) => f(i));
export function shineStar(
  x: number,
  y: number,
  r: number,
  c = yellow,
  sw = 1.9,
) {
  return path(
    `M${x} ${y - r}q${r * 0.12} ${r * 0.83} ${r} ${r}q-${r * 0.84} ${r * 0.12} -${r} ${r}q-${r * 0.16} -${r * 0.83} -${r} -${r}q${r * 0.84} -${r * 0.16} ${r} -${r}Z`,
    c,
    sw,
  );
}
export function star(x: number, y: number, r: number, fill = yellow, sw = 2) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5,
      d = i % 2 ? r * 0.55 : r;
    return `${(x + Math.sin(a) * d).toFixed(2)},${(y - Math.cos(a) * d).toFixed(2)}`;
  });
  return path("M" + pts.join("L") + "Z", fill, sw);
}
export function heart(x: number, y: number, r: number, fill = pink, sw = 2) {
  return group(
    `translate(${x} ${y}) scale(${r / 10})`,
    path("M0 9C-22 -5 -4 -14 0 -6C4 -14 22 -5 0 9Z", fill, (sw * 10) / r),
  );
}
