import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  X,
  Plus,
  Download,
  Image,
  Copy,
  Check,
  FileDown,
  CornerDownLeft,
  Search,
  ChevronDown,
  NotebookPen,
  Type,
  File,
  Layers,
  LoaderCircle,
  FolderOpen,
  Link2,
  LockKeyhole,
} from "lucide-react";
import { type Page, type Item, type Note } from "./model";
import { Library } from "./library/Library";
import { IconBrowser } from "./icons/IconBrowser";
import { PagePreview } from "./scene";
import {
  active,
  dismiss,
  get,
  set,
  useApp,
  toast,
  goPage,
  focusItem,
  updateBook,
  updatePage,
  preferences,
  commit,
  removePage,
  includePages,
  selectedItems,
  type Dialog,
} from "./store";
import { IconButton, Toggle, type SvgIcon, onEnter } from "./ui";
import { GridChoices } from "./Menus";
import { tools } from "./Tools";
import { copyString } from "./files";
import {
  type Format,
  type Scope,
  exportBoard,
  saveNotebook,
  copyPNG,
} from "./output";
import { askImport, shareURL } from "./imports";
import { setLanguage, useLanguage } from "./i18n";

function Head({
  title,
  caption,
  action,
}: {
  title: string;
  caption?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="dialog-head">
      <div>
        <h2 id="modal-heading">{title}</h2>
        {caption && <p>{caption}</p>}
      </div>
      <div className="grow" />
      {action}
      <IconButton glyph={X} tip="Close" size={19} onClick={dismiss} />
    </div>
  );
}
function Footer({ children }: { children: React.ReactNode }) {
  return <div className="dialog-footer">{children}</div>;
}
function Rename({ pid }: { pid?: string }) {
  const book = useApp((s) => s.book);
  const [name, change] = useState(
    pid ? book.pages.find((p) => p.id === pid)?.name || "" : book.name,
  );
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    input.current!.focus();
    input.current!.select();
  }, []);
  function submit() {
    const val = name.trim();
    if (!val) return;
    if (pid) updatePage({ name: val }, pid);
    else updateBook({ name: val });
    dismiss();
  }
  return (
    <div>
      <Head title={pid ? "Rename page" : "Rename notebook"} />
      <input
        ref={input}
        className="text-field"
        value={name}
        onChange={(e) => change(e.target.value)}
        onKeyDown={onEnter(submit)}
        maxLength={90}
        aria-label={pid ? "Page name" : "Notebook name"}
        placeholder="Enter a name"
      />
      <Footer>
        <button className="btn outline" type="button" onClick={dismiss}>
          Cancel
        </button>
        <button
          type="button"
          className="btn primary"
          disabled={!name.trim()}
          onClick={submit}
        >
          Rename
        </button>
      </Footer>
    </div>
  );
}
function Confirm({ dialog }: { dialog: Dialog }) {
  const { name, target } = dialog,
    p = useApp((s) => s.book.pages.find((p) => p.id === target) || active(s));
  const note = p.notes.find((n) => n.id === target);
  const clear = name === "clear",
    isNote = name === "deleteNote";
  const title = clear
    ? "Clear the canvas?"
    : isNote
      ? "Delete this note?"
      : "Delete this page?";
  const text = clear
    ? `This removes all drawings from “${p.name}”. Your page notes will stay. You can undo this action.`
    : isNote
      ? `“${note?.title || "Untitled note"}” will be removed from this page.`
      : `“${p.name}” and all of its notes will be removed from this notebook.`;
  function run() {
    if (clear) {
      goPage(p.id);
      commit([], []);
      toast("Canvas cleared");
    } else if (isNote) {
      updatePage({ notes: p.notes.filter((n) => n.id !== target) });
      set({ noteId: "" });
      if (note)
        toast("Note deleted", {
          label: "Undo",
          run: () => {
            const prev = get().book.pages.find((pg) => pg.id === p.id);
            if (prev) updatePage({ notes: [note, ...prev.notes] }, p.id);
          },
        });
    } else removePage(p.id);
    dismiss();
  }
  return (
    <>
      <Head title={title} />
      <p className="dialog-copy">{text}</p>
      <Footer>
        <button className="btn outline" onClick={dismiss}>
          Cancel
        </button>
        <button className="btn destructive" onClick={run}>
          {clear ? "Clear canvas" : isNote ? "Delete note" : "Delete page"}
        </button>
      </Footer>
    </>
  );
}
function Preference({
  title,
  description,
  field,
}: {
  title: string;
  description?: string;
  field: "snap" | "pinTool" | "smartArrows" | "showHints";
}) {
  const value = useApp((s) => s.book.prefs[field]);
  return (
    <div className="setting-row">
      <div>
        <label>{title}</label>
        {description && <p>{description}</p>}
      </div>
      <Toggle
        label={title}
        value={value}
        onChange={(v) => preferences({ [field]: v })}
      />
    </div>
  );
}
function Settings() {
  const prefs = useApp((s) => s.book.prefs),
    saved = useApp((s) => s.saved),
    language = useLanguage();
  return (
    <>
      <Head title="Settings" />
      <div className="settings-area">
        <section className="language-setting">
          <div><h3>Language</h3><p>Choose app display language.</p></div>
          <div className="segmented" role="group" aria-label="Language">
            <button className={language === "en" ? "picked" : ""} aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
            <button className={language === "bn" ? "picked" : ""} aria-pressed={language === "bn"} onClick={() => setLanguage("bn")}>বাংলা</button>
          </div>
        </section>
        <h3>Default background for new pages</h3>
        <GridChoices
          value={prefs.grid}
          change={(grid) => preferences({ grid })}
        />
        <div className="setting-row">
          <span>Mouse wheel</span>
          <div className="segmented wheel-options">
            {(["zoom", "pan"] as const).map((wheel) => (
              <button
                key={wheel}
                className={prefs.wheel === wheel ? "picked" : ""}
                onClick={() => preferences({ wheel })}
              >
                {wheel === "zoom" ? "Zoom" : "Pan"}
              </button>
            ))}
          </div>
        </div>
        <Preference title="Snap to grid" field="snap" />
        <Preference
          title="Connect arrows to shapes"
          description="Arrows follow shapes when they move."
          field="smartArrows"
        />
        <Preference
          title="Keep drawing tool active"
          description="Draw multiple shapes without reselecting the tool."
          field="pinTool"
        />
        <Preference title="Show canvas tips" field="showHints" />
      </div>
      <div className="device-box">
        <div>
          <h3>Notebook storage</h3>
          <p>
            {saved === "session"
              ? "This window cannot autosave. Open DoodleNest Whiteboard in a regular browser tab for local storage."
              : "This browser saves your work. Backup includes pages and notes. Use Export library for saved designs and favorites."}
          </p>
        </div>
        <div className="device-actions">
          <button className="btn outline" onClick={() => saveNotebook()}>
            <Download size={15.5} />
            Backup
          </button>
          <button className="btn outline" onClick={askImport}>
            <FolderOpen size={15.5} />
            Import
          </button>
        </div>
      </div>
    </>
  );
}
const keys = [
  ["Undo", "Ctrl", "Z"],
  ["Redo", "Ctrl", "Shift", "Z"],
  ["Select all", "Ctrl", "A"],
  ["Duplicate", "Ctrl", "D"],
  ["Group", "Ctrl", "G"],
  ["Ungroup", "Ctrl", "Shift", "G"],
  ["Edit text", "Enter"],
  ["Delete", "Del"],
  ["Move in layers", "[", "]"],
  ["Fit to content", "Shift", "1"],
  ["Fit selection", "Shift", "2"],
  ["Actual size", "0"],
  ["New page", "Ctrl", "Enter"],
  ["Template library", "Shift", "T"],
  ["Insert a block", "B"],
  ["Icon packs", "Shift", "I"],
  ["Page notes", "N"],
  ["Search", "Ctrl", "K"],
  ["Save", "Ctrl", "S"],
  ["Focus mode", "F"],
  ["Cancel", "Esc"],
];
const ISSUE_URL =
  "https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new";
