# DoodleNest Whiteboard

A lightweight, offline-friendly whiteboard and notebook for drawing, planning, and notes. It includes 42 editable templates, 48 reusable blocks, and 180 original vector icons—with Bengali text support.

**Live app:** <https://maksbloxx.github.io/DoodleNest-Whiteboard/> · **Report a bug or request a feature:** <https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new>

## Features

- Draw and arrange shapes, arrows, handwriting, sticky notes, text, and images on a freeform canvas.
- Create notebook pages and write private side notes for each page.
- Start with 42 editable page templates or add 48 reusable blocks to a canvas.
- Browse 180 original icons in nine selectable packs: Desktop & devices, Feelings, CCNA networking, Programming, Human poses, Cars & transport, People & roles, Apps & files, and Effects.
- Select several icons at once, add editable labels, and connect them in selection order.
- Switch the interface between English and বাংলা; the choice is remembered on this device. Canvas text remains editable in either language.
- Search in English or Bengali; keep favorite and recently used icons.
- Undo and redo edits, arrange connected objects, and export boards for sharing or printing.

## Save your work

DoodleNest automatically saves to the current browser profile on this device. This is local browser storage—not cloud sync. A different browser, device, or website address has separate storage.

For a portable backup, open the notebook menu and choose **Download backup**. This downloads an editable `.inkflow` notebook file with pages and notes. To restore it, choose **Import file**. Keep a backup before changing devices or moving from a local copy to the live website.

## Export a PDF

1. Select **Export** in the top bar.
2. Choose **PDF**.
3. Set **Export area** to **Current page** or **All pages**.
4. Choose **Download PDF**.

The PDF has one print-ready sheet per canvas. Private side notes are not included. PNG and SVG exports are also available.

## Run or deploy

### Open the app

Use the [live app](https://maksbloxx.github.io/DoodleNest-Whiteboard/) or open `DoodleNest-Whiteboard.html` in a modern browser. The standalone file contains the app and fonts; drawing does not need a server, account, API key, or CDN.

### GitHub Pages

The repository's **`docs/`** folder contains the built site. In **Settings → Pages**, choose **Deploy from a branch**, branch **`main`**, folder **`/docs`**, then save. The published site should be <https://maksbloxx.github.io/DoodleNest-Whiteboard/>.

### Other static hosts

Upload the contents of **`website/`** to a static hosting service. For Vercel Drop, upload that folder; its root contains the ready-to-serve `index.html`.

### Repository folders

| Path       | Purpose                                                           |
| ---------- | ----------------------------------------------------------------- |
| `docs/`    | Built site used by GitHub Pages                                   |
| `website/` | Static site folder for Vercel or another host                     |
| `release/` | Standalone app, Pages ZIP, and source archive for GitHub Releases |
| `src/`     | Editable app source                                               |
| `tools/`   | Build and release packaging scripts                               |
| `tests/`   | Browser regression checks                                         |

The deploy folders are duplicates for two hosting methods; keep `docs/` for the current GitHub Pages setup. `website/` is only needed if you also want to deploy elsewhere. `src/`, `tools/`, and the root package files are needed to develop and rebuild the app. Third-party software and font licenses are listed in `THIRD-PARTY-NOTICES.txt`.

## Development

Requires Node.js 20+ and npm.

```sh
npm ci
npm run dev
```

Useful commands:

```sh
npm run check    # TypeScript check
npm run build    # Rebuild the app and deploy folders
npm run release  # Build a complete one-repository ZIP and release assets
```

Browser regressions (requires Python Playwright and Chromium):

```sh
python tests/quick_check.py
python tests/library_check.py
python tests/icon_check.py
python tests/language_check.py
python tests/branding_check.py
```

## GitHub About

**Description:**

> A fast, offline-friendly browser whiteboard and notebook with 42 editable templates, 48 reusable blocks, 180 original vector icons, Bengali support, and image/document exports.

**Suggested topics:** `whiteboard`, `drawing`, `note-taking`, `canvas`, `whiteboard-app`, `vector-graphics`, `templates`, `icons`, `offline-first`, `github-pages`, `react`, `typescript`, `bengali`, `productivity`.
