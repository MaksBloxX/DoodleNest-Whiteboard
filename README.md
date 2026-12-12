<div align="center">

# DoodleNest Whiteboard

**A lightweight, offline-friendly whiteboard for drawing, planning, and collecting ideas.**

[![GitHub stars](https://img.shields.io/github/stars/MaksBloxX/DoodleNest-Whiteboard?style=social)](https://github.com/MaksBloxX/DoodleNest-Whiteboard/stargazers)
[![Open the app](https://img.shields.io/badge/try_the_live_app-DoodleNest-7c5ce7)](https://maksbloxx.github.io/DoodleNest-Whiteboard/)

[Try the live app](https://maksbloxx.github.io/DoodleNest-Whiteboard/) · [Report a bug](https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new) · [Suggest a feature](https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new)

</div>

DoodleNest gives you a quick canvas for sketching, mapping ideas, and keeping notes—without an account or a complicated setup. Your notebook is saved in your browser on your device; it is **not cloud-synced**.

## What you can do

- **Draw freely:** add shapes, arrows, text, handwriting, sticky notes, and images.
- **Organize work:** create pages, keep private notes beside a page, and undo or redo changes.
- **Start with a structure:** use **42 editable templates** or add **48 reusable blocks** to a canvas.
- **Add visual ideas:** browse **180 original vector icons** across nine packs, then label, connect, and arrange them.
- **Use your language:** switch the interface between **English and বাংলা** in Settings. The choice is remembered on your device; canvas text can be written in either language.
- **Search and reuse:** search icons in English or Bengali, and keep favorites and recently used icons.
- **Export your work:** save a notebook backup, or export a page as PNG, SVG, or PDF.

## Try it now

Open the [live app](https://maksbloxx.github.io/DoodleNest-Whiteboard/) or download and open **`DoodleNest-Whiteboard.html`** from this repository in a modern browser. The standalone file includes the app and fonts; drawing does not require a server, account, API key, or CDN.

### Saving and backups

DoodleNest automatically saves to the current browser profile on this device. This is local browser storage—not cloud sync. Another browser, device, or website address has separate storage.

To move or protect your work, use the notebook menu to **Download backup**. The `.inkflow` backup includes pages and notes. Use **Import file** to restore it.

### Export a PDF

1. Select **Export** in the top bar.
2. Choose **PDF**.
3. Set the export area to **Current page** or **All pages**.
4. Select **Download PDF**.

PDFs have one print-ready sheet per canvas. Private page notes are not included. PNG and SVG exports are also available.

## Run locally

You need **Node.js 20 or newer** and npm.

```bash
git clone https://github.com/MaksBloxX/DoodleNest-Whiteboard.git
cd DoodleNest-Whiteboard
npm ci
npm run dev
```

Open the local URL printed by Vite in your terminal. The development server watches source files and reloads the app as you work.

Useful commands:

```bash
npm run check    # TypeScript check
npm run build    # Build the standalone app and refresh docs/ and website/
npm run release  # Build and package the full repository for a release
```

## Deploy with GitHub Pages

The repository is set up to publish the built site from **`main` → `/docs`**.

1. Make your changes in `src/` (and related source files).
2. From the repository folder, run:
   ```bash
   npm ci
   npm run build
   ```
   This rebuilds `DoodleNest-Whiteboard.html`, `docs/`, and `website/`.
3. Commit and push the changes, including the updated `docs/` folder, to the `main` branch.
4. On GitHub, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/docs`**, then save.
5. After GitHub Pages finishes publishing, open the site URL shown on the Pages settings screen. This project’s live site is <https://maksbloxx.github.io/DoodleNest-Whiteboard/>.

For another static host, deploy the contents of **`website/`** instead. Its root contains the ready-to-serve `index.html`.

## Project layout

| Path | What it is for |
| --- | --- |
| `src/` | Editable React and TypeScript app source |
| `docs/` | Built website published by GitHub Pages |
| `website/` | Built site for other static hosts |
| `release/` | Standalone build and release assets |
| `tools/` | Build and packaging scripts |
| `tests/` | Browser regression checks |

## Checks

Browser checks require Python Playwright and Chromium. Build first, then run:

```bash
python tests/quick_check.py
python tests/library_check.py
python tests/icon_check.py
python tests/language_check.py
python tests/branding_check.py
```

## Ideas and contributions

Have an idea that would make the board more useful? Open a [feature request](https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new) or report a problem. A few possible directions for future improvements are:

- More starter templates and icon packs.
- Additional export formats or print-layout controls.
- More keyboard shortcuts and accessibility refinements.
- Optional ways to move a notebook between devices.

These are suggestions, not promises or features that are already implemented. Contributions and thoughtful feedback are welcome.

## Help the project grow

If DoodleNest is useful to you, please consider giving the repository a **star** on GitHub. Stars help other people discover the project—thank you!

[⭐ Star DoodleNest Whiteboard](https://github.com/MaksBloxX/DoodleNest-Whiteboard/stargazers)

---

**License and third-party notices:** See `THIRD-PARTY-NOTICES.txt` for third-party software and font notices.
