import { useLayoutEffect, useRef, useState } from "react";
import {
  Plus,
  LayoutGrid,
  Blocks,
  BookPlus,
  TextCursorInput,
  Search,
  FolderOpen,
  Download,
  FileDown,
  Save,
  Settings,
  CircleHelp,
  Copy,
  CopyPlus,
  Trash2,
  ArrowUp,
  ArrowDown,
  FilePlus2,
  Group,
  Ungroup,
  Clipboard,
  Scissors,
  SquareDashedMousePointer,
  NotebookPen,
  PenLine,
  Type,
  Check,
  StickyNote,
  Sticker,
  SmilePlus,
  Image,
  ZoomIn,
  ChevronRight,
  ChevronLeft,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  AlignLeft,
  AlignRight,
  AlignCenter,
  Bold,
  Minus,
  RotateCcw,
  BrushCleaning,
  BringToFront,
  SendToBack,
} from "lucide-react";
import {
  type MenuState,
  type Alignment,
  useApp,
  get,
  set,
  page,
  active,
  addPage,
  duplicatePage,
  movePage,
  openDialog,
  selectAll,
  zoomFit,
  changeZoom,
  paintFor,
  applyPaint,
  selectedItems,
  duplicateItems,
  removeSelection,
  startEdit,
  groupItems,
  reorder,
  addSticker,
  preferences,
  updatePage,
  alignItems,
  toast,
} from "./store";
import { type Font, families, fontNames } from "./fonts";
import {
  type Grid,
  type Item,
  isTextual,
  isPen,
  isLine,
  COLORS,
  FILLS,
  PAPERS,
  stamps,
  clamp,
  newNote,
} from "./model";
import {
  MenuRow as Row,
  MenuDivider as Rule,
  Toggle,
  IconButton,
  FitIcon,
  type SvgIcon,
  onEnter,
} from "./ui";
import { Art, stampNames } from "./art";
import { tools, chooseTool } from "./Tools";
import { requestSave } from "./files";
import { askImport } from "./imports";
import { copyPNG, saveNotebook } from "./output";
import { menuCopy, menuPaste, hasCopy } from "./commands";
import { draftAt } from "./gestures";

