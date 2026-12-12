import { readBook } from './storage'
import { startStore } from './store'
import { fromURL } from './imports'
export async function init() {
  const [storage] = await Promise.all([
    readBook(),
    ...['500 22px InkHand', '640 16px DM', '670 30px Script', '500 22px Bangla'].map((f) =>
      document.fonts.load(f).catch(() => {}),
    ),
  ])
  startStore(storage.book, storage.available)
  fromURL()
  window.addEventListener('hashchange', fromURL)
}
