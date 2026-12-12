import { memo, useEffect, useRef, useState } from "react";
import {
  PanelLeft,
  PanelLeftOpen,
  ChevronDown,
  CloudCheck,
  CloudOff,
  LoaderCircle,
  Share2,
  Download,
  NotebookPen,
  Plus,
  Search,
  Ellipsis,
  WandSparkles,
  ChevronRight,
  X,
  Check,
  Trash2,
  List,
  SquareCheck,
  StickyNote,
  Copy,
  PanelRightClose,
  Settings,
  Undo2,
  Redo2,
} from "lucide-react";
import { Logo } from "./art";
import { LibraryMark } from "./library/LibraryArt";
import { catalog } from "./library/catalog";
import { PackMark } from "./icons/IconVector";
import { allIcons, packs } from "./icons/catalog";
import { type Item, type Note, newItem, newNote } from "./model";
import { PagePreview } from "./scene";
import { IconButton, Divider } from "./ui";
import {
  useApp,
  active,
  get,
  set,
  goPage,
  addPage,
  movePage,
  setMenu,
  toggleNotes,
  toggleSidebar,
  openDialog,
  updatePage,
  page,
  toast,
  saveNow,
  insertItem,
  travel,
} from "./store";
import { copyString, saveNoteFile, requestSave } from "./files";

