import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { strToU8, zipSync } from "fflate";
import { download } from "../files";
import { Glyph } from "./IconVector";
import { packs } from "./catalog";

// Render only local artwork. The asset archive never includes notebook text,
// captions, private notes or the coordinates of items on a user's canvas.
export function exportIcons(ids: string[]) {
  const requested = new Set(ids);
  const entries = packs.flatMap((pack) =>
    pack.icons
      .filter((def) => requested.has(def.id))
      .map((def) => ({ pack, def })),
  );
  if (!entries.length) return;
  const container = document.createElement("div");
  const root = createRoot(container);
  flushSync(() =>
    root.render(
      <>
        {entries.map(({ def }) => (
          <svg
            key={def.id}
            xmlns="http://www.w3.org/2000/svg"
            width="256"
            height="256"
            viewBox="0 0 64 64"
          >
            <title>{def.name}</title>
            <Glyph id={def.id} />
          </svg>
        ))}
      </>,
    ),
  );
  const xml = new XMLSerializer();
  const files: Record<string, Uint8Array> = {};
  entries.forEach(({ pack, def }, i) => {
    const src = xml.serializeToString(container.children[i]);
    if (entries.length === 1)
      download(new Blob([src], { type: "image/svg+xml" }), def.id + ".svg");
    else files[pack.name + "/" + def.id + ".svg"] = strToU8(src);
  });
  root.unmount();
  if (entries.length > 1) {
    const bytes = zipSync(files, { level: 5 });
    download(
      new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
      "DoodleNest-Icons.zip",
    );
  }
}
