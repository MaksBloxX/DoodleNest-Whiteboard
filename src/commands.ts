import { useEffect } from "react";
import { type Item, type Pt, isTextual } from "./model";
import {
  get,
  set,
  page,
  selectedItems,
  selectAll,
  startEdit,
  removeSelection,
  duplicateItems,
  groupItems,
  reorder,
  toggleSidebar,
  toggleNotes,
  goPage,
  addPage,
  zoomFit,
  changeZoom,
  zoomStep,
  pick,
  travel,
  nudge,
  dismiss,
  openDialog,
  toast,
  placeText,
  updatePage,
} from "./store";
import { tools, chooseTool } from "./Tools";
import { askImport, parsePage } from "./imports";
import { addImage, requestSave, copyString } from "./files";
import { copyPNG } from "./output";
import { cancelGesture } from "./Viewport";

let copied: Item[] = [],
  description = "",
  count = 0;
const copyType = "application/x-inkflow-elements";
export const hasCopy = () => copied.length > 0;
const isField = (target: EventTarget | null) =>
  !!(
    target instanceof Element &&
    target.closest("input,textarea,select,[contenteditable]")
  );
function remember(cut: boolean) {
  copied = selectedItems();
  count = 0;
  description =
    copied.length === 1 && copied[0].text
      ? copied[0].text
      : `DoodleNest selection · ${copied.length} item${copied.length === 1 ? "" : "s"}`;
  if (cut) removeSelection();
}
export function menuCopy(cut = false) {
  remember(cut);
  set({ menu: null });
  if (!copied.length) return;
  void copyString(description);
  toast(cut ? "Cut selection" : "Copied selection");
}
export function menuPaste(at?: Pt) {
  if (copied.length) {
    duplicateItems(copied, at);
    count++;
    set({ menu: null });
  }
}
function onCopy(e: ClipboardEvent) {
  const s = get();
  if (
    isField(e.target) ||
    s.dialog ||
    s.edit ||
    !s.selected.length ||
    s.dragging ||
    !e.clipboardData
  )
    return;
  e.preventDefault();
  remember(e.type === "cut");
  e.clipboardData.setData("text/plain", description);
  try {
    e.clipboardData.setData(
      copyType,
      JSON.stringify({ name: "Selection", items: copied }),
    );
  } catch {}
}
function onPaste(e: ClipboardEvent) {
  const s = get(),
    data = e.clipboardData;
  if (isField(e.target) || s.dialog || s.edit || s.dragging || !data) return;
  const f = Array.from(data.files).find((file) =>
    file.type.startsWith("image/"),
  );
  if (f) {
    e.preventDefault();
    void addImage(f);
    return;
  }
  const text = data.getData("text/plain"),
    custom = data.getData(copyType);
  if (hasCopy() && (custom || text === description || !text)) {
    e.preventDefault();
    const originals = new Set(copied.map((el) => el.id));
    const src = page().items.some((it) => originals.has(it.id));
    const first = copied[0],
      visible =
        Math.abs(first.x - s.view.x) * s.view.z < s.stage.w / 2 &&
        Math.abs(first.y - s.view.y) * s.view.z < s.stage.h / 2;
    if (src && visible) {
      const items = copied.map((it) => ({
        ...it,
        x: it.x + (count * 24) / s.view.z,
        y: it.y + (count * 24) / s.view.z,
      }));
      duplicateItems(items);
    } else
      duplicateItems(copied, {
        x: s.view.x + (count * 24) / s.view.z,
        y: s.view.y + (count * 24) / s.view.z,
      });
    count++;
    return;
  }
  if (custom) {
    e.preventDefault();
    {
      try {
        duplicateItems(parsePage(JSON.parse(custom)).items, get().view);
      } catch {
        toast("Could not paste these elements");
      }
    }
    return;
  }
  if (text) {
    e.preventDefault();
    placeText(text.slice(0, 16000));
  }
}
function keyboard(e: KeyboardEvent) {
  if (e.defaultPrevented || e.isComposing) return;
  const s = get(),
    cmd = e.ctrlKey || e.metaKey,
    shift = e.shiftKey,
    k = e.key.toLowerCase();
  if (k === "escape") {
    if (s.menu) set({ menu: null });
    else if (s.dialog) dismiss();
    else if (s.dragging) cancelGesture();
    else if (isField(e.target)) {
      if (e.target instanceof HTMLElement) e.target.blur();
    } else if (s.selected.length || s.tool !== "select") pick("select");
    else if (s.focus) set({ focus: false });
    else if (s.notes) set({ notes: false });
    else if (s.sidebar && innerWidth < 940) set({ sidebar: false });
    e.preventDefault();
    return;
  }
  if (s.dialog) return;
  if (cmd && k === "s") {
    e.preventDefault();
    if (s.edit && document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
    if (shift) openDialog("export");
    else void requestSave();
    return;
  }
  if (s.edit || s.dragging || isField(e.target)) return;
  if (
    e.key === "Enter" &&
    e.target instanceof HTMLButtonElement &&
    e.target.matches(":focus-visible")
  )
    return;
  const items = page().items,
    selection = s.selected;
  if (s.menu && !cmd) return;
  if (cmd) {
    switch (k) {
      case "z":
        travel(shift ? "redo" : "undo");
        break;
      case "y":
        travel("redo");
        break;
      case "d":
        duplicateItems();
        break;
      case "a":
        selectAll();
        break;
      case "g":
        groupItems(shift);
        break;
      case "k":
      case "f":
        openDialog("search");
        break;
      case "o":
        askImport();
        break;
      case "enter":
        addPage();
        break;
      case "\\":
        toggleSidebar();
        break;
      case ",":
        openDialog("settings");
        break;
      case "0":
        changeZoom(1);
        break;
      case "+":
      case "=":
        zoomStep(1);
        break;
      case "-":
        zoomStep(-1);
        break;
      case "]":
      case "[":
        if (selection.length) reorder(k === "]");
        break;
      case "c":
        if (shift) void copyPNG(selection.length ? selectedItems() : items);
        else return;
        break;
      default:
        return;
    }
    e.preventDefault();
    return;
  }
  if (e.altKey) return;
  if (k === "?" || k === "f1") {
    e.preventDefault();
    openDialog("help");
    return;
  }
  if (shift && ["Digit1", "Digit2"].includes(e.code)) {
    e.preventDefault();
    zoomFit(e.code === "Digit2");
    return;
  }
  if (k === "0") {
    changeZoom(1);
    e.preventDefault();
    return;
  }
  if (k === "-" || k === "=" || k === "+") {
    zoomStep(k === "-" ? -1 : 1);
    e.preventDefault();
    return;
  }
  if (k === "home") {
    zoomFit();
    e.preventDefault();
    return;
  }
  if (shift && k === "i") {
    openDialog("icons");
    e.preventDefault();
    return;
  }
  if ((shift && k === "t") || k === "b") {
    openDialog("templates", k === "b" ? "blocks" : undefined);
    e.preventDefault();
    return;
  }
  if (k === "n") {
    toggleNotes();
    e.preventDefault();
    return;
  }
  if (k === "f") {
    set({ focus: !s.focus });
    e.preventDefault();
    return;
  }
  if (k === "'") {
    updatePage({ grid: page().grid === "blank" ? "dots" : "blank" });
    e.preventDefault();
    return;
  }
  if (k === "pageup" || k === "pagedown") {
    const pages = s.book.pages,
      idx =
        pages.findIndex((p) => p.id === s.book.active) +
        (k === "pageup" ? -1 : 1);
    e.preventDefault();
    if (pages[idx]) goPage(pages[idx].id);
    return;
  }
  if (selection.length) {
    if (k === "backspace" || k === "delete") {
      removeSelection();
      e.preventDefault();
      return;
    }
    if (k === "enter") {
      const list = selectedItems();
      if (list.length === 1 && isTextual(list[0].type)) {
        e.preventDefault();
        startEdit(list[0], false, true);
      }
      return;
    }
    if (
      k === "arrowleft" ||
      k === "arrowright" ||
      k === "arrowup" ||
      k === "arrowdown"
    ) {
      const n = shift ? 10 : 1;
      e.preventDefault();
      nudge(
        k === "arrowleft" ? -n : k === "arrowright" ? n : 0,
        k === "arrowup" ? -n : k === "arrowdown" ? n : 0,
      );
      return;
    }
    if (k === "[" || k === "]") {
      reorder(k === "]");
      e.preventDefault();
      return;
    }
  }
  const found = tools.find((tool) => tool.hotkey.toLowerCase() === k);
  if (found) {
    e.preventDefault();
    if (!e.repeat) chooseTool(found.id);
    return;
  }
  if (/^[1-9]$/.test(k)) chooseTool(tools[Number(k) - 1].id);
}
export function useCommands() {
  useEffect(() => {
    window.addEventListener("keydown", keyboard);
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy);
    document.addEventListener("paste", onPaste);
    const mobile = matchMedia("(max-width:939px)");
    const resize = () => {
      set({ sidebar: !mobile.matches, menu: null });
    };
    mobile.addEventListener("change", resize);
    return () => {
      window.removeEventListener("keydown", keyboard);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy);
      document.removeEventListener("paste", onPaste);
      mobile.removeEventListener("change", resize);
    };
  }, []);
}