const close = () => set({ menu: null });
function FileMenu() {
  return (
    <div className="file-menu">
      <Row icon={FilePlus2} shortcut="Ctrl + Enter" onClick={() => addPage()}>
        New page
      </Row>
      <Row
        icon={LayoutGrid}
        shortcut="⇧ + T"
        onClick={() => openDialog("templates")}
      >
        Templates
      </Row>
      <Row
        icon={Search}
        shortcut="Ctrl + K"
        onClick={() => openDialog("search")}
      >
        Search notebook
      </Row>
      <Row icon={TextCursorInput} onClick={() => openDialog("rename")}>
        Rename notebook
      </Row>
      <Rule />
      <Row icon={Save} shortcut="Ctrl + S" onClick={() => void requestSave()}>
        Save now
      </Row>
      <Row
        icon={FolderOpen}
        shortcut="Ctrl + O"
        onClick={askImport}
        className="import-link"
      >
        Import file<small>DoodleNest backup or Excalidraw</small>
      </Row>
      <Row icon={FileDown} onClick={() => saveNotebook()}>
        Download backup
      </Row>
      <Row
        icon={Download}
        shortcut="Ctrl + ⇧ + S"
        onClick={() => openDialog("export")}
      >
        Export
      </Row>
      <Rule />
      <Row icon={Settings} onClick={() => openDialog("settings")}>
        Settings
      </Row>
      <Row icon={CircleHelp} shortcut="?" onClick={() => openDialog("help")}>
        Help & shortcuts
      </Row>
    </div>
  );
}
function PageMenu({ pid }: { pid: string }) {
  const pages = useApp((s) => s.book.pages),
    idx = pages.findIndex((p) => p.id === pid),
    p = pages[idx];
  if (!p) return null;
  return (
    <div className="page-menu">
      <Row icon={TextCursorInput} onClick={() => openDialog("rename", pid)}>
        Rename page
      </Row>
      <Row icon={Copy} onClick={() => duplicatePage(pid)}>
        Duplicate page
      </Row>
      <Row
        icon={BookPlus}
        disabled={!p.items.length}
        onClick={() => openDialog("templates", "save:" + pid)}
      >
        Save as template
      </Row>
      <Row icon={FileDown} onClick={() => saveNotebook([p], p.name)}>
        Download page
      </Row>
      <Rule />
      <Row
        icon={ArrowUp}
        disabled={!idx}
        onClick={() => movePage(pid, idx - 1)}
      >
        Move up
      </Row>
      <Row
        icon={ArrowDown}
        disabled={idx === pages.length - 1}
        onClick={() => movePage(pid, idx + 1)}
      >
        Move down
      </Row>
      <Rule />
      <Row
        icon={BrushCleaning}
        disabled={!p.items.length}
        onClick={() => openDialog("clear", pid)}
      >
        Clear canvas
      </Row>
      <Row icon={Trash2} danger onClick={() => openDialog("delete", pid)}>
        Delete page
      </Row>
    </div>
  );
}
function ExtraTools({ m }: { m: MenuState }) {
  const w = useApp((s) => s.stage.w),
    tool = useApp((s) => s.tool);
  const cutoff = w < 368 ? 0 : w < 412 ? 1 : w < 560 ? 2 : 3;
  return (
    <div className="extra-menu">
      <div className="menu-title">More tools</div>
      {tools
        .filter((t) => (t.priority || 0) > cutoff)
        .map((t) => (
          <Row
            key={t.id}
            icon={t.icon}
            marked={tool === t.id}
            shortcut={t.hotkey}
            onClick={() => chooseTool(t.id)}
          >
            {t.name}
          </Row>
        ))}
      <Rule />
      <Row
        icon={SmilePlus}
        shortcut="⇧ + I"
        onClick={() => openDialog("icons")}
      >
        Icon packs
      </Row>
      <Row
        icon={Sticker}
        onClick={() => set({ menu: { ...m, name: "stamps" } })}
      >
        Stickers
        <ChevronRight size={15} />
      </Row>
      <Row
        icon={LayoutGrid}
        shortcut="⇧ + T"
        onClick={() => openDialog("templates")}
      >
        Templates
      </Row>
      <Row
        icon={Blocks}
        shortcut="B"
        onClick={() => openDialog("templates", "blocks")}
      >
        Blocks
      </Row>
      <Rule />
      <Row
        icon={BrushCleaning}
        disabled={!page().items.length}
        onClick={() => openDialog("clear", page().id)}
      >
        Clear canvas
      </Row>
    </div>
  );
}
function StampMenu({ m }: { m: MenuState }) {
  return (
    <div className="sticker-menu">
      <div className="sticker-heading">
        <IconButton
          tip="Back to tools"
          glyph={ChevronLeft}
          size={18}
          onClick={() => set({ menu: { ...m, name: "more" } })}
        />
        Stickers
      </div>
      <div className="stamp-grid">
        {stamps.map((name) => {
          const label =
            stampNames[name] || name[0].toUpperCase() + name.slice(1);
          return (
            <button
              key={name}
              onClick={() => addSticker(name)}
              aria-label={label}
              data-tip={label}
            >
              <svg
                viewBox={
                  name === "underline" || name === "tape"
                    ? "-5 -37 110 110"
                    : "-5 -5 110 110"
                }
                width="39"
                height="39"
              >
                <Art
                  name={name}
                  w={100}
                  h={
                    name === "underline" || name === "tape"
                      ? 25
                      : name === "rocket"
                        ? 86
                        : 100
                  }
                />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
const gridNames: Record<Grid, string> = {
  dots: "Dots",
  squares: "Grid",
  lines: "Lines",
  blank: "Blank",
};
export function GridChoices({
  value,
  change,
}: {
  value: Grid;
  change: (v: Grid) => void;
}) {
  return (
    <div className="grid-types">
      {(Object.keys(gridNames) as Grid[]).map((g) => (
        <button
          key={g}
          className={"grid-choice " + (g === value ? "picked" : "")}
          onClick={() => change(g)}
          aria-pressed={value === g}
        >
          <i className={"grid-tile " + g} />
          {gridNames[g]}
        </button>
      ))}
    </div>
  );
}
function GridMenu() {
  const p = useApp(active),
    snap = useApp((s) => s.book.prefs.snap);
  return (
    <div className="grid-menu small-pad">
      <div className="menu-title">Canvas background</div>
      <GridChoices value={p.grid} change={(grid) => updatePage({ grid })} />
      <div className="menu-title">Paper color</div>
      <div className="swatches papers">
        {PAPERS.map((color, k) => (
          <button
            key={color}
            className={p.paper === color ? "picked" : ""}
            aria-label={
              ["White", "Cream", "Light blue", "Lilac", "Mint", "Rose"][k]
            }
            onClick={() => updatePage({ paper: color })}
            style={{ backgroundColor: color }}
          >
            {p.paper === color && <Check size={14} />}
          </button>
        ))}
      </div>
      <Rule />
      <div className="setting-row compact-row">
        <span>Snap to grid</span>
        <Toggle
          label="Snap to grid"
          value={snap}
          onChange={(snap) => preferences({ snap })}
        />
      </div>
    </div>
  );
}
function ZoomMenu() {
  const sel = useApp((s) => s.selected),
    z = useApp((s) => s.view.z);
  const [value, write] = useState(String(Math.round(z * 100)));
  function go(v: number) {
    changeZoom(clamp(v / 100, 0.02, 12));
    close();
  }
  const submit = () => go(Number(value) || 100);
  return (
    <div className="zoom-menu">
      <div className="percentage">
        <label>Zoom</label>
        <input
          type="number"
          value={value}
          onChange={(e) => write(e.target.value)}
          min="2"
          max="1200"
          aria-label="Custom zoom"
          onKeyDown={onEnter(submit)}
        />
        <span>%</span>
        <button type="button" onClick={submit} className="btn light">
          Set
        </button>
      </div>
      <Rule />
      <Row
        icon={FitIcon}
        shortcut="⇧ + 1"
        onClick={() => {
          zoomFit();
        }}
      >
        Fit to content
      </Row>
      <Row
        icon={SquareDashedMousePointer}
        disabled={!sel.length}
        shortcut="⇧ + 2"
        onClick={() => zoomFit(true)}
      >
        Fit selection
      </Row>
      <Row icon={RotateCcw} shortcut="0" onClick={() => go(100)}>
        Actual size
      </Row>
    </div>
  );
}
function NoteMenu() {
  const p = useApp(active),
    id = useApp((s) => s.noteId);
  return (
    <div className="notes-menu">
      <Row
        icon={Plus}
        onClick={() => {
          set({ noteId: "new", menu: null });
          document.querySelector<HTMLInputElement>(".note-edit input")?.focus();
        }}
      >
        New note
      </Row>
      {!!p.notes.length && (
        <>
          <Rule />
          {p.notes.map((n) => (
            <Row
              key={n.id}
              icon={NotebookPen}
              marked={(id || p.notes[0]?.id) === n.id}
              onClick={() => set({ noteId: n.id, menu: null })}
            >
              {n.title || n.text.split("\n")[0] || "Untitled note"}
            </Row>
          ))}
        </>
      )}
    </div>
  );
}
const labels: Record<string, string> = {
  transparent: "No fill",
  "#202127": "Ink",
  "#ffffff": "White",
  "#3d77ea": "Blue",
  "#694ce1": "Violet",
  "#ed513f": "Red",
  "#27a777": "Green",
  "#f09827": "Orange",
  "#e05388": "Pink",
  "#d8caff": "Lilac",
  "#ffcedc": "Blush pink",
  "#c2ddff": "Sky blue",
  "#b8f0d8": "Mint",
  "#ffeb99": "Yellow",
  "#ffd3ae": "Peach",
  "#626575": "Gray",
  "#f7cb26": "Yellow",
};
function Swatch({
  c,
  picked,
  select,
}: {
  c: string;
  picked: boolean;
  select: () => void;
}) {
  const light =
    c === "transparent" ||
    [1, 3, 5]
      .map((i) => parseInt(c.slice(i, i + 2), 16))
      .reduce((a, b) => a + b, 0) > 490;
  return (
    <button
      style={{ backgroundColor: c, color: light ? "#171924" : "white" }}
      className={`${picked ? "picked" : ""} ${c === "transparent" ? "no-color" : ""}`}
      aria-pressed={picked}
      aria-label={labels[c] || c}
      data-tip={labels[c] || c}
      onClick={select}
    >
      {picked && c !== "transparent" && <Check size={15} />}
    </button>
  );
}
function ColorMenu({ fill }: { fill: boolean }) {
  const tool = useApp((s) => s.tool),
    sel = useApp((s) => s.selected);
  useApp((s) => s.paint);
  const it = selectedItems()[0],
    paint = it || paintFor(tool),
    kind = it?.type || tool;
  const prop = fill ? "fill" : "color",
    current = paint[prop];
  const [value, write] = useState(
    current === "transparent" ? "#ffffff" : current,
  );
  const colors = fill
    ? kind === "sticky"
      ? ["#ffed91", ...FILLS.slice(1)]
      : FILLS
    : COLORS;
  function useColor(c: string) {
    if (/^#[0-9a-f]{6}$/i.test(c) || c === "transparent")
      applyPaint({ [prop]: c });
  }
  return (
    <div className="color-menu small-pad">
      <div className="menu-title">
        {fill
          ? "Fill color"
          : kind === "icon"
            ? "Icon outline & label"
            : kind === "text" || kind === "sticky"
              ? "Text color"
              : "Stroke color"}
      </div>
      <div className="swatches">
        {colors.map((c) => (
          <Swatch
            key={c}
            c={c}
            picked={current === c}
            select={() => useColor(c)}
          />
        ))}
      </div>
      <div className="custom-color">
        <label
          data-tip="Custom color"
          style={{ background: /^#[0-9a-f]{6}$/i.test(value) ? value : "#eee" }}
        >
          <input
            aria-label="Custom color"
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <input
          className="color-code"
          aria-label="Hex code"
          onKeyDown={onEnter(() => useColor(value))}
          value={value}
          onChange={(e) => write(e.target.value)}
          maxLength={7}
          pattern="#[A-Fa-f0-9]{6}"
          required
        />
        <button
          type="button"
          onClick={() => useColor(value)}
          disabled={!/^#[0-9a-f]{6}$/i.test(value)}
          className="btn light"
        >
          Apply
        </button>
      </div>
      {!fill && !!sel.length && (
        <div className="opacity-row">
          <Rule />
          <div className="menu-title">Opacity</div>
          <div className="inline-options">
            {[0.25, 0.5, 0.75, 1].map((n) => (
              <button
                key={n}
                className={paint.opacity === n ? "picked" : ""}
                onClick={() => applyPaint({ opacity: n })}
              >
                {n * 100}%
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
function StrokeMenu() {
  const tool = useApp((s) => s.tool),
    sel = useApp((s) => s.selected);
  useApp((s) => s.paint);
  useApp((s) => active(s).items);
  const it = selectedItems()[0],
    paint = it || paintFor(tool),
    kind = it?.type || tool;
  const apply = (update: Partial<Item>) => applyPaint(update, true);
  return (
    <div className="stroke-menu small-pad">
      <div className="menu-title">Stroke width</div>
      <div className="inline-options">
        {[1.4, 2.4, 4.25, 7].map((v, i) => (
          <button
            key={v}
            aria-label={["Thin", "Regular", "Thick", "Extra thick"][i]}
            onClick={() => apply({ sw: v })}
            className={paint.sw === v ? "picked" : ""}
          >
            <i className="stroke-example" style={{ height: v }} />
          </button>
        ))}
      </div>
      {(!isPen(kind) || sel.length > 1) && (
        <>
          <div className="menu-title">Line style</div>
          <div className="inline-options">
            {(["sketch", "solid", "dashed"] as const).map((style, i) => (
              <button
                key={style}
                aria-label={["Sketch", "Solid", "Dashed"][i]}
                className={paint.lineStyle === style ? "picked" : ""}
                onClick={() => apply({ lineStyle: style })}
              >
                <svg
                  width="33"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                >
                  <path
                    strokeDasharray={i === 2 ? "5 4" : undefined}
                    d={i === 0 ? "M2 11Q9 5 16 10T31 7" : "M2 9h29"}
                  />
                </svg>
              </button>
            ))}
          </div>
        </>
      )}
      {(kind === "rect" || sel.length > 1) && (
        <>
          <Rule />
          <div className="setting-row compact-row">
            <span>Rounded corners</span>
            <Toggle
              label="Rounded corners"
              value={paint.round}
              onChange={(round) => apply({ round })}
            />
          </div>
        </>
      )}
      {it && isLine(kind) && sel.length === 1 && (
        <>
          <Rule />
          <div className="setting-row compact-row">
            <span>Arrowhead</span>
            <Toggle
              label="Arrowhead"
              value={kind === "arrow"}
              onChange={(v) => apply({ type: v ? "arrow" : "line" })}
            />
          </div>
        </>
      )}
    </div>
  );
}
function TypeMenu() {
  const tool = useApp((s) => s.tool);
  useApp((s) => s.paint);
  useApp((s) => active(s).items);
  const it = selectedItems()[0],
    paint = it || paintFor(tool);
  const apply = (p: Partial<Item>) => applyPaint(p, true);
  const [text, change] = useState("");
  function commitSize() {
    if (Number(text) > 0) apply({ size: clamp(Number(text), 6, 360) });
    change("");
  }
  return (
    <div className="type-menu small-pad">
      <div className="menu-title">Font</div>
      <div className="type-families">
        {(Object.keys(families) as Font[]).map((font) => (
          <button
            key={font}
            style={{
              fontFamily: families[font],
              fontSize: font === "script" ? 20 : font === "mono" ? 12 : 13.5,
            }}
            onClick={() => apply({ font })}
            className={paint.font === font ? "picked" : ""}
          >
            {fontNames[font]}
          </button>
        ))}
      </div>
      <div className="type-options">
        <div className="step-size">
          <IconButton
            glyph={Minus}
            size={14}
            tip="Smaller text"
            onClick={() => apply({ size: clamp(paint.size - 2, 6, 360) })}
          />
          <input
            type="number"
            aria-label="Font size"
            placeholder={String(Math.round(paint.size))}
            value={text}
            onChange={(e) => change(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitSize();
                e.currentTarget.blur();
              }
            }}
            onBlur={commitSize}
          />
          <IconButton
            glyph={Plus}
            size={14}
            tip="Larger text"
            onClick={() => apply({ size: clamp(paint.size + 2, 6, 360) })}
          />
        </div>
        <IconButton
          active={paint.weight >= 600}
          tip="Bold"
          glyph={Bold}
          size={17}
          onClick={() => apply({ weight: paint.weight >= 600 ? 440 : 690 })}
        />
        {it &&
          (["left", "center", "right"] as const).map((a, k) => (
            <IconButton
              key={a}
              glyph={[AlignLeft, AlignCenter, AlignRight][k]}
              size={16}
              tip={"Align " + a}
              active={paint.align === a}
              onClick={() => apply({ align: a })}
            />
          ))}
      </div>
    </div>
  );
}
function ArrangeMenu() {
  const links: [Alignment, SvgIcon, string][] = [
    ["left", AlignStartVertical, "Left"],
    ["hcenter", AlignCenterVertical, "Horizontal center"],
    ["right", AlignEndVertical, "Right"],
    ["top", AlignStartHorizontal, "Top"],
    ["vcenter", AlignCenterHorizontal, "Vertical center"],
    ["bottom", AlignEndHorizontal, "Bottom"],
  ];
  return (
    <div className="arrange-menu">
      <div className="menu-title">Align objects</div>
      {links.map(([id, Icon, name]) => (
        <Row key={id} icon={Icon} onClick={() => alignItems(id)}>
          {name}
        </Row>
      ))}
    </div>
  );
}
function ActionMenu({ m }: { m: MenuState }) {
  const sel = useApp((s) => s.selected),
    v = useApp((s) => s.view);
  const selected = selectedItems(),
    it = sel.length === 1 ? selected[0] : null,
    p = page(),
    at = m.point || v;
  const group =
    !!selected[0]?.group &&
    selected.every((i) => i.group === selected[0].group);
  if (!sel.length)
    return (
      <div className="context-menu">
        <Row
          icon={Type}
          onClick={() => {
            const t = draftAt(at, "text", v.z);
            startEdit(
              {
                ...t,
                y: t.y - t.size * 0.55,
                auto: true,
                w: 160,
                h: t.size * 1.3,
              },
              true,
            );
          }}
        >
          Add text
        </Row>
        <Row
          icon={StickyNote}
          onClick={() => {
            const t = draftAt(at, "sticky", v.z);
            startEdit(
              { ...t, x: at.x - 86, y: at.y - 86, w: 172, h: 172 },
              true,
            );
          }}
        >
          Add sticky note
        </Row>
        <Row
          icon={Blocks}
          shortcut="B"
          onClick={() => openDialog("templates", "blocks")}
        >
          Insert block
        </Row>
        <Row
          icon={SmilePlus}
          shortcut="⇧ + I"
          onClick={() => openDialog("icons")}
        >
          Insert icons
        </Row>
        <Rule />
        <Row
          icon={Clipboard}
          disabled={!hasCopy()}
          onClick={() => menuPaste(at)}
          shortcut="Ctrl + V"
        >
          Paste
        </Row>
        <Row
          icon={SquareDashedMousePointer}
          disabled={!p.items.length}
          shortcut="Ctrl + A"
          onClick={selectAll}
        >
          Select all
        </Row>
        <Row icon={FitIcon} shortcut="⇧ + 1" onClick={() => zoomFit()}>
          Fit to content
        </Row>
        <Rule />
        <Row
          icon={BrushCleaning}
          disabled={!p.items.length}
          danger
          onClick={() => openDialog("clear", p.id)}
        >
          Clear canvas
        </Row>
      </div>
    );
  function saveAsNote(it: Item) {
    const n = newNote("", it.text || "");
    updatePage({ notes: [n, ...p.notes] });
    set({
      menu: null,
      notes: true,
      noteId: n.id,
      sidebar: innerWidth >= 940 && get().sidebar,
      selected: [],
    });
    toast("Copied to page notes");
  }
  return (
    <div className="context-menu">
      {it && isTextual(it.type) && (
        <Row
          icon={PenLine}
          shortcut="Enter"
          onClick={() => startEdit(it, false, true)}
        >
          Edit text
        </Row>
      )}
      {it?.text && (
        <Row icon={NotebookPen} onClick={() => saveAsNote(it)}>
          Save as note
        </Row>
      )}
      <Row icon={BookPlus} onClick={() => openDialog("templates", "selection")}>
        Save as block
      </Row>
      <Row icon={Copy} shortcut="Ctrl + C" onClick={() => menuCopy()}>
        Copy
      </Row>
      <Row
        icon={Image}
        onClick={() => {
          close();
          void copyPNG(selected);
        }}
      >
        Copy as PNG
      </Row>
      <Row icon={Scissors} shortcut="Ctrl + X" onClick={() => menuCopy(true)}>
        Cut
      </Row>
      {hasCopy() && (
        <Row icon={Clipboard} onClick={() => menuPaste(at)} shortcut="Ctrl + V">
          Paste here
        </Row>
      )}
      <Row icon={CopyPlus} shortcut="Ctrl + D" onClick={() => duplicateItems()}>
        Duplicate
      </Row>
      <Rule />
      {sel.length > 1 && (
        <Row icon={group ? Ungroup : Group} onClick={() => groupItems(group)}>
          {group ? "Ungroup" : "Group"}
        </Row>
      )}
      <Row icon={BringToFront} shortcut="]" onClick={() => reorder(true)}>
        Bring to front
      </Row>
      <Row icon={SendToBack} shortcut="[" onClick={() => reorder(false)}>
        Send to back
      </Row>
      <Row icon={ZoomIn} shortcut="⇧ + 2" onClick={() => zoomFit(true)}>
        Fit selection
      </Row>
      <Rule />
      <Row icon={Trash2} danger shortcut="Del" onClick={removeSelection}>
        Delete
      </Row>
    </div>
  );
}
function Body({ m }: { m: MenuState }) {
  switch (m.name) {
    case "file":
      return <FileMenu />;
    case "page":
      return <PageMenu pid={m.target!} />;
    case "more":
      return <ExtraTools m={m} />;
    case "stamps":
      return <StampMenu m={m} />;
    case "grid":
      return <GridMenu />;
    case "zoom":
      return <ZoomMenu />;
    case "note":
      return <NoteMenu />;
    case "color":
    case "fill":
      return <ColorMenu fill={m.name === "fill"} />;
    case "stroke":
      return <StrokeMenu />;
    case "type":
      return <TypeMenu />;
    case "arrange":
      return <ArrangeMenu />;
    case "actions":
    case "context":
      return <ActionMenu m={m} />;
    default:
      return null;
  }
}
function Floating({ menu: m }: { menu: MenuState }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!,
      a = m.anchor;
    const place = () => {
      const w = node.offsetWidth,
        h = node.offsetHeight;
      let left =
        m.align === "center"
          ? a.x + (a.w - w) / 2
          : m.align === "end"
            ? a.x + a.w - w
            : a.x;
      const gap = m.name === "context" ? 3 : 8;
      let top = a.y + a.h + gap;
      if (m.up || (top + h > innerHeight - 8 && a.y - h - gap > 8))
        top = a.y - h - gap;
      node.style.left = clamp(left, 8, innerWidth - w - 8) + "px";
      node.style.top = clamp(top, 8, innerHeight - h - 8) + "px";
    };
    const outside = (event: PointerEvent) => {
      const target = event.target as Element;
      if (node.contains(target) || target.closest(`[data-trigger="${m.name}"]`))
        return;
      close();
    };
    const scroll = (e: Event) => {
      if (e.target instanceof Node && node.contains(e.target)) return;
      close();
    };
    const observer = new ResizeObserver(place);
    observer.observe(node);
    place();
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", close);
    document.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("scroll", scroll, true);
      observer.disconnect();
    };
  }, [m]);
  return (
    <div
      role="menu"
      className="popup scroll"
      ref={ref}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Body m={m} />
    </div>
  );
}
export function Menus() {
  const menu = useApp((s) => s.menu);
  return menu ? <Floating menu={menu} key={menu.name} /> : null;
}