export function Header() {
  const sidebar = useApp((s) => s.sidebar),
    notes = useApp((s) => s.notes);
  const title = useApp((s) => s.book.name),
    saved = useApp((s) => s.saved),
    menu = useApp((s) => s.menu?.name);
  const canUndo = useApp((s) => s.canUndo),
    canRedo = useApp((s) => s.canRedo);
  return (
    <header className="app-header">
      <div className={"brand " + (sidebar ? "" : "compact")}>
        <div className="wordmark">
          <Logo />
          <span>DoodleNest</span>
        </div>
        <IconButton
          glyph={sidebar ? PanelLeft : PanelLeftOpen}
          className="toggle-pages"
          size={19}
          onClick={toggleSidebar}
          tip={sidebar ? "Hide pages" : "Show pages"}
          shortcut="Ctrl + \\"
          aria-expanded={sidebar}
        />
      </div>
      <div className="book-bar">
        <button
          className={"book-title " + (menu === "file" ? "active" : "")}
          aria-label={"Notebook menu: " + title}
          aria-expanded={menu === "file"}
          data-trigger="file"
          onDoubleClick={() => openDialog("rename")}
          onClick={(e) => setMenu("file", e.currentTarget, "start")}
        >
          <span>{title}</span>
          <ChevronDown size={16} />
        </button>
        <div className="save-wrap">
          <Divider />
          <button
            className={"save-state " + saved}
            onClick={() => requestSave()}
            data-tip={
              saved === "session"
                ? "Storage unavailable. Save a backup"
                : saved === "saving"
                  ? "Saving changes…"
                  : "Saved on this device · Save now"
            }
            data-key="Ctrl + S"
            aria-label="Save notebook"
          >
            {saved === "session" ? (
              <CloudOff size={18} />
            ) : saved === "saving" ? (
              <LoaderCircle className="spin" size={16} />
            ) : (
              <CloudCheck size={18.5} />
            )}
            <span>
              {saved === "saving"
                ? "Saving…"
                : saved === "session"
                  ? "Session only"
                  : "Saved"}
            </span>
          </button>
        </div>
      </div>
      <div className="head-actions">
        <div className="head-history">
          <IconButton
            glyph={Undo2}
            tip="Undo"
            shortcut="Ctrl + Z"
            onClick={() => travel("undo")}
            disabled={!canUndo}
          />
          <IconButton
            glyph={Redo2}
            tip="Redo"
            shortcut="Ctrl + Shift + Z"
            onClick={() => travel("redo")}
            disabled={!canRedo}
          />
          <Divider />
        </div>
        <button
          className={"btn note-toggle " + (notes ? "active" : "ghost")}
          aria-label="Notes"
          aria-expanded={notes}
          onClick={toggleNotes}
        >
          <NotebookPen size={18.5} />
          <span>Notes</span>
        </button>
        <button
          className="btn outline export-btn"
          aria-label="Export"
          onClick={() => openDialog("export")}
        >
          <Download size={17} />
          <span>Export</span>
        </button>
        <button
          className="btn primary share-btn"
          aria-label="Share"
          onClick={() => openDialog("share")}
        >
          <Share2 size={17.5} />
          <span>Share</span>
        </button>
      </div>
    </header>
  );
}
const SidebarCard = memo(function SidebarCard({
  pid,
  name,
  items,
  paper,
  n,
  selected,
  dropping,
  setDrag,
  setTarget,
}: {
  pid: string;
  name: string;
  items: Item[];
  paper: string;
  n: number;
  selected: boolean;
  dropping: boolean;
  setDrag: (s: string) => void;
  setTarget: (s: string) => void;
}) {
  const menu = useApp((s) => s.menu?.name === "page" && s.menu.target === pid);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: "nearest" });
  }, [selected, n]);
  return (
    <div
      ref={ref}
      data-pid={pid}
      className={`page-entry ${selected ? "current" : ""} ${dropping ? "drop-target" : ""}`}
      onContextMenu={(e) => {
        e.preventDefault();
        set({
          menu: {
            name: "page",
            anchor: { x: e.clientX, y: e.clientY, w: 0, h: 0 },
            align: "start",
            target: pid,
          },
        });
      }}
      draggable
      onDragStart={(e) => {
        setDrag(pid);
        e.dataTransfer.setData("application/x-inkflow-page", pid);
        e.dataTransfer.effectAllowed = "move";
      }}
      onDragEnd={() => {
        setDrag("");
        setTarget("");
      }}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("application/x-inkflow-page")) {
          e.preventDefault();
          setTarget(pid);
        }
      }}
      onDrop={(e) => {
        const id = e.dataTransfer.getData("application/x-inkflow-page");
        if (id) {
          e.preventDefault();
          movePage(id, n);
          setDrag("");
          setTarget("");
        }
      }}
    >
      <button
        className="page-thumb"
        aria-label={"Go to " + name}
        aria-current={selected ? "page" : undefined}
        onClick={() => goPage(pid)}
      >
        <PagePreview items={items} paper={paper} padding={0.087} />
      </button>
      <div className="page-details">
        <button
          className="page-label"
          onDoubleClick={() => openDialog("rename", pid)}
          onClick={() => goPage(pid)}
        >
          <span className="page-no">{n + 1}</span>
          <span>{name}</span>
        </button>
        <IconButton
          tip={"Page options: " + name}
          glyph={Ellipsis}
          size={18}
          data-trigger="page"
          active={menu}
          onClick={(e) => setMenu("page", e.currentTarget, "start", pid)}
        />
      </div>
    </div>
  );
});
export function Sidebar() {
  const pages = useApp((s) => s.book.pages),
    selected = useApp((s) => s.book.active);
  const [drag, setDrag] = useState(""),
    [target, setTarget] = useState("");
  return (
    <aside className="pages-sidebar" aria-label="Pages">
      <div className="pages-heading">
        <h2>Pages</h2>
        <span className="num-pages">{pages.length}</span>
        <div className="grow" />
        <IconButton
          glyph={Search}
          tip="Search notebook"
          shortcut="Ctrl + K"
          size={17.5}
          onClick={() => openDialog("search")}
        />
        <IconButton
          className="small-close"
          glyph={X}
          tip="Hide pages"
          onClick={toggleSidebar}
        />
      </div>
      <div className="pages-body">
        <div className="page-scroll scroll">
          {pages.map((p, n) => (
            <SidebarCard
              key={p.id}
              pid={p.id}
              name={p.name}
              items={p.items}
              paper={p.paper}
              n={n}
              selected={selected === p.id}
              dropping={drag !== p.id && target === p.id}
              setDrag={setDrag}
              setTarget={setTarget}
            />
          ))}
        </div>
        <button className="add-page" onClick={() => addPage()}>
          <Plus size={18} strokeWidth={2.2} />
          New page
        </button>
      </div>
      <div className="side-footer">
        <button
          aria-label="Templates"
          className="side-action library-door"
          data-tip="Template library"
          data-key="Shift + T"
          onClick={() => openDialog("templates")}
        >
          <LibraryMark size={21} />
          <span>Templates</span>
          <small>{catalog.length}</small>
          <ChevronRight size={15.5} />
        </button>
        <button
          aria-label="Icon packs"
          className="side-action library-door icons-door"
          data-tip={`${packs.length} packs · ${allIcons.length} icons`}
          data-key="Shift + I"
          onClick={() => openDialog("icons")}
        >
          <PackMark size={21} />
          <span>Icon packs</span>
          <small>{allIcons.length}</small>
          <ChevronRight size={15.5} />
        </button>
        <button className="side-action" onClick={() => openDialog("settings")}>
          <Settings size={18} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
export function NotesPanel() {
  const current = useApp(active),
    nid = useApp((s) => s.noteId);
  const note =
    nid === "new"
      ? undefined
      : current.notes.find((n) => n.id === nid) || current.notes[0];
  const body = useRef<HTMLTextAreaElement>(null),
    title = useRef<HTMLInputElement>(null);
  const content = note?.text || "";
  const empty = !note?.title.trim() && !content.trim();
  const write = (changes: Partial<Note>) => {
    const p = page();
    if (note) {
      updatePage({
        notes: p.notes.map((n) =>
          n.id !== note.id ? n : { ...n, ...changes, updated: Date.now() },
        ),
      });
    } else {
      const created = { ...newNote(), ...changes };
      updatePage({ notes: [created, ...p.notes] });
      set({ noteId: created.id });
    }
  };
  function addLine(prefix: string) {
    const el = body.current!,
      cursor = el.selectionStart,
      start = content.lastIndexOf("\n", cursor - 1) + 1;
    const removed = content.slice(start).startsWith(prefix);
    const value = removed
      ? content.slice(0, start) + content.slice(start + prefix.length)
      : content.slice(0, start) + prefix + content.slice(start);
    write({ text: value });
    el.focus();
    const next = Math.max(start, cursor + (removed ? -1 : 1) * prefix.length);
    requestAnimationFrame(() => el.setSelectionRange(next, next));
  }
  const save = async () => {
    if (!note) return;
    const ok = await saveNow();
    if (ok) toast("Note saved to “" + current.name + "”");
    else {
      saveNoteFile(note);
      toast("Session only. Open DoodleNest in a browser for autosave.");
    }
  };
  function pin() {
    if (!note) return;
    const content = [note.title, note.text].filter(Boolean).join("\n");
    const v = get().view,
      w = Math.min(358, Math.max(198, Math.sqrt(content.length) * 19));
    const noteItem = newItem("sticky", v.x - w / 2, v.y - w / 2, w, w, {
      text: content,
      fill: get().stickyFill,
      size: 23,
    });
    insertItem(noteItem);
    set({ notes: false });
    toast("Added a copy to the canvas");
  }
  return (
    <aside className="notes-panel" aria-label="Page notes">
      <div className="notes-head">
        <h2>Page notes</h2>
        <div className="grow" />
        <IconButton
          tip="New note"
          glyph={Plus}
          onClick={() => {
            set({ noteId: "new" });
            title.current?.focus();
          }}
        />
        <IconButton
          tip="Close notes"
          glyph={PanelRightClose}
          onClick={toggleNotes}
        />
      </div>
      <div className="notes-switcher">
        <button
          className="btn outline"
          data-trigger="note"
          onClick={(e) => setMenu("note", e.currentTarget, "end")}
        >
          <NotebookPen size={16.5} />
          <span>
            {current.name}{" "}
            <span className="muted">
              · {current.notes.length || 0}{" "}
              {current.notes.length === 1 ? "note" : "notes"}
            </span>
          </span>
          <ChevronDown size={15} />
        </button>
      </div>
      <div className="note-edit">
        <input
          ref={title}
          value={note?.title || ""}
          placeholder="Untitled note"
          aria-label="Note title"
          onChange={(e) => write({ title: e.target.value })}
          maxLength={100}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              body.current?.focus();
            }
          }}
        />
        <div className="note-edit-tools">
          <IconButton
            tip="Bullet list"
            glyph={List}
            size={17}
            onClick={() => addLine("• ")}
          />
          <IconButton
            tip="Checklist"
            glyph={SquareCheck}
            size={16}
            onClick={() => addLine("☐ ")}
          />
          <Divider />
          <IconButton
            glyph={WandSparkles}
            tip="Note to board"
            className="note-builder"
            disabled={empty}
            size={17}
            onClick={() => note && openDialog("templates", "note:" + note.id)}
          />
          <IconButton
            tip="Copy note"
            glyph={Copy}
            size={15.5}
            disabled={empty}
            onClick={() => {
              if (note)
                void copyString(
                  [note.title, note.text].filter(Boolean).join("\n"),
                ).then((ok) =>
                  toast(ok ? "Note copied" : "Select the text to copy it"),
                );
            }}
          />
          <IconButton
            tip="Download as text"
            glyph={Download}
            size={16}
            disabled={empty}
            onClick={() => note && saveNoteFile(note)}
          />
          <div className="grow" />
          <IconButton
            className="trash"
            tip="Delete note"
            glyph={Trash2}
            size={16}
            disabled={!note}
            onClick={() => openDialog("deleteNote", note?.id)}
          />
        </div>
        <textarea
          ref={body}
          placeholder="Write a note…"
          aria-label="Note content"
          className="scroll"
          value={content}
          onChange={(e) => write({ text: e.target.value })}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.altKey &&
              !e.shiftKey &&
              !e.ctrlKey &&
              !e.metaKey &&
              !e.nativeEvent.isComposing
            ) {
              const cursor = e.currentTarget.selectionStart,
                end = e.currentTarget.selectionEnd,
                ln = content.slice(0, cursor).split("\n").pop() || "";
              if (/^([•☐☑]) /.test(ln)) {
                e.preventDefault();
                const prefix = ln[0] === "•" ? "• " : "☐ ",
                  next = ln.length > 2 ? cursor + 3 : cursor - 2;
                write({
                  text:
                    (ln.length > 2
                      ? content.slice(0, cursor) + "\n" + prefix
                      : content.slice(0, cursor - 2)) + content.slice(end),
                });
                requestAnimationFrame(() =>
                  body.current?.setSelectionRange(next, next),
                );
              }
            }
          }}
          onClick={(e) => {
            const pos = e.currentTarget.selectionStart;
            if (e.currentTarget.selectionEnd !== pos) return;
            const c = ["☐", "☑"].includes(content[pos]) ? pos : pos - 1;
            if (["☐", "☑"].includes(content[c])) {
              write({
                text:
                  content.slice(0, c) +
                  (content[c] === "☐" ? "☑" : "☐") +
                  content.slice(c + 1),
              });
              requestAnimationFrame(() =>
                body.current?.setSelectionRange(pos, pos),
              );
            }
          }}
        />
      </div>
      <div className="notes-bottom">
        <button className="btn outline" disabled={empty} onClick={pin}>
          <StickyNote size={16} />
          To canvas
        </button>
        <button className="btn primary" disabled={empty} onClick={save}>
          <Check size={16.5} />
          Save note
        </button>
      </div>
    </aside>
  );
}
