import { deflateSync, inflateSync, strToU8, strFromU8 } from "fflate";
import {
  newItem,
  newPage,
  newNote,
  type Item,
  type Page,
  type Stamp,
  type Binding,
  type Grid,
  stamps,
  kinds,
  type Kind,
  clamp,
  INK,
  PAPER,
  isPen,
} from "./model";
import { set, openDialog, toast } from "./store";
import { fromExcalidraw } from "./exchange";
import { families } from "./fonts";
import { iconById } from "./icons/catalog";
import { htmlFilePicker } from "./files";

function record(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}
const str = (v: unknown, limit = 500) =>
  typeof v === "string" ? v.slice(0, limit) : "";
const num = (v: unknown, def = 0, max = 2000000) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, -max, max) : def;
const color = (value: unknown, fallback: string) =>
  typeof value === "string" && /^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(value)
    ? value
    : fallback;
const identifier = (v: unknown) =>
  typeof v === "string" && /^[\w-]{1,90}$/.test(v) ? v : undefined;
function binding(v: unknown): Binding | undefined {
  if (!record(v) || !identifier(v.id)) return;
  return { id: identifier(v.id)!, u: num(v.u, 0, 4), v: num(v.v, 0, 4) };
}
function readItem(v: unknown): Item {
  if (!record(v) || !kinds.includes(v.type as Kind))
    throw new Error("Not a DoodleNest element");
  const type = v.type as Kind;
  const it = newItem(
    type,
    num(v.x),
    num(v.y),
    Math.max(0, num(v.w, 1, 500000)),
    Math.max(0, num(v.h, 1, 500000)),
  );
  if (type === "icon") {
    if (typeof v.icon !== "string" || !iconById.has(v.icon))
      throw new Error("Unknown icon");
    it.icon = v.icon;
  }
  if (type === "image") {
    if (
      typeof v.src !== "string" ||
      !/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(v.src)
    )
      throw new Error("Unsupported image");
    it.src = v.src;
  }
  if (isPen(type)) {
    if (typeof v.path !== "string" || !/^M[\.\d\s+,\-eEQqLlZz]+$/.test(v.path))
      throw new Error("Unsupported stroke");
    it.path = v.path;
    it.pw = Math.max(0.001, num(v.pw, 1));
    it.ph = Math.max(0.001, num(v.ph, 1));
  }
  it.id = identifier(v.id) || it.id;
  it.seed = Math.abs(Math.floor(num(v.seed, it.seed))) || 1;
  it.color = color(v.color, INK);
  it.fill = color(v.fill, "transparent");
  it.sw = clamp(num(v.sw, 2.4), 0, 220);
  it.angle = num(v.angle) % 360;
  it.round = !!v.round;
  it.opacity = clamp(num(v.opacity, 1), 0, 1);
  if (v.lineStyle === "solid" || v.lineStyle === "dashed")
    it.lineStyle = v.lineStyle;
  if (v.align === "left" || v.align === "right") it.align = v.align;
  if (typeof v.text === "string") it.text = str(v.text, 60000);
  if (typeof v.font === "string" && Object.keys(families).includes(v.font))
    it.font = v.font as Item["font"];
  it.size = clamp(num(v.size, 24), 0.5, 600);
  it.weight = clamp(num(v.weight, 460), 100, 900);
  it.auto = !!v.auto;
  it.leading = v.leading ? clamp(num(v.leading, 1.2), 0.75, 4) : undefined;
  if (v.list === "checks" || v.list === "dots") it.list = v.list;
  if (Array.isArray(v.checked)) it.checked = v.checked.filter(Number.isInteger);
  it.flipX = !!v.flipX;
  it.flipY = !!v.flipY;
  it.bend = num(v.bend);
  it.from = binding(v.from);
  it.to = binding(v.to);
  it.group = identifier(v.group);
  if (stamps.includes(v.stamp as Stamp)) it.stamp = v.stamp as Stamp;
  if (
    v.decor === "tape" ||
    v.decor === "smiley" ||
    v.decor === "tapedSmile" ||
    v.decor === "underline"
  )
    it.decor = v.decor;
  return it;
}
export function parsePage(val: unknown): Page {
  if (!record(val) || !Array.isArray(val.items) || val.items.length > 50000)
    throw new Error("Invalid page");
  const items = val.items.map(readItem);
  if (new Set(items.map((it) => it.id)).size !== items.length)
    throw new Error("Invalid item identifiers");
  const pg = newPage(str(val.name, 130) || "Imported page", items);
  if (["dots", "squares", "lines", "blank"].includes(String(val.grid)))
    pg.grid = val.grid as Grid;
  pg.paper = color(val.paper, PAPER);
  if (Array.isArray(val.notes))
    pg.notes = val.notes
      .filter(record)
      .map((n) => newNote(str(n.title, 150), str(n.text, 1000000)));
  return pg;
}
function loadDialog(pages: Page[], shared = false, importNote = "") {
  if (!pages.length) throw new Error("No pages found");
  set({ importPages: pages, importNote });
  openDialog("import", shared ? "shared" : "");
}
export async function importFile(f: File) {
  if (/\.(inklib|excalidrawlib)$/i.test(f.name)) {
    openDialog("templates", "mine", f);
    return;
  }
  if (f.size > 85_000_000) {
    toast("Please choose a drawing file under 85 MB");
    return;
  }
  try {
    const data = JSON.parse(await f.text());
    if (
      record(data) &&
      (data.type === "excalidrawlib" || data.format === "inkflow-library")
    ) {
      openDialog("templates", "mine", f);
      return;
    }
    if (record(data) && data.type === "excalidraw") {
      const imported = fromExcalidraw(data, f.name);
      loadDialog([imported.page], false, imported.warning);
      return;
    }
    if (
      !record(data) ||
      data.version !== 1 ||
      !Array.isArray(data.pages) ||
      data.pages.length > 1000
    )
      throw new Error();
    loadDialog(data.pages.map(parsePage));
  } catch {
    toast("Could not read this file. Choose an .inkflow or .excalidraw file.");
  }
}
export function askImport() {
  set({ menu: null, dialog: null });
  htmlFilePicker(
    ".inkflow,.excalidraw,.inklib,.excalidrawlib,.json,application/json",
    (file) => void importFile(file),
  );
}
export function shareURL(pg: Page) {
  if (!/^https?:$/.test(location.protocol) || location.origin === "null")
    return "";
  const text = JSON.stringify({
    name: pg.name,
    grid: pg.grid,
    paper: pg.paper,
    items: pg.items,
  });
  if (text.length > 365000) return "";
  const zip = deflateSync(strToU8(text), { level: 6 });
  if (zip.length > 48000) return "";
  let chars = "";
  for (const byte of zip) chars += String.fromCharCode(byte);
  const base = btoa(chars)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  return location.origin + location.pathname + "#drawing=" + base;
}
export function fromURL() {
  const hash = location.hash;
  if (!hash.startsWith("#drawing=")) return;
  try {
    if (hash.length > 70000) throw new Error();
    const data = atob(hash.slice(9).replaceAll("-", "+").replaceAll("_", "/"));
    const json = inflateSync(
      Uint8Array.from(data, (c) => c.charCodeAt(0)),
      { out: new Uint8Array(1_500_000) },
    );
    const imported = parsePage(JSON.parse(strFromU8(json)));
    imported.notes = [];
    loadDialog([imported], true);
  } catch {
    toast("This link is incomplete or unreadable.");
  }
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {}
}
