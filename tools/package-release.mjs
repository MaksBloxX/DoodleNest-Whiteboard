// Build one repository bundle and the release downloads after `npm run build`.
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
  "THIRD-PARTY-NOTICES.txt",
  "DoodleNest-Whiteboard.html",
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

const releaseDir = resolve(root, "release");
mkdirSync(releaseDir, { recursive: true });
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
  `Packaged ${completeFiles.length} files in one repository ZIP with website/, docs/ and release/.`,
);
