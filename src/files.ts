import { type Note, type Pt, newItem } from "./model";
import { toast, get, set, saveNow, insertItem, openDialog } from "./store";

export function safeName(title: string) {
  return (title.trim() || "DoodleNest")
    .slice(0, 95)
    .replace(/[<>:"\/\\|?*\x00-\x1F]/g, "_");
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export async function copyString(s: string) {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {}
  const input = document.createElement("textarea");
  input.value = s;
  input.style.cssText = "position:fixed;left:-9999px;top:0";
  document.body.appendChild(input);
  input.focus();
  input.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  input.remove();
  return ok;
}
export function saveNoteFile(note: Note) {
  download(
    new Blob([[note.title, note.text].filter(Boolean).join("\r\n\r\n")], {
      type: "text/plain;charset=utf-8",
    }),
    safeName(note.title || "Note") + ".txt",
  );
}
export async function requestSave() {
  set({ menu: null });
  if (await saveNow()) toast("Notebook saved on this device");
  else openDialog("save");
}
export function htmlFilePicker(accept: string, process: (file: File) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.addEventListener(
    "change",
    () => {
      const f = input.files?.[0];
      if (f) process(f);
    },
    { once: true },
  );
  input.click();
}
export function askImage() {
  set({ menu: null });
  htmlFilePicker("image/*", (f) => void addImage(f));
}
export function readImage(src: string): Promise<HTMLImageElement> {
  const im = document.createElement("img");
  return new Promise((resolve, reject) => {
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("Image could not be loaded"));
    im.src = src;
  });
}
export async function addImage(f: File, at?: Pt) {
  if (f.size > 32 * 1024 * 1024) {
    toast("Please choose an image under 32 MB");
    return;
  }
  const blob = URL.createObjectURL(f);
  try {
    const im = await readImage(blob);
    const { view, stage } = get(),
      p = at || view;
    const c = document.createElement("canvas"),
      r = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight));
    c.width = Math.round(im.naturalWidth * r) || 1;
    c.height = Math.round(im.naturalHeight * r) || 1;
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(im, 0, 0, c.width, c.height);
    const src = c.toDataURL(
      f.type === "image/jpeg" ? "image/jpeg" : "image/png",
      0.92,
    );
    const scale =
      Math.min(1, (stage.w * 0.57) / c.width, (stage.h * 0.51) / c.height) /
      view.z;
    const w = c.width * scale,
      h = c.height * scale;
    insertItem(newItem("image", p.x - w / 2, p.y - h / 2, w, h, { src }));
  } catch {
    toast("Could not load the image. Try PNG, WebP or JPG.");
  } finally {
    URL.revokeObjectURL(blob);
  }
}
