// Build the single-repository bundle and its reusable release assets after npm run build.
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  statSync,
  mkdirSync,
} from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { strToU8, zipSync } from "fflate";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fixed = [
  ".gitignore",
  "LICENSE",
  "README.md",
  "GITHUB-SETUP.md",
  "THIRD-PARTY-NOTICES.txt",
  "DoodleNest-Whiteboard.html",
  "Inkflow.html",
  "index.html",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "vite.config.ts",
];
const folders = ["src", "tools", "tests", "website", "docs"];
function walk(folder) {
  return readdirSync(resolve(root, folder), { withFileTypes: true }).flatMap(
    (entry) => {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) return walk(path);
      return statSync(resolve(root, path)).isFile() ? [path] : [];
    },
  );
}
const paths = [...fixed, ...folders.flatMap(walk)].sort();
const files = Object.fromEntries(
  paths.map((path) => [path, strToU8(readFileSync(resolve(root, path)))]),
);
const source = zipSync(
  Object.fromEntries(
    paths.map((path) => [`DoodleNest-Whiteboard/${path}`, files[path]]),
  ),
  { level: 7 },
);
writeFileSync(resolve(root, "DoodleNest-Whiteboard-Source.zip"), source);
writeFileSync(resolve(root, "Inkflow-Source.zip"), source); // legacy download alias

const releaseDir = resolve(root, "release");
mkdirSync(releaseDir, { recursive: true });
const releaseGuide = [
  "# DoodleNest Whiteboard release assets",
  "",
  "- `DoodleNest-Whiteboard.html` is the standalone offline app.",
  "- `DoodleNest-Whiteboard-Pages.zip` is a root-ready static Pages deployment with `index.html` and notices.",
  "- `DoodleNest-Whiteboard-Source.zip` is the source archive with a top-level project folder.",
  "",
  "To publish these as a GitHub Release, open the repository's Releases page, create a release/tag, and attach these files. The repository folder itself stays deployable from `docs/`; `website/` is for manual static-host uploads such as Vercel Drop.",
  "",
].join("\n");
writeFileSync(resolve(releaseDir, "README.md"), releaseGuide);
for (const name of [
  "DoodleNest-Whiteboard.html",
  "DoodleNest-Whiteboard-Pages.zip",
  "DoodleNest-Whiteboard-Source.zip",
]) {
  writeFileSync(resolve(releaseDir, name), readFileSync(resolve(root, name)));
}
const completeFiles = [...paths, ...walk("release")];
const complete = zipSync(
  Object.fromEntries(
    completeFiles.map((path) => [
      path,
      strToU8(readFileSync(resolve(root, path))),
    ]),
  ),
  { level: 7 },
);
writeFileSync(resolve(root, "DoodleNest-Whiteboard-Complete.zip"), complete);
console.log(
  `Packed one repository ZIP (${completeFiles.length} files) with website/, docs/ and release/ included.`,
);
