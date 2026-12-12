import type { Book } from './model'
const KEY = 'inkflow.notebook.v1'
let hasDB = false
let dbPromise: Promise<IDBDatabase> | undefined
function database() {
  if (!dbPromise)
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const op = indexedDB.open('inkflow_drawing', 1)
      op.onupgradeneeded = () => op.result.createObjectStore('documents')
      op.onsuccess = () => resolve(op.result)
      op.onblocked = op.onerror = () => reject(op.error || new Error('Cannot access device database'))
    })
  return dbPromise
}
function good(d: Book) {
  return d?.version === 1 && d.pages?.length && d.pages.some((p) => p.id === d.active)
}
export async function readBook(): Promise<{ book?: Book; available: boolean }> {
  let value: string | null = null
  try {
    value = localStorage.getItem(KEY)
    if (value && value !== 'db') {
      const doc = JSON.parse(value)
      if (good(doc)) return { book: doc, available: true }
    }
    if (!value) {
      localStorage.setItem('inkflow.check', '1')
      localStorage.removeItem('inkflow.check')
      return { available: true }
    }
  } catch {
    /* A sandboxed iframe may disable local storage. Try IndexedDB. */
  }
  try {
    const db = await database()
    const doc = await new Promise<Book>((resolve, reject) => {
      const req = db.transaction('documents').objectStore('documents').get(KEY)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    hasDB = true
    return { book: good(doc) ? doc : undefined, available: true }
  } catch {
    return { available: false }
  }
}
export async function writeBook(doc: Book) {
  // A small document can be saved synchronously on tab close. Avoid stringifying
  // large image data during editing: structured-clone it directly into IDB.
  let size = 0
  for (const page of [...doc.pages, ...(doc.library?.personal.map((item) => item.page) || [])])
    for (const e of page.items)
      size += 360 + (e.src?.length || 0) + (e.path?.length || 0) + (e.text?.length || 0)
  if (!hasDB && size < 750000) {
    try {
      localStorage.setItem(KEY, JSON.stringify(doc))
      return true
    } catch {}
  }
  try {
    const db = await database()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('documents', 'readwrite')
      tx.objectStore('documents').put(doc, KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = tx.onabort = () => reject(tx.error)
    })
    hasDB = true
    try {
      localStorage.setItem(KEY, 'db')
    } catch {}
    return true
  } catch {
    try {
      localStorage.setItem(KEY, JSON.stringify(doc))
      return true
    } catch {
      return false
    }
  }
}
