// Produce a true one-file offline copy, including distribution notices.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { strToU8, zipSync } from "fflate";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const text = (file) => readFileSync(resolve(root, file), "utf8");
const modules = [
  "react",
  "react-dom",
  "scheduler",
  "zustand",
  "lucide-react",
  "perfect-freehand",
  "fflate",
  "roughjs",
  "hachure-fill",
  "path-data-parser",
  "points-on-curve",
  "points-on-path",
  "@fontsource-variable/dm-sans",
  "@fontsource-variable/shantell-sans",
  "@fontsource-variable/caveat",
  "@fontsource-variable/noto-sans-bengali",
];
const notices =
  "DoodleNest Whiteboard • Third-party component and typeface notices\n" +
  modules
    .map((name) => {
      const base = "node_modules/" + name;
      const pkg = JSON.parse(text(base + "/package.json"));
      return `\n${name} ${pkg.version}\n${"=".repeat(50)}\n${text(base + "/LICENSE").trim()}\n`;
    })
    .join("");
const html = text("dist/index.html").replace(
  "</body>",
  () => `<!--\n${notices.replaceAll("-->", "--&gt;")}\n-->\n</body>`,
);
writeFileSync(resolve(root, "THIRD-PARTY-NOTICES.txt"), notices);
writeFileSync(resolve(root, "DoodleNest-Whiteboard.html"), html);
// Keep the earlier filename as a compatibility alias for existing links.
writeFileSync(resolve(root, "Inkflow.html"), html);
writeFileSync(resolve(root, "dist/index.html"), html);

// Ready for a GitHub Pages branch root, including repository subpaths. No
// bundler, node_modules, external asset URLs or environment variables needed.
const site = resolve(root, "website");
mkdirSync(site, { recursive: true });
writeFileSync(resolve(site, "index.html"), html);
writeFileSync(resolve(site, ".nojekyll"), "");
writeFileSync(resolve(site, "THIRD-PARTY-NOTICES.txt"), notices);
// Keep the repository's Vite entry at the root; publish the built site from /docs.
const docs = resolve(root, "docs");
mkdirSync(docs, { recursive: true });
writeFileSync(resolve(docs, "index.html"), html);
writeFileSync(resolve(docs, ".nojekyll"), "");
writeFileSync(resolve(docs, "THIRD-PARTY-NOTICES.txt"), notices);
const portable = zipSync(
  {
    "index.html": strToU8(html),
    ".nojekyll": new Uint8Array(),
    "THIRD-PARTY-NOTICES.txt": strToU8(notices),
  },
  { level: 9 },
);
writeFileSync(resolve(root, "DoodleNest-Whiteboard-Pages.zip"), portable);
writeFileSync(resolve(root, "Inkflow-GitHub-Pages.zip"), portable);
