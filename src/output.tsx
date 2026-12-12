import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { type Page, type Item, PAPER, clamp } from './model'
import { bounds } from './geometry'
import { Drawing } from './scene'
import { fontCSS } from './fonts'
import { download, readImage, safeName } from './files'
import { page, get, set, toast, selectedItems } from './store'

export type Format = 'png' | 'svg' | 'pdf' | 'inkflow'
export type Scope = 'page' | 'book' | 'selection'
export function saveNotebook(pages: Page[] = get().book.pages, title = get().book.name, announce = true) {
  const book = JSON.stringify({ format: 'inkflow', version: 1, name: title, pages })
  download(new Blob([book], { type: 'application/json' }), safeName(title) + '.inkflow')
  set({ menu: null })
  if (announce) toast(pages.length === 1 ? 'Editable page downloaded' : 'Notebook backup downloaded')
}
export function artBox(items: Item[]) {
  const b = bounds(items)
  const margin = clamp(Math.max(b.w, b.h) * 0.05, 23, 280)
  return bounds(items, margin)
}
export function svgImage(p: Page, transparent = false, scale = 1) {
  const b = artBox(p.items)
  const factor = Math.min(scale, 6400 / Math.max(b.w, b.h), Math.sqrt(22000000 / (b.w * b.h)))
  const w = Math.max(1, Math.round(b.w * factor)),
    h = Math.max(1, Math.round(b.h * factor))
  const el = document.createElement('div'),
    root = createRoot(el)
  // Embed the local typefaces in the export. The page image needs neither this
  // app nor remote font providers, and it keeps Bangla shaping on other devices.
  flushSync(() =>
    root.render(
      <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
        <title>{p.name}</title>
        <style>{fontCSS}</style>
        {!transparent && (
          <rect
            x={b.x - b.w}
            y={b.y - b.h}
            width={b.w * 3}
            height={b.h * 3}
            fill={p.paper === PAPER ? '#fff' : p.paper}
          />
        )}
        <Drawing items={p.items} />
      </svg>,
    ),
  )
  const svg = new XMLSerializer().serializeToString(el.firstElementChild!)
  root.unmount()
  return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
}
async function raster(p: Page, transparent = false, scale = 2, jpeg = false) {
  const src = URL.createObjectURL(svgImage(p, transparent, scale))
  try {
    const im = await readImage(src)
    const c = document.createElement('canvas')
    c.width = im.naturalWidth
    c.height = im.naturalHeight
    const ctx = c.getContext('2d')!
    if (jpeg) {
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, c.width, c.height)
    }
    ctx.drawImage(im, 0, 0)
    const blob = await new Promise<Blob>((resolve, reject) =>
      c.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image is too large'))),
        jpeg ? 'image/jpeg' : 'image/png',
        0.95,
      ),
    )
    const result = { blob, w: c.width, h: c.height }
    c.width = 0
    c.height = 0
    return result
  } finally {
    URL.revokeObjectURL(src)
  }
}
export async function copyPNG(items = page().items) {
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    toast('Use Export to download a PNG in this browser')
    return false
  }
  try {
    const p = { ...page(), items }
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': raster(p).then((r) => r.blob) })])
    toast('Image copied')
    return true
  } catch {
    toast('Clipboard unavailable. Use Export to save a PNG.')
    return false
  }
}
// One JPEG XObject per PDF page. Encode pages one at a time to bound the
// active canvas size even when exporting a long notebook, entirely offline.
async function asPdf(pages: Page[]) {
  const chunks: BlobPart[] = [],
    starts: number[] = [0],
    enc = new TextEncoder()
  let position = 0
  function add(text: string) {
    const part = enc.encode(text)
    chunks.push(part)
    position += part.length
  }
  function object(index: number, content: string) {
    starts[index] = position
    add(`${index} 0 obj\n${content}\nendobj\n`)
  }
  add('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(
    2,
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, k) => `${3 + k * 3} 0 R`).join(' ')}] >>`,
  )
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i],
      box = artBox(p.items),
      index = 3 + i * 3
    const { blob, w, h } = await raster(p, false, 2100 / Math.max(box.w, box.h), true)
    const landscape = w >= h,
      pw = landscape ? 842 : 595,
      ph = landscape ? 595 : 842,
      ratio = Math.min(pw / w, ph / h),
      width = w * ratio,
      height = h * ratio
    object(
      index,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Board ${index + 2} 0 R >> >> /Contents ${index + 1} 0 R >>`,
    )
    const draw = `q\n${width.toFixed(3)} 0 0 ${height.toFixed(3)} ${((pw - width) / 2).toFixed(3)} ${((ph - height) / 2).toFixed(3)} cm\n/Board Do\nQ\n`
    object(index + 1, `<< /Length ${draw.length} >>\nstream\n${draw}endstream`)
    starts[index + 2] = position
    add(
      `${index + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length ${blob.size} >>\nstream\n`,
    )
    chunks.push(blob)
    position += blob.size
    add('\nendstream\nendobj\n')
  }
  const xref = position
  add(`xref\n0 ${starts.length}\n0000000000 65535 f \n`)
  for (let i = 1; i < starts.length; i++) add(`${String(starts[i]).padStart(10, '0')} 00000 n \n`)
  add(`trailer\n<< /Root 1 0 R /Size ${starts.length} >>\nstartxref\n${xref}\n%%EOF`)
  return new Blob(chunks, { type: 'application/pdf' })
}
export async function exportBoard(format: Format, scope: Scope, scale: number, transparent: boolean) {
  const { book } = get(),
    p = page(),
    title = scope === 'book' ? book.name : p.name
  const pages =
    scope === 'book'
      ? book.pages
      : scope === 'selection'
        ? [{ ...p, items: selectedItems(), notes: [] }]
        : [p]
  if (format === 'inkflow') {
    saveNotebook(pages, title, false)
    return
  }
  const blob =
    format === 'svg'
      ? svgImage(pages[0], transparent)
      : format === 'png'
        ? (await raster(pages[0], transparent, scale)).blob
        : await asPdf(pages)
  download(blob, safeName(title) + '.' + format)
}
