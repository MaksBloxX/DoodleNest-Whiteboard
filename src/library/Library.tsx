import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  X,
  Search,
  LayoutGrid,
  Blocks,
  FolderHeart,
  FolderOpen,
  Heart,
  History,
  Plus,
  Minus,
  WandSparkles,
  SmilePlus,
  ArrowRight,
  Trash2,
  Pencil,
  Download,
  Upload,
  ArrowDownToLine,
  SquareDashedMousePointer,
  FilePlus2,
  File,
  Scan,
  Save,
} from "lucide-react";
import { IconButton, onEnter } from "../ui";
import {
  useApp,
  active,
  selectedItems,
  dismiss,
  addPage,
  openDialog,
} from "../store";
import { type Page, type Item } from "../model";
import { PagePreview } from "../scene";
import { htmlFilePicker } from "../files";
import { Back, BuilderView, Palettes } from "./BuilderView";
import { ListArtwork, LibraryMark } from "./LibraryArt";
import {
  pages,
  blocks,
  catalog,
  PAGE_CATS,
  BLOCK_CATS,
  type Entry,
  type EntryKind,
} from "./catalog";
import {
  empty,
  toggleFavorite,
  personalEntry,
  savePersonal,
  deleteItem,
  renameItem,
  applyLayout,
  readCollection,
  downloadLibrary,
  addCollection,
  type Incoming,
} from "./actions";
import { recolor } from "./kit";
import { allIcons } from "../icons/catalog";

type Tab = "templates" | "blocks" | "favorites" | "recent" | "mine";
type Detail =
  | { mode: "preview"; key: string }
  | { mode: "builder" }
  | { mode: "save"; page?: string; kind?: EntryKind }
  | { mode: "import"; pack: Incoming };

const filters = ["All", "Templates", "Blocks"];
const normalize = (str: string) =>
  str
    .toLocaleLowerCase()
    .normalize("NFC")
    .replace(/[-_/.,]/g, " ")
    .trim();
const keyText = (entry: Entry) =>
  normalize(
    [
      entry.title,
      entry.category,
      entry.keywords,
      entry.kind === "page" ? entry.about : "",
    ].join(" "),
  );
