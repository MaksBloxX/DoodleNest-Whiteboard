import { type IconDef } from "./brush";
import { desktop } from "./desktop";
import { network } from "./network";
import { feelings } from "./feelings";
import { programming } from "./programming";
import { poses } from "./poses";
import { transport } from "./transport";
import { people } from "./people";
import { apps } from "./apps";
import { effects } from "./effects";

export type Pack = {
  id: string;
  name: string;
  tags: string;
  background: string;
  ink: string;
  icons: IconDef[];
  cover: [number, number, number];
};
export const packs: Pack[] = [
  {
    id: "desktop",
    name: "Desktop & devices",
    tags: "computer hardware pc device ডেস্কটপ কম্পিউটার",
    background: "#eaf2ff",
    ink: "#6a9df6",
    icons: desktop,
    cover: [5, 0, 8],
  },
  {
    id: "feelings",
    name: "Feelings",
    tags: "emoji emotion emoticon reaction face feeling mood ইমোজি অনুভূতি মুড",
    background: "#fff4d9",
    ink: "#eab63a",
    icons: feelings,
    cover: [1, 2, 4],
  },
  {
    id: "ccna",
    name: "CCNA networking",
    tags: "ccna networking topology lan wan device infrastructure নেটওয়ার্ক নেটওয়ার্কিং",
    background: "#ddf8f4",
    ink: "#3cbbab",
    icons: network,
    cover: [2, 0, 4],
  },
  {
    id: "code",
    name: "Programming",
    tags: "program programming code dev software coding developer প্রোগ্রামিং প্রোগ্রাম কোড",
    background: "#f0eaff",
    ink: "#9071ea",
    icons: programming,
    cover: [1, 0, 2],
  },
  {
    id: "human",
    name: "Human poses",
    tags: "human actions pose person activity stick figure man people standing মানুষ দেহ কাজ",
    background: "#ffefde",
    ink: "#f39655",
    icons: poses,
    cover: [0, 1, 3],
  },
  {
    id: "cars",
    name: "Cars & transport",
    tags: "car cars transport travel vehicles vehicle traffic gari গাড়ি যানবাহন",
    background: "#e8f6fb",
    ink: "#60b5d7",
    icons: transport,
    cover: [11, 0, 2],
  },
  {
    id: "people",
    name: "People & roles",
    tags: "human people person team job avatar user profile portrait profession মানুষ লোক পেশা",
    background: "#ffebf2",
    ink: "#e782a7",
    icons: people,
    cover: [2, 1, 8],
  },
  {
    id: "apps",
    name: "Apps & files",
    tags: "desktop program software office file windows app অ্যাপ প্রোগ্রাম সফটওয়্যার",
    background: "#e6f8e9",
    ink: "#57ba8e",
    icons: apps,
    cover: [3, 0, 2],
  },
  {
    id: "effects",
    name: "Effects",
    tags: "special effect doodle sticker symbol annotation সিম্বল ইফেক্ট স্টিকার",
    background: "#fff0e9",
    ink: "#ec8d70",
    icons: effects,
    cover: [2, 1, 0],
  },
];
export const allIcons = packs.flatMap((p) => p.icons);
export const iconById = new Map(allIcons.map((i) => [i.id, i]));
const normalize = (v: string) =>
  v
    .normalize("NFC")
    .toLowerCase()
    .replace(/[-_./&]+/g, " ")
    .trim();
const index = packs.flatMap((p) =>
  p.icons.map((i) => ({
    icon: i,
    text: normalize([p.name, p.tags, i.name, i.id, i.tags].join(" ")),
  })),
);
export function searchIcons(query: string) {
  const words = normalize(query)
    .split(/\s+/)
    .filter((v) => !["icon", "icons", "আইকন"].includes(v));
  return index
    .filter(({ text }) => words.every((word) => text.includes(word)))
    .map(({ icon }) => icon);
}
export function findIcons(ids: string[] = []) {
  return ids.flatMap((id) => {
    const i = iconById.get(id);
    return i ? [i] : [];
  });
}
