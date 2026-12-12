import {
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  ChevronUp,
  Download,
  Grid2X2,
  Heart,
  History,
  LayoutGrid,
  Minus,
  Plus,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { IconButton } from "../ui";
import { useApp, dismiss, openDialog } from "../store";
import { currentLib, empty, updateLib } from "../library/actions";
import { IconVector, Glyph, PackMark } from "./IconVector";
import { allIcons, packs, findIcons, searchIcons, type Pack } from "./catalog";
import type { IconDef } from "./brush";
import { placeIcons, makeIcons } from "./place";
import { exportIcons } from "./export";
import { PagePreview } from "../scene";

type Checked = boolean | "mixed";
const options = [
  { id: "packs", name: "Packs", icon: LayoutGrid },
  { id: "all", name: "All icons", icon: Grid2X2 },
  { id: "favorites", name: "Favorites", icon: Heart },
  { id: "recent", name: "Recent", icon: History },
];
function Box({ value }: { value: Checked }) {
  return (
    <i aria-hidden="true" className={"icon-tick" + (value ? " on" : "")}>
      {value === "mixed" ? (
        <Minus size={13} />
      ) : value ? (
        <Check size={13} />
      ) : null}
    </i>
  );
}
const Cover = memo(function Cover({ pack }: { pack: Pack }) {
  const [a, b, c] = pack.cover.map((i) => pack.icons[i].id);
  return (
    <span className="pack-art">
      <svg aria-hidden="true" viewBox="0 0 268 102">
        <g
          stroke={pack.ink}
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 32l-4-6m9 3-1-6M243 62l5 1m-8 6 3 4" />
          <path d="M86 11q.7 5 5 5.6q-4.3.6-5 5.8q-.6-5.2-5.2-5.8Q85 16 86 11ZM177 78l.1 7m-3.5-3.5h7" />
          <circle cx="185" cy="16" r="2.1" />
          <circle cx="83" cy="85" r="2" />
        </g>
        <Glyph
          id={a}
          transform="translate(22 27) rotate(-10 31 31) scale(.97)"
        />
        <Glyph
          id={c}
          transform="translate(184 25) rotate(9 31 31) scale(.97)"
        />
        <Glyph id={b} transform="translate(94 10) scale(1.25)" />
      </svg>
    </span>
  );
});
function PackageCard({
  pack,
  count,
  open,
  bulk,
}: {
  pack: Pack;
  count: number;
  open: () => void;
  bulk: () => void;
}) {
  const state =
    count === pack.icons.length ? true : count > 0 ? "mixed" : false;
  const style = {
    "--pack-color": pack.ink,
    "--pack-bg": pack.background,
  } as CSSProperties;
  return (
    <article className={"pack-box" + (count ? " checked" : "")} style={style}>
      <button
        className="pack-open"
        onClick={open}
        aria-label={"Open " + pack.name}
      >
        <Cover pack={pack} />
        <span className="pack-caption">
          <b>{pack.name}</b>
          <small>
            {count ? (
              `${count}/${pack.icons.length}`
            ) : (
              <>
                {pack.icons.length}
                <span> icons</span>
              </>
            )}
          </small>
          <ChevronRight size={16} />
        </span>
      </button>
      <button
        className="pack-check"
        role="checkbox"
        aria-checked={state}
        aria-label={"Select pack: " + pack.name}
        data-tip={
          state === true
            ? "Deselect pack"
            : "Select all " + pack.icons.length + " icons"
        }
        onClick={bulk}
      >
        <Box value={state} />
      </button>
    </article>
  );
}
function toggleFavorite(id: string) {
  const list = currentLib().iconFavorites || [];
  updateLib({
    iconFavorites: list.includes(id)
      ? list.filter((v) => v !== id)
      : [id, ...list],
  });
}
const Tile = memo(function Tile({
  icon,
  order,
  fav,
  toggle,
}: {
  icon: IconDef;
  order: number;
  fav: boolean;
  toggle: (id: string) => void;
}) {
  const label = fav ? "Remove from favorites" : "Add to favorites";
  return (
    <article className={"icon-box" + (order ? " checked" : "")}>
      <button
        className="icon-pick"
        role="checkbox"
        aria-label={icon.name}
        aria-checked={!!order}
        onClick={() => toggle(icon.id)}
      >
        <Box value={!!order} />
        <IconVector id={icon.id} />
        <span>{icon.name}</span>
      </button>
      <button
        className={"icon-love" + (fav ? " saved" : "")}
        aria-pressed={fav}
        aria-label={label + ": " + icon.name}
        data-tip={label}
        onClick={() => toggleFavorite(icon.id)}
      >
        <Heart size={15} fill={fav ? "currentColor" : "none"} />
      </button>
    </article>
  );
});
function LayoutPreview({
  selected,
  labels,
  connected,
}: {
  selected: string[];
  labels: boolean;
  connected: boolean;
}) {
  const stage = useApp((s) => s.stage);
  const items = useMemo(
    () => makeIcons(selected, labels, connected, stage),
    [selected, labels, connected, stage],
  );
  return (
    <div className="lib-paper pack-review" aria-label="Selected layout preview">
      <PagePreview items={items} padding={0.12} paper="transparent" />
    </div>
  );
}
function EmptyIcons({ view, go }: { view: string; go: () => void }) {
  const search = view === "search",
    fav = view === "favorites";
  const Icon = search ? SearchX : fav ? Heart : History;
  return (
    <div className="lib-empty">
      <div>
        <Icon size={28} />
      </div>
      <h3>
        {search
          ? "No icons found"
          : fav
            ? "No favorite icons yet"
            : "No recent icons"}
      </h3>
      <p>
        {search
          ? "Search by name or keyword, like “router”, “car” or “কম্পিউটার”."
          : fav
            ? "Tap the heart on an icon to keep it here."
            : "Icons you add to the canvas will appear here."}
      </p>
      <button className="btn light" onClick={go}>
        Browse packs
      </button>
    </div>
  );
}
function SelectionBar({
  selected,
  clear,
  review,
  reviewing,
  labels,
  connected,
  toggleLabels,
  toggleLinks,
  insert,
}: {
  selected: string[];
  clear: () => void;
  review: () => void;
  reviewing: boolean;
  labels: boolean;
  connected: boolean;
  toggleLabels: () => void;
  toggleLinks: () => void;
  insert: () => void;
}) {
  const n = selected.length;
  return (
    <div className="pack-footer">
      <div className="icons-status" aria-live="polite">
        {n ? (
          <>
            <button
              className="selected-icons"
              onClick={review}
              aria-label={reviewing ? "Return to icons" : "Review selection"}
              aria-pressed={reviewing}
            >
              <span className="mini-icons">
                {selected.slice(0, 4).map((id) => (
                  <span key={id}>
                    <IconVector id={id} size={24} />
                  </span>
                ))}
                {n > 4 && <small>+{n - 4}</small>}
              </span>
              <b>{n} selected</b>
              <ChevronUp size={15} />
            </button>
            <button
              className="icon-clear"
              aria-label="Clear selection"
              onClick={clear}
            >
              Clear
            </button>
          </>
        ) : (
          <span className="pick-hint">Select one or more icons</span>
        )}
      </div>
      <div className="placement-options">
        <button
          role="checkbox"
          aria-checked={labels}
          onClick={toggleLabels}
          data-tip="Add editable names under icons"
        >
          <Box value={labels} />
          Labels
        </button>
        <button
          role="checkbox"
          aria-checked={n > 1 && connected}
          disabled={n < 2}
          onClick={toggleLinks}
          data-tip="Join icons with arrows in selection order"
        >
          <Box value={n > 1 && connected} />
          Connect
        </button>
      </div>
      <button
        className="btn primary icon-insert"
        onClick={insert}
        disabled={!n}
        data-key="Ctrl + Enter"
        data-tip="Insert on this page"
        aria-label="Add to canvas"
      >
        <Plus size={17} />
        Add to canvas
      </button>
    </div>
  );
}
export function IconBrowser({ target }: { target?: string }) {
  const lib = useApp((s) => s.book.library || empty);
  const [view, setView] = useState(
    target === "favorites" ? "favorites" : "packs",
  );
  const [query, search] = useState(""),
    [reviewing, review] = useState(false);
  const [selected, select] = useState<string[]>([]);
  const [labels, setLabels] = useState(!!lib.showIconLabels),
    [connected, connect] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    body = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const scroll = useRef(new Map<string, number>());
  const favorite = useMemo(
    () => new Set(lib.iconFavorites || []),
    [lib.iconFavorites],
  );
  const positions = useMemo(
    () => new Map(selected.map((id, i) => [id, i + 1])),
    [selected],
  );
  const visit = (id: string) => {
    setView(id);
    search("");
    review(false);
  };
  const change = (value: string) => {
    review(false);
    search(value);
  };
  const toggle = useCallback(
    (id: string) =>
      select((prev) =>
        prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
      ),
    [],
  );
  const q = query.trim();
  const showReview = reviewing && !!selected.length;
  const activeView = showReview ? "selection" : q ? "search" : view;
  const pack = packs.find((t) => t.id === activeView);
  const overview = activeView === "packs";
  const visible = useMemo(() => {
    if (pack) return pack.icons;
    switch (activeView) {
      case "search":
        return searchIcons(q);
      case "selection":
        return findIcons(selected);
      case "favorites":
        return findIcons(lib.iconFavorites);
      case "recent":
        return findIcons(lib.recentIcons);
      case "all":
        return allIcons;
      default:
        return [];
    }
  }, [activeView, pack, q, selected, lib.iconFavorites, lib.recentIcons]);
  const count = (icons: IconDef[]) =>
    icons.filter((i) => positions.has(i.id)).length;
  const n = count(visible);
  const allChecked = n > 0 && n === visible.length;
  const bulk = (icons: IconDef[]) => {
    const ids = new Set(icons.map((i) => i.id));
    if (count(icons) === ids.size)
      select(selected.filter((id) => !ids.has(id)));
    else select([...new Set([...selected, ...ids])]);
  };
  const selection = activeView === "selection";
  const closeView = () => {
    if (selection) review(false);
    else if (q) search("");
    else visit("packs");
  };
  const insert = () =>
    placeIcons(selected, labels, selected.length > 1 && connected);
  function back() {
    if (target === "favorites") openDialog("templates", "favorites");
    else if (target === "library") openDialog("templates");
    else dismiss();
  }
  const detail = !!pack || !!q || selection;
  const pageKey = activeView === "search" ? "search:" + q : activeView;
  useLayoutEffect(() => {
    const node = body.current!;
    node.scrollTop = scroll.current.get(pageKey) || 0;
    if (!root.current?.contains(document.activeElement))
      root.current?.focus({ preventScroll: true });
    return () => {
      if (!pageKey.startsWith("search:"))
        scroll.current.set(pageKey, node.scrollTop);
    };
  }, [pageKey]);
  useLayoutEffect(() => {
    if (!selected.length && reviewing) review(false);
  }, [selected, reviewing]);
  function keyboard(e: React.KeyboardEvent) {
    if (e.nativeEvent.isComposing) return;
    if (
      e.key === "Escape" &&
      (detail || view !== "packs" || target === "library")
    ) {
      e.preventDefault();
      e.stopPropagation();
      if (detail || view !== "packs") closeView();
      else back();
    } else if (e.key === "/" && e.target !== input.current) {
      e.preventDefault();
      input.current?.focus();
      input.current?.select();
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (selected.length) insert();
    } else if (
      e.key === "Enter" &&
      e.target === input.current &&
      visible.length === 1
    ) {
      e.preventDefault();
      toggle(visible[0].id);
    }
  }
  return (
    <div
      className={"icon-browser" + (overview ? " at-home" : "")}
      ref={root}
      tabIndex={-1}
      onKeyDown={keyboard}
    >
      <header className="lib-header">
        <div className="lib-heading">
          {target === "library" || target === "favorites" ? (
            <IconButton
              glyph={ArrowLeft}
              tip="Back to templates"
              size={19}
              onClick={back}
            />
          ) : (
            <PackMark size={34} />
          )}
          <h2 id="modal-heading">Icon packs</h2>
        </div>
        <div className="grow" />
        <div className="lib-search">
          <Search size={17} />
          <input
            ref={input}
            value={showReview ? "" : query}
            onChange={(e) => change(e.target.value)}
            aria-label="Search icons"
            placeholder={`Search ${allIcons.length} icons`}
            maxLength={128}
          />
          {query && !showReview ? (
            <IconButton
              size={16}
              glyph={X}
              tip="Clear search"
              onClick={() => {
                change("");
                input.current?.focus();
              }}
            />
          ) : (
            <kbd>/</kbd>
          )}
        </div>
        {!!selected.length && (
          <button
            className="btn outline pack-download"
            aria-label="Download selected icons"
            data-tip={
              selected.length === 1
                ? "Download this icon as SVG"
                : "Get selected SVGs in one ZIP"
            }
            onClick={() => exportIcons(selected)}
          >
            <Download size={16} />
            <span>{selected.length === 1 ? "Save SVG" : "Save ZIP"}</span>
          </button>
        )}
        <IconButton
          glyph={X}
          size={20}
          className="lib-close"
          tip="Close"
          onClick={dismiss}
        />
      </header>
      <div className={"pack-navigation" + (detail ? " is-detail" : "")}>
        {detail ? (
          <div className="icon-crumbs">
            <button
              className="lib-back"
              aria-label={
                selection
                  ? "Back to icons"
                  : q
                    ? "Back from search"
                    : "All packs"
              }
              onClick={closeView}
            >
              <ArrowLeft size={17} />
              <span>{q || selection ? "Back" : "All packs"}</span>
            </button>
            <ChevronRight size={15} />
            <h3>
              {pack?.name || (selection ? "Selected icons" : "Search results")}
            </h3>
            <small>{visible.length}</small>
          </div>
        ) : (
          <nav>
            {options.map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                onClick={() => visit(id)}
                aria-label={name}
                aria-pressed={view === id}
              >
                <Icon size={16.5} />
                {name}
                {id === "packs" && <small>{packs.length}</small>}
                {id === "all" && <small>{allIcons.length}</small>}
              </button>
            ))}
          </nav>
        )}
        {overview ? (
          <span className="pack-guide">
            Check a box to select the entire pack
          </span>
        ) : (
          !!visible.length &&
          !selection && (
            <button
              className="icons-bulk"
              role="checkbox"
              aria-label="Select all"
              aria-checked={allChecked || (n > 0 ? "mixed" : false)}
              onClick={() => bulk(visible)}
            >
              <Box value={allChecked || (n > 0 ? "mixed" : false)} />
              <span>{allChecked ? "Deselect all" : "Select all"}</span>
            </button>
          )
        )}
      </div>
      <div ref={body} className="pack-body scroll">
        {selection && (
          <LayoutPreview
            selected={selected}
            labels={labels}
            connected={connected}
          />
        )}
        {overview ? (
          <div className="pack-grid">
            {packs.map((p) => (
              <PackageCard
                key={p.id}
                pack={p}
                count={count(p.icons)}
                open={() => visit(p.id)}
                bulk={() => bulk(p.icons)}
              />
            ))}
          </div>
        ) : visible.length ? (
          <div
            className={"icons-grid" + (visible.length <= 18 ? " short" : "")}
          >
            {visible.map((i) => (
              <Tile
                key={i.id}
                icon={i}
                order={positions.get(i.id) || 0}
                fav={favorite.has(i.id)}
                toggle={toggle}
              />
            ))}
          </div>
        ) : (
          <EmptyIcons view={activeView} go={() => visit("packs")} />
        )}
      </div>
      {((!overview && visible.length > 0) || selected.length > 0) && (
        <SelectionBar
          selected={selected}
          clear={() => select([])}
          review={() => review(!showReview)}
          reviewing={showReview}
          labels={labels}
          connected={connected}
          toggleLinks={() => connect((v) => !v)}
          toggleLabels={() => setLabels((v) => !v)}
          insert={insert}
        />
      )}
    </div>
  );
}