const starterText = new Map(
  catalog.map((entry) => [entry.key, keyText(entry)]),
);
function match(entry: Entry, query: string) {
  const haystack = starterText.get(entry.key) || keyText(entry);
  return normalize(query)
    .split(/\s+/)
    .every((term) => haystack.includes(term));
}
// Avoid constructing full SVG scenes for off-screen search results or packs.
const CardArt = memo(function CardArt({
  entry,
  index,
}: {
  entry: Entry;
  index: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, show] = useState(false);
  const priority = index < 6;
  useLayoutEffect(() => {
    if (priority) return;
    const node = ref.current!;
    if (!("IntersectionObserver" in window)) {
      show(true);
      return;
    }
    // Fast filtering can queue both an exit and an entry before a paint.
    // Only the latest record describes the current position of this card.
    const observer = new IntersectionObserver(
      (records) => {
        show(records[records.length - 1].isIntersecting);
      },
      { root: node.closest(".lib-scroll"), rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [index, priority]);
  const p = priority || seen ? entry.getPage() : null;
  return (
    <span className="lib-card-paper" ref={ref}>
      {p && (
        <PagePreview
          items={p.items}
          paper={entry.kind === "block" ? "transparent" : p.paper}
          padding={entry.kind === "page" ? 0.09 : 0.105}
        />
      )}
    </span>
  );
});
function Favorite({ entry, on }: { entry: Entry; on: boolean }) {
  const label = on ? "Remove from favorites" : "Add to favorites";
  return (
    <IconButton
      active={on}
      className="lib-heart"
      tip={label}
      aria-label={`${label}: ${entry.title}`}
      aria-pressed={on}
      onClick={() => toggleFavorite(entry.key)}
    >
      <Heart fill={on ? "currentColor" : "none"} size={16.5} />
    </IconButton>
  );
}
function Card({
  entry,
  index,
  showPreview,
  favorite,
  mixed,
}: {
  entry: Entry;
  index: number;
  favorite: boolean;
  showPreview: () => void;
  mixed: boolean;
}) {
  const block = entry.kind === "block";
  const action = block ? "Add to canvas" : "Create page";
  return (
    <article className={"lib-card " + (block ? "is-block" : "")}>
      <button
        className="lib-card-main"
        aria-label={"Preview " + entry.title}
        onClick={showPreview}
      >
        <CardArt entry={entry} index={index} />
        <span className={"lib-card-title" + (mixed ? " has-kind" : "")}>
          <b>{entry.title}</b>
          {mixed && <small>{block ? "Block" : "Template"}</small>}
        </span>
      </button>
      <Favorite entry={entry} on={favorite} />
      <IconButton
        className="lib-quick-add"
        aria-label={action + ": " + entry.title}
        tip={action}
        glyph={Plus}
        size={17}
        onClick={() =>
          applyLayout(entry.getPage(), entry.kind, 0, !block, entry.key)
        }
      />
    </article>
  );
}
function InspectPaper({ drawing, paper }: { drawing: Item[]; paper: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, change] = useState(() => (innerWidth < 761 ? 2 : 1));
  const drag = useRef<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.scrollTo(
      (el.scrollWidth - el.clientWidth) / 2,
      (el.scrollHeight - el.clientHeight) / 2,
    );
  }, [zoom]);
  const length = zoom * 100 + "%";
  return (
    <div className="lib-inspect-paper">
      <div
        className={"lib-paper scroll" + (zoom > 1 ? " magnified" : "")}
        ref={ref}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || zoom === 1) return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          drag.current = {
            x: el.scrollLeft + e.clientX,
            y: el.scrollTop + e.clientY,
          };
        }}
        onPointerMove={(e) => {
          if (drag.current)
            e.currentTarget.scrollTo(
              drag.current.x - e.clientX,
              drag.current.y - e.clientY,
            );
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div style={{ width: length, height: length }}>
          <PagePreview items={drawing} paper={paper} padding={0.06} />
        </div>
      </div>
      <div className="lib-inspect-controls floatbar">
        <IconButton
          tip="Zoom out preview"
          glyph={Minus}
          size={16}
          disabled={zoom <= 1}
          onClick={() => change((v) => v - 0.5)}
        />
        <button data-tip="Fit preview" onClick={() => change(1)}>
          {length}
        </button>
        <IconButton
          tip="Zoom in preview"
          glyph={Plus}
          size={16}
          disabled={zoom >= 4}
          onClick={() => change((v) => v + 0.5)}
        />
      </div>
    </div>
  );
}
function DetailView({
  entry,
  back,
  favorite,
}: {
  entry: Entry;
  back: () => void;
  favorite: boolean;
}) {
  const [theme, color] = useState(0),
    p = entry.getPage(),
    block = entry.kind === "block";
  const drawing = useMemo(() => recolor(p.items, theme), [p, theme]);
  const tinted = useMemo(
    () => recolor(p.items, 1).some((el, i) => p.items[i] !== el),
    [p],
  );
  const [managing, manage] = useState<"delete" | "rename" | null>(null),
    [name, write] = useState(entry.title);
  const [enlarged, enlarge] = useState(false);
  const paper = p.paper === "#fdfdfe" || block ? "transparent" : p.paper;
  function rename() {
    if (!name.trim()) return;
    renameItem(entry.key, name);
    manage(null);
  }
  function launch(fresh: boolean) {
    applyLayout(p, entry.kind, theme, fresh, entry.key);
  }
  return (
    <div className="lib-editor scroll">
      <div className="lib-editor-top">
        <Back onClick={back} />
        <button
          className="lib-link lib-preview-size"
          onClick={() => enlarge(!enlarged)}
        >
          <Scan size={16} />
          {enlarged ? "Show details" : "Larger preview"}
        </button>
      </div>
      <div className={"lib-detail " + (enlarged ? "lib-large" : "")}>
        {enlarged ? (
          <InspectPaper drawing={drawing} paper={paper} />
        ) : (
          <div className="lib-paper">
            <PagePreview items={drawing} paper={paper} padding={0.09} />
          </div>
        )}
        {!enlarged && (
          <div className="lib-inspector scroll">
            <div className="lib-meta">
              <span>
                {entry.custom ? "My library" : entry.category} ·{" "}
                {block ? "Block" : "Template"}
              </span>
              <Favorite entry={entry} on={favorite} />
            </div>
            <h2>{entry.title}</h2>
            <p>{entry.about}</p>
            {tinted && <Palettes value={theme} choose={color} />}
            <div className="lib-actions">
              <button className="btn primary" onClick={() => launch(!block)}>
                {block ? (
                  <>
                    <ArrowDownToLine size={17} />
                    Add to canvas
                  </>
                ) : (
                  <>
                    <FilePlus2 size={17} />
                    Use template
                  </>
                )}
              </button>
              <button className="btn outline" onClick={() => launch(block)}>
                {block ? (
                  <>
                    <FilePlus2 size={17} />
                    Use on new page
                  </>
                ) : (
                  <>
                    <ArrowDownToLine size={17} />
                    Add to current canvas
                  </>
                )}
              </button>
              <small>
                {block
                  ? "A new copy is inserted. Undo anytime."
                  : "Use template creates a new, editable page."}
              </small>
            </div>
            {entry.custom && (
              <div className="lib-manage">
                {!managing ? (
                  <>
                    <button onClick={() => manage("rename")}>
                      <Pencil size={14} />
                      Rename
                    </button>
                    <button onClick={() => manage("delete")}>
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </>
                ) : managing === "delete" ? (
                  <div>
                    <p>
                      Remove this from My library? Existing pages will stay as
                      they are.
                    </p>
                    <button onClick={() => manage(null)}>Cancel</button>
                    <button
                      className="danger"
                      onClick={() => {
                        deleteItem(entry.key);
                        back();
                      }}
                    >
                      Delete item
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      autoFocus
                      maxLength={100}
                      value={name}
                      aria-label="Library name"
                      onKeyDown={onEnter(rename)}
                      onChange={(e) => write(e.target.value)}
                      className="text-field"
                    />
                    <button type="button" onClick={() => manage(null)}>
                      Cancel
                    </button>
                    <button
                      disabled={!name.trim()}
                      type="button"
                      className="lib-change-name"
                      onClick={rename}
                    >
                      Save name
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
function SaveView({
  back,
  pg,
  selected,
  initial,
  finish,
}: {
  back: () => void;
  pg: Page;
  selected: Item[];
  initial: EntryKind;
  finish: () => void;
}) {
  const [kind, choose] = useState(initial),
    [value, write] = useState(
      initial === "page" ? pg.name : "Block from " + pg.name,
    );
  const items = kind === "page" ? pg.items : selected;
  function save() {
    if (!items.length || !value.trim()) return;
    savePersonal(pg, value, kind, selected);
    finish();
  }
  return (
    <div className="lib-editor scroll">
      <div className="lib-editor-top">
        <Back onClick={back} />
      </div>
      <div className="lib-detail">
        <div className="lib-paper">
          {items.length ? (
            <PagePreview items={items} paper="transparent" padding={0.14} />
          ) : (
            <p className="muted">Add a drawing or select objects to save.</p>
          )}
        </div>
        <div className="lib-inspector lib-save">
          <h2>Save to my library</h2>
          <p>Keep an editable copy for future pages.</p>
          <label className="lib-label">Save as</label>
          <div className="lib-save-choices">
            <button
              type="button"
              aria-pressed={kind === "page"}
              onClick={() => {
                choose("page");
                write(pg.name);
              }}
            >
              <File size={19} />
              <span>
                Page template<small>All drawings on this page</small>
              </span>
            </button>
            <button
              type="button"
              disabled={!selected.length}
              aria-pressed={kind === "block"}
              onClick={() => {
                choose("block");
                write("Block from " + pg.name);
              }}
            >
              <SquareDashedMousePointer size={19} />
              <span>
                Reusable block
                <small>
                  {selected.length
                    ? `${selected.length} selected object${selected.length === 1 ? "" : "s"}`
                    : "Select objects on the canvas first"}
                </small>
              </span>
            </button>
          </div>
          <label className="lib-label" htmlFor="entry-name">
            Name
          </label>
          <input
            className="text-field"
            id="entry-name"
            onKeyDown={onEnter(save)}
            value={value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => write(e.target.value)}
            maxLength={95}
          />
          <div className="lib-actions">
            <button
              type="button"
              onClick={save}
              disabled={!items.length || !value.trim()}
              className="btn primary"
            >
              <Save size={17} />
              Save {kind === "page" ? "template" : "block"}
            </button>
            <small>Private side notes are excluded.</small>
          </div>
        </div>
      </div>
    </div>
  );
}
function ImportView({
  pack,
  back,
  finish,
}: {
  pack: Incoming;
  back: () => void;
  finish: () => void;
}) {
  return (
    <div className="lib-editor scroll">
      <div className="lib-editor-top">
        <Back onClick={back} />
      </div>
      <div className="lib-detail">
        <div className="lib-paper lib-import-sheet">
          {pack.entries.slice(0, 6).map((o) => (
            <div key={o.key}>
              <PagePreview items={o.page.items} padding={0.18} />
            </div>
          ))}
          {!pack.entries.length && (
            <Heart size={82} fill="#ffd1dd" stroke="#f75f83" strokeWidth={1} />
          )}
        </div>
        <div className="lib-inspector">
          <h2>Import library</h2>
          <p>{pack.name}</p>
          <p>
            {pack.entries.length} new items ·{" "}
            {pack.favorites.length + pack.iconFavorites.length} favorites
          </p>
          {pack.external && (
            <p>
              Converted locally. Some styles may look different, and unsupported
              elements are left out.
            </p>
          )}
          {!!pack.skipped && (
            <p>{pack.skipped} unsupported or empty items skipped.</p>
          )}
          <div className="lib-actions">
            <button
              className="btn primary"
              onClick={() => {
                addCollection(pack);
                finish();
              }}
            >
              <Plus size={17} />
              Add to library
            </button>
            <button className="btn outline" onClick={back}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
function EmptyState({
  tab,
  query,
  reset,
  save,
}: {
  tab: Tab;
  query: string;
  reset: () => void;
  save: () => void;
}) {
  const own = tab === "mine" && !query,
    Icon = query
      ? Search
      : own
        ? FolderHeart
        : tab === "favorites"
          ? Heart
          : History;
  const title = query
    ? "No matches"
    : own
      ? "Start your own collection"
      : tab === "favorites"
        ? "No favorites yet"
        : "Nothing used yet";
  const message = query
    ? "Try a different title or search in English or বাংলা."
    : own
      ? "Save a page you like, or select a few objects on the canvas to keep as a reusable block."
      : tab === "favorites"
        ? "Tap the heart on any template or block to keep it here."
        : "The next template or block you use will appear here.";
  return (
    <div className="lib-empty">
      <div>
        <Icon size={29} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      <button className="btn light" onClick={own ? save : reset}>
        {own ? "Save your own" : "Browse templates"}
        <ArrowRight size={15} />
      </button>
    </div>
  );
}
const navigation = [
  { key: "templates", name: "Templates", icon: LayoutGrid },
  { key: "blocks", name: "Blocks", icon: Blocks },
  { key: "favorites", name: "Favorites", icon: Heart },
  { key: "recent", name: "Recent", icon: History },
  { key: "mine", name: "My library", icon: FolderOpen },
] as const;
function NavButton({
  active,
  children,
  name,
  go,
}: {
  active: boolean;
  children: ReactNode;
  name: string;
  go: () => void;
}) {
  return (
    <button
      className={"lib-nav-item" + (active ? " current" : "")}
      aria-label={name}
      aria-pressed={active}
      data-tip={name}
      onClick={go}
    >
      {children}
    </button>
  );
}
export function Library({ target, file }: { target?: string; file?: File }) {
  const book = useApp((s) => s.book),
    lib = book.library || empty,
    pg = useApp(active),
    selected = useMemo(() => selectedItems(), [pg]);
  const start: Detail | null =
    target === "builder" || target?.startsWith("note:")
      ? { mode: "builder" }
      : target === "selection"
        ? { mode: "save", kind: "block" }
        : target?.startsWith("save:")
          ? { mode: "save", page: target.slice(5), kind: "page" }
          : null;
  const [tab, selectTab] = useState<Tab>(
      target === "favorites"
        ? "favorites"
        : target === "blocks"
          ? "blocks"
          : target === "mine" || start?.mode === "save"
            ? "mine"
            : "templates",
    ),
    [category, choose] = useState("All"),
    [query, search] = useState(""),
    [detail, setDetail] = useState<Detail | null>(start);
  const session = useApp((s) => s.saved === "session");
  const [alert, warn] = useState(""),
    [busy, work] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    body = useRef<HTMLDivElement>(null),
    row = useRef<HTMLDivElement>(null),
    previous = useRef(0);
  const personal = useMemo(
    () => lib.personal.map(personalEntry),
    [lib.personal],
  );
  const all = useMemo(() => [...personal, ...catalog], [personal]);
  const byKey = useMemo(() => new Map(all.map((t) => [t.key, t])), [all]);
  const found = (keys: string[]) =>
    keys.flatMap((key) => (byKey.has(key) ? [byKey.get(key)!] : []));
  const q = query.trim(),
    filter = q || tab === "recent" || tab === "favorites" || tab === "mine";
  const base = q
    ? all.filter((t) => match(t, q))
    : tab === "mine"
      ? personal
      : tab === "recent"
        ? found(lib.recent)
        : tab === "favorites"
          ? found(lib.favorites)
          : tab === "templates"
            ? pages
            : blocks;
  const options = filter
    ? filters
    : ["All", ...(tab === "blocks" ? BLOCK_CATS : PAGE_CATS)];
  const results =
    category === "All"
      ? base
      : base.filter((t) =>
          filter
            ? (t.kind === "block" ? "Blocks" : "Templates") === category
            : t.category === category,
        );
  const [limit, showUpTo] = useState(72);
  const counts: Record<Tab, number> = {
    templates: pages.length,
    blocks: blocks.length,
    favorites: lib.favorites.length,
    recent: lib.recent.length,
    mine: personal.length,
  };
  const hero = tab === "templates" && !q;
  const preview = detail?.mode === "preview" ? byKey.get(detail.key) : null;
  const from =
    detail?.mode === "save"
      ? book.pages.find((p) => p.id === detail.page) || pg
      : pg;
  const original = target?.startsWith("note:")
    ? pg.notes.find((n) => n.id === target.slice(5))
    : undefined;
  const previousFilter = useRef(0);
  function open(next: Detail) {
    previousFilter.current = row.current?.scrollLeft || 0;
    previous.current = body.current?.scrollTop || 0;
    setDetail(next);
    warn("");
  }
  function back() {
    setDetail(null);
    warn("");
  }
  function go(which: Tab) {
    showUpTo(72);
    selectTab(which);
    search("");
    choose("All");
    previous.current = 0;
    previousFilter.current = 0;
    back();
    if (body.current) body.current.scrollTop = 0;
    if (row.current) row.current.scrollLeft = 0;
  }
  function type(value: string) {
    showUpTo(72);
    search(value);
    choose("All");
    warn("");
    if (body.current) body.current.scrollTop = 0;
    if (row.current) row.current.scrollLeft = 0;
  }
  function save() {
    open({ mode: "save", kind: selected.length ? "block" : "page" });
  }
  function enterBuilder() {
    open({ mode: "builder" });
  }
  function importCollection() {
    warn("");
    htmlFilePicker(".inklib,.excalidrawlib,.json,application/json", prepare);
  }
  async function prepare(f: File) {
    work(true);
    try {
      const pack = await readCollection(f);
      open({ mode: "import", pack });
    } catch (e) {
      go("mine");
      warn(
        e instanceof SyntaxError
          ? "Invalid JSON. Choose a valid library file."
          : String(e instanceof Error ? e.message : e),
      );
    } finally {
      work(false);
    }
  }
  useEffect(() => {
    if (file) void prepare(file);
  }, [file]);
  useLayoutEffect(() => {
    if (!detail && body.current) body.current.scrollTop = previous.current;
    if (!detail && row.current) row.current.scrollLeft = previousFilter.current;
    const root = document.querySelector<HTMLElement>(".modal-templates");
    if (root && !root.contains(document.activeElement))
      root.focus({ preventScroll: true });
  }, [detail]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (e.key === "Escape" && detail) {
        e.stopPropagation();
        e.preventDefault();
        back();
      } else if (e.key === "Escape" && q) {
        e.stopPropagation();
        e.preventDefault();
        type("");
      } else if (e.key === "/" && !detail && e.target !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [detail, q]);
  const transfer = (
    <>
      <button
        className="lib-transfer-action"
        disabled={busy}
        onClick={importCollection}
        data-tip="Import .inklib or .excalidrawlib"
      >
        <Upload size={16} />
        {busy ? "Reading…" : "Import library"}
      </button>
      <button
        className="lib-transfer-action"
        disabled={
          !personal.length &&
          !lib.favorites.length &&
          !lib.iconFavorites?.length
        }
        onClick={downloadLibrary}
        data-tip="Download My library and favorites"
      >
        <Download size={16} />
        Export library
      </button>
    </>
  );
  return (
    <div className="library">
      <header className="lib-header">
        <div className="lib-heading">
          <LibraryMark size={33} />
          <h2 id="modal-heading">Template library</h2>
        </div>
        <div className="grow" />
        {!detail && (
          <div className="lib-search">
            <Search size={17} />
            <input
              ref={input}
              aria-label="Search templates and blocks"
              maxLength={160}
              placeholder="Search templates & blocks"
              value={query}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  results.length === 1 &&
                  !e.nativeEvent.isComposing
                )
                  open({ mode: "preview", key: results[0].key });
              }}
            />
            {q ? (
              <IconButton
                tip="Clear search"
                size={15}
                glyph={X}
                onClick={() => {
                  type("");
                  input.current?.focus();
                }}
              />
            ) : (
              <kbd>/</kbd>
            )}
          </div>
        )}
        {!detail && (
          <button
            className="btn outline lib-blank"
            onClick={() => addPage()}
            aria-label="Blank page"
          >
            <FilePlus2 size={16.5} />
            <span>Blank page</span>
          </button>
        )}
        <IconButton
          className="lib-close"
          glyph={X}
          size={20}
          tip="Close"
          onClick={dismiss}
        />
      </header>
      {detail?.mode === "builder" ? (
        <BuilderView back={back} note={original} />
      ) : detail?.mode === "save" ? (
        <SaveView
          pg={from}
          selected={from === pg ? selected : []}
          initial={detail.kind || "page"}
          back={back}
          finish={() => go("mine")}
        />
      ) : detail?.mode === "import" ? (
        <ImportView
          pack={detail.pack}
          finish={() => go(detail.pack.entries.length ? "mine" : "favorites")}
          back={back}
        />
      ) : preview ? (
        <DetailView
          entry={preview}
          back={back}
          favorite={lib.favorites.includes(preview.key)}
        />
      ) : (
        <div className="lib-browse">
          <aside className="lib-side scroll">
            <nav>
              {navigation.map(({ key, name, icon: Icon }) => (
                <div key={key} className={"lib-nav-group nav-" + key}>
                  {key === "favorites" && (
                    <>
                      <button
                        className="lib-nav-item nav-icons"
                        aria-label="Icon packs"
                        onClick={() => openDialog("icons", "library")}
                      >
                        <SmilePlus size={18} />
                        <span>Icon packs</span>
                        <small>{allIcons.length}</small>
                      </button>
                      <button
                        className="lib-nav-item nav-builder"
                        aria-label="Note to board"
                        onClick={enterBuilder}
                      >
                        <WandSparkles size={18} />
                        <span>Note to board</span>
                      </button>
                      <div className="lib-divider" />
                    </>
                  )}
                  <NavButton
                    name={name}
                    active={tab === key && !q}
                    go={() => go(key)}
                  >
                    <Icon size={18} />
                    <span>{name}</span>
                    {(key === "templates" ||
                      key === "blocks" ||
                      (key === "mine" && personal.length > 0)) && (
                      <small>{counts[key]}</small>
                    )}
                  </NavButton>
                </div>
              ))}
              <button
                className="lib-save-own"
                onClick={save}
                aria-label="Save your own"
                data-tip="Save a page template or a selection"
              >
                <Plus size={16.5} />
                <span>Save your own</span>
              </button>
            </nav>
            <div className="lib-transfer">{transfer}</div>
          </aside>
          <div ref={body} className="lib-scroll scroll">
            {alert && (
              <div className="lib-alert" role="alert">
                {alert}
                <IconButton
                  glyph={X}
                  tip="Dismiss error"
                  size={15}
                  onClick={() => warn("")}
                />
              </div>
            )}
            {hero && (
              <section className="lib-hero">
                <div>
                  <h3>Turn notes into a board</h3>
                  <p>One list, four editable layouts.</p>
                  <button className="btn primary" onClick={enterBuilder}>
                    <WandSparkles size={16} />
                    Try it out
                    <ArrowRight size={15} />
                  </button>
                </div>
                <ListArtwork />
              </section>
            )}
            {!q && tab === "blocks" && (
              <div className="lib-section-head">
                <div>
                  <h3>Building blocks</h3>
                  <p>Preview a block or tap + to add it to this page.</p>
                </div>
                {selected.length > 0 && (
                  <button
                    className="btn light"
                    onClick={() => open({ mode: "save", kind: "block" })}
                  >
                    <Plus size={17} />
                    Save selection
                  </button>
                )}
              </div>
            )}
            {filter && (
              <div className="lib-section-head">
                <div>
                  <h3>
                    {q
                      ? "Search results"
                      : navigation.find((t) => t.key === tab)?.name}
                    <span>
                      {base.length +
                        (!q && tab === "favorites"
                          ? lib.iconFavorites?.length || 0
                          : 0)}
                    </span>
                  </h3>
                  {tab === "mine" && !q && (
                    <p>
                      Export your saved items and favorites together as an
                      .inklib file.
                    </p>
                  )}
                </div>
                {!q && tab === "mine" && personal.length > 0 && (
                  <button
                    className="btn primary lib-save-mobile"
                    onClick={save}
                  >
                    <Plus size={16} />
                    Save your own
                  </button>
                )}
              </div>
            )}
            {!q && tab === "favorites" && !!lib.iconFavorites?.length && (
              <button
                className="btn light saved-icons"
                onClick={() => openDialog("icons", "favorites")}
              >
                <SmilePlus size={16} />
                {lib.iconFavorites.length} favorite icon
                {lib.iconFavorites.length === 1 ? "" : "s"}
                <ArrowRight size={15} />
              </button>
            )}
            {!q && tab === "mine" && session && (
              <div className="lib-alert">
                Session only. Export your library before closing. For autosave,
                open Inkflow.html in a regular browser tab.
              </div>
            )}
            {!q && tab === "mine" && (
              <div className="lib-compact-transfer">{transfer}</div>
            )}
            {(base.length > 0 || q) && (
              <div
                ref={row}
                className="lib-filters"
                aria-label="Filter by category"
              >
                {options.map((t) => (
                  <button
                    key={t}
                    className={category === t ? "chosen" : ""}
                    aria-pressed={category === t}
                    onClick={(e) => {
                      showUpTo(72);
                      choose(t);
                      e.currentTarget.scrollIntoView({
                        block: "nearest",
                        inline: "nearest",
                      });
                      if (body.current)
                        body.current.scrollTop = Math.min(
                          body.current.scrollTop,
                          body.current.querySelector(".lib-hero")
                            ?.clientHeight || 0,
                        );
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            {results.length ? (
              <>
                <div
                  className={
                    "lib-grid " + (tab === "blocks" && !q ? "block-grid" : "")
                  }
                >
                  {results.slice(0, limit).map((item, index) => (
                    <Card
                      key={item.key}
                      index={index}
                      entry={item}
                      mixed={!!filter}
                      favorite={lib.favorites.includes(item.key)}
                      showPreview={() =>
                        open({ mode: "preview", key: item.key })
                      }
                    />
                  ))}
                </div>
                {results.length > limit && (
                  <div className="lib-more">
                    <button
                      className="btn light"
                      onClick={() => showUpTo(limit + 72)}
                    >
                      Show more ({results.length - limit} left)
                    </button>
                  </div>
                )}
              </>
            ) : category !== "All" && base.length ? (
              <div className="lib-empty">
                <p>No {category.toLowerCase()} in this selection.</p>
                <button className="btn light" onClick={() => choose("All")}>
                  Show all
                </button>
              </div>
            ) : (
              (q || tab !== "favorites" || !lib.iconFavorites?.length) && (
                <EmptyState
                  tab={tab}
                  query={q}
                  reset={() => go("templates")}
                  save={save}
                />
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