function Help() {
  const [tab, choose] = useState(0);
  return (
    <>
      <Head title="Help & shortcuts" />
      <div className="segmented help-tabs">
        {["Canvas", "Tools", "Shortcuts"].map((title, k) => (
          <button
            key={title}
            onClick={() => choose(k)}
            className={k === tab ? "picked" : ""}
          >
            {title}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <div className="getting-started">
          {[
            [
              "Navigate the canvas",
              "Hold Space and drag to pan, or choose the hand tool. Scroll or pinch to zoom. Use the fit button to find all your drawings.",
            ],
            [
              "Edit anything",
              "Double-click a shape, sticky note or empty space to type. Click outside the text to save. Double-tap on touchscreens.",
            ],
            [
              "Draw and connect",
              "Hold Shift while drawing to make equal sides or a straight line. Drag an arrow between two shapes to connect them.",
            ],
            [
              "Work with a group",
              "Drag a selection box or Shift-click to select multiple items. Use the formatting bar to group and align them.",
            ],
            [
              "Reuse a layout",
              "Open Templates for a new page, or Blocks to insert a group on this canvas. Use Note to board to turn a list into a diagram or checklist.",
            ],
            [
              "Pick icons",
              "Choose icons across packs or check a whole pack. Turn on Labels for editable names and Connect for arrows in selection order.",
            ],
            [
              "Keep a notebook",
              "Use New page for a fresh canvas. Open Notes to write on the current page. Back up the notebook from the title menu.",
            ],
          ].map(([head, text]) => (
            <section key={head}>
              <h3>{head}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
      ) : (
        <div className="shortcut-table">
          {(tab === 1
            ? tools.filter((t) => !!t.hotkey).map((t) => [t.name, t.hotkey])
            : keys
          ).map(([n, ...short]) => (
            <div key={n} className="shortcut-row">
              <span>{n}</span>
              {short.map((k) => (
                <kbd key={k}>{k}</kbd>
              ))}
            </div>
          ))}
        </div>
      )}
      {tab === 2 && (
        <p className="footnote">Use ⌘ in place of Ctrl on macOS.</p>
      )}
      <a
        className="help-report"
        href={ISSUE_URL}
        target="_blank"
        rel="noreferrer"
      >
        Report an issue on GitHub
      </a>
    </>
  );
}
type SearchRow = {
  title: string;
  subtitle: string;
  page: Page;
  icon: SvgIcon;
  note?: Note;
  item?: Item;
};
function SearchAll() {
  const book = useApp((s) => s.book),
    [term, change] = useState(""),
    [index, highlight] = useState(0);
  const results = useMemo(() => {
    const needle = term.trim().toLowerCase(),
      matches = (v: string) => (v || "").toLowerCase().includes(needle);
    const out: SearchRow[] = [];
    book.pages.forEach((p, k) => {
      if (matches(p.name))
        out.push({
          title: p.name,
          subtitle: `Page ${k + 1}`,
          page: p,
          icon: File,
        });
      if (!needle) return;
      for (const n of p.notes) {
        if (matches(n.title + " " + n.text))
          out.push({
            title: n.title || n.text || "Untitled note",
            subtitle: "Note · " + p.name,
            icon: NotebookPen,
            page: p,
            note: n,
          });
      }
      for (const it of p.items) {
        if (it.text && matches(it.text))
          out.push({
            title: it.text,
            subtitle: "Canvas · " + p.name,
            icon: it.type === "sticky" ? NotebookPen : Type,
            page: p,
            item: it,
          });
      }
    });
    return out.slice(0, 200);
  }, [term, book]);
  function choose(r: SearchRow) {
    goPage(r.page.id);
    if (r.item) focusItem(r.item);
    if (r.note) set({ notes: true, noteId: r.note.id });
    else set({ notes: false });
  }
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current
      ?.querySelector(".picked")
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);
  return (
    <>
      <div className="search-line">
        <Search size={20} />
        <input
          aria-label="Search notebook"
          placeholder="Search pages, notes and drawings…"
          autoFocus
          value={term}
          onChange={(e) => {
            change(e.target.value);
            highlight(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[index]) {
              e.preventDefault();
              choose(results[index]);
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              highlight(
                (index + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                  (results.length || 1),
              );
            }
          }}
        />
        <IconButton glyph={X} tip="Close" size={18} onClick={dismiss} />
      </div>
      <div className="search-head" id="modal-heading">
        {term ? "Results" : "Pages"}
      </div>
      <div className="search-results scroll" ref={list}>
        {results.map(({ title, subtitle, icon: Icon }, k) => (
          <button
            className={index === k ? "picked" : ""}
            key={k}
            onClick={() => choose(results[k])}
            onPointerMove={() => highlight(k)}
          >
            <Icon size={17} />
            <span className="single-line">{title.replaceAll("\n", " ")}</span>
            <small>{subtitle}</small>
            {index === k && <CornerDownLeft size={14} />}
          </button>
        ))}
        {!results.length && (
          <p className="muted">No matches in this notebook.</p>
        )}
      </div>
    </>
  );
}
const formats: Format[] = ["png", "svg", "pdf", "inkflow"];
const formatNames = {
  png: "PNG",
  svg: "SVG",
  pdf: "PDF",
  inkflow: "DoodleNest backup",
};
function ExportDialog() {
  const book = useApp((s) => s.book),
    p = useApp(active),
    sel = useMemo(() => selectedItems(), []);
  const [format, changeFormat] = useState<Format>("png"),
    [scope, changeScope] = useState<Scope>(sel.length ? "selection" : "page");
  const [scale, setScale] = useState(2),
    [transparent, trans] = useState(false),
    [busy, setBusy] = useState(false);
  const image = format === "png" || format === "svg";
  const items = scope === "selection" ? sel : p.items;
  function choose(next: Format) {
    if (next === format) return;
    if (next === "inkflow" || next === "pdf") changeScope("book");
    else if (scope === "book") changeScope("page");
    changeFormat(next);
  }
  async function finish() {
    setBusy(true);
    try {
      await exportBoard(format, scope, scale, transparent);
      dismiss();
      toast("Downloaded " + formatNames[format] + " file");
    } catch {
      toast("Export failed. Try a smaller size or a different format.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Head title="Export" />
      <div className="export-preview">
        <PagePreview
          paper={image && transparent ? "transparent" : p.paper}
          items={items}
          padding={0.12}
        />
        {scope === "book" && (
          <span className="pages-badge">
            <Layers size={13} />
            {book.pages.length} {book.pages.length === 1 ? "page" : "pages"}
          </span>
        )}
      </div>
      <div className="segmented formats">
        {formats.map((k) => (
          <button
            key={k}
            className={format === k ? "picked" : ""}
            onClick={() => choose(k)}
          >
            {formatNames[k]}
          </button>
        ))}
      </div>
      <div className="setting-row">
        <span>Export area</span>
        <label className="ui-select">
          <select
            aria-label="Export area"
            value={scope}
            onChange={(e) => changeScope(e.target.value as Scope)}
          >
            <option value="page">Current page</option>
            {!image && <option value="book">All pages</option>}
            {!!sel.length && format !== "inkflow" && (
              <option value="selection">Selection only</option>
            )}
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      {format === "png" && (
        <div className="setting-row">
          <span>Resolution</span>
          <div className="inline-options scales">
            {[1, 2, 3].map((k) => (
              <button
                key={k}
                className={scale === k ? "picked" : ""}
                onClick={() => setScale(k)}
              >
                {k}×
              </button>
            ))}
          </div>
        </div>
      )}
      {image && (
        <div className="setting-row">
          <span>Transparent background</span>
          <Toggle
            label="Transparent background"
            value={transparent}
            onChange={trans}
          />
        </div>
      )}
      {!image && (
        <p className="dialog-copy soft-copy">
          {format === "inkflow"
            ? "Editable .inkflow file including the drawings and page notes. Import it from the notebook menu."
            : "One sheet per canvas, ready to print. Private page notes are not included."}
        </p>
      )}
      <Footer>
        {format === "png" && (
          <button
            className="btn outline"
            disabled={busy}
            onClick={() => void copyPNG(items)}
          >
            <Copy size={16.5} />
            Copy image
          </button>
        )}
        <button className="btn primary" disabled={busy} onClick={finish}>
          {busy ? (
            <LoaderCircle size={17} className="spin" />
          ) : (
            <Download size={16.5} />
          )}{" "}
          {busy ? "Exporting…" : "Download " + formatNames[format]}
        </button>
      </Footer>
    </>
  );
}
function Share() {
  const pg = useApp(active),
    [copied, done] = useState(false);
  const url = useMemo(() => shareURL(pg), [pg]),
    input = useRef<HTMLInputElement>(null);
  const file =
    location.protocol === "file:" || !/^https?:$/.test(location.protocol);
  async function copy() {
    const ok = await copyString(url);
    if (!ok) {
      input.current?.select();
      toast("Press Ctrl + C to copy the selected link");
      return;
    }
    done(true);
    setTimeout(() => done(false), 2500);
  }
  return (
    <>
      <Head title="Share page" />
      <div className="share-overview">
        <div className="mini-preview">
          <PagePreview items={pg.items} paper={pg.paper} />
        </div>
        <div>
          <h3 className="single-line">{pg.name}</h3>
          <p>Editable snapshot</p>
        </div>
      </div>
      {url ? (
        <>
          <p className="dialog-copy">
            Anyone with this link can open a copy while this site is available.
            Future edits won’t be synced.
          </p>
          <div className="share-link">
            <label>
              <Link2 size={16} />
              <input
                readOnly
                value={url}
                ref={input}
                aria-label="Share link"
                onFocus={(e) => e.target.select()}
              />
            </label>
            <button className="btn primary" onClick={() => void copy()}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </>
      ) : (
        <p className="dialog-copy">
          {file
            ? "Download this page and send the file to someone. They can import it into their own copy of DoodleNest."
            : "This drawing is too large for a link. Share an editable page file or copy the drawing as an image instead."}
        </p>
      )}
      <div className="share-actions">
        <button
          className="btn outline"
          onClick={() =>
            saveNotebook([{ ...pg, notes: [], view: undefined }], pg.name)
          }
        >
          <FileDown size={17} />
          Download page
        </button>
        <button className="btn outline" onClick={() => void copyPNG()}>
          <Image size={17} />
          Copy image
        </button>
      </div>
      <div className="privacy">
        <LockKeyhole size={15} />
        Private page notes are not included.
      </div>
    </>
  );
}
function ImportDialog({ shared = false }: { shared: boolean }) {
  const items = useApp((s) => s.importPages) || [],
    warning = useApp((s) => s.importNote);
  const count = items.length === 1 ? "1 page" : items.length + " pages";
  return (
    <>
      <Head title={shared ? "A page was shared with you" : "Import " + count} />
      <div className="import-list scroll">
        {items.map((p) => (
          <div key={p.id} className="share-overview">
            <div className="mini-preview">
              <PagePreview items={p.items} paper={p.paper} />
            </div>
            <div>
              <h3 className="single-line">{p.name}</h3>
              <p>
                {p.items.length} objects
                {p.notes.length ? ` · ${p.notes.length} notes` : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
      <p className="dialog-copy">
        Add {shared ? "an editable copy" : count} to this notebook. Existing
        pages will stay as they are.
      </p>
      {!!warning && <p className="footnote">{warning}</p>}
      <Footer>
        <button
          className="btn outline"
          onClick={() => {
            set({ importPages: undefined });
            dismiss();
          }}
        >
          Cancel
        </button>
        <button className="btn primary" onClick={() => includePages(items)}>
          <Plus size={17} />
          Add to notebook
        </button>
      </Footer>
    </>
  );
}
function Session() {
  return (
    <>
      <Head title="Save a backup" />
      <p className="dialog-copy">
        This window cannot autosave. A notebook backup includes pages and notes.
        For saved designs and favorites, use Templates → Export library. If this
        preview blocks downloads, open DoodleNest-Whiteboard.html in a regular
        browser tab before starting new work.
      </p>
      <Footer>
        <button className="btn outline" onClick={dismiss}>
          Cancel
        </button>
        <button
          className="btn primary"
          onClick={() => {
            saveNotebook();
            dismiss();
          }}
        >
          <Download size={16} />
          Download backup
        </button>
      </Footer>
    </>
  );
}
function Inside({ dialog }: { dialog: Dialog }) {
  switch (dialog.name) {
    case "rename":
      return <Rename pid={dialog.target} />;
    case "delete":
    case "deleteNote":
    case "clear":
      return <Confirm dialog={dialog} />;
    case "icons":
      return <IconBrowser target={dialog.target} />;
    case "templates":
      return <Library target={dialog.target} file={dialog.file} />;
    case "help":
      return <Help />;
    case "settings":
      return <Settings />;
    case "search":
      return <SearchAll />;
    case "export":
      return <ExportDialog />;
    case "share":
      return <Share />;
    case "import":
      return <ImportDialog shared={dialog.target === "shared"} />;
    case "save":
      return <Session />;
  }
}
function Modal({ dialog }: { dialog: Dialog }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const underneath = document.querySelectorAll<HTMLElement>(
      ".app > .app-header, .app > .layout",
    );
    const trigger = document.activeElement;
    const focusBack =
      trigger instanceof HTMLElement &&
      !el.contains(trigger) &&
      trigger.matches(":focus-visible");
    for (const node of underneath) node.inert = true;
    const keys = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const opts = [
        ...el.querySelectorAll<HTMLElement>(
          "button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)",
        ),
      ].filter((n) => n.offsetParent !== null);
      const first = opts[0],
        last = opts[opts.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        last?.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === last) {
        first?.focus();
        e.preventDefault();
      }
    };
    if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
    el.addEventListener("keydown", keys);
    return () => {
      el.removeEventListener("keydown", keys);
      for (const node of underneath) node.inert = false;
      if (focusBack && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div
      className="dialog-cover"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        className={`dialog scroll modal-${dialog.name}`}
        ref={ref}
        aria-modal="true"
        role="dialog"
        aria-labelledby="modal-heading"
        tabIndex={-1}
      >
        <Inside dialog={dialog} />
      </div>
    </div>
  );
}
export function Dialogs() {
  const d = useApp((s) => s.dialog);
  return d ? <Modal key={d.name} dialog={d} /> : null;
}
