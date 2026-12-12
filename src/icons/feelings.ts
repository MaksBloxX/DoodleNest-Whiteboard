import {
  type Mark,
  accent,
  blue,
  dark,
  dot,
  group,
  heart,
  icon,
  ink,
  line,
  mint,
  orange,
  oval,
  patch,
  path,
  pink,
  purple,
  red,
  rect,
  shade,
  shineStar,
  sky,
  star,
  white,
  word,
  yellow,
} from "./brush";

const gold = "#ffcc52",
  blush = "#ff936d",
  rose = "#ff608b";
const cheeks = () => [
  oval(15, 37, 5, 2.7, blush, 0),
  oval(49, 37, 5, 2.7, blush, 0),
];
const eyes = (x = 32, y = 28) => [
  oval(x - 10, y, 2.7, 4, ink, 0),
  oval(x + 10, y, 2.7, 4, ink, 0),
];
const smiles = () => line("M15 29Q21 19 27 29M37 29Q43 19 49 29", 3.1);
const grin = () => [
  path("M17 35Q32 39 47 35Q45 51 32 51Q19 51 17 35Z", dark),
  path("M23 47Q32 40 41 47Q32 55 23 47Z", rose, 1.5),
];
const drop = (x: number, y: number, s = 1) =>
  group(
    `translate(${x} ${y}) scale(${s})`,
    path("M0 -8Q-11 3 -3 7Q0 9 3 7Q11 3 0 -8Z", blue, 2),
    line("M-2 1V3", 1.6, white),
  );
function face(
  id: string,
  name: string,
  tags: string,
  features: () => Mark[],
  color = yellow,
) {
  return icon(id, name, tags, color, () => [
    dot(32, 32, 26, accent, 2.35),
    patch("M8 38C17 56 47 59 57 33Q54 55 32 57Q14 56 8 38Z", shade),
    line("M15 19Q18 13 25 12", 2.6, white),
    ...features(),
  ]);
}
export const feelings = [
  face("happy", "Happy", "smile joy glad হাসি খুশি আনন্দ", () => [
    ...eyes(),
    ...cheeks(),
    line("M22 38Q32 51 42 38", 3),
  ]),
  face(
    "heart-eyes",
    "In love",
    "heart love eyes adore crush ভালোবাসা ভালবাসা প্রেম",
    () => [
      heart(20, 26, 10, rose, 1.8),
      heart(44, 26, 10, rose, 1.8),
      ...grin(),
    ],
    gold,
  ),
  face("laugh", "Laughing", "joy tears funny lol হাসি মজা", () => [
    smiles(),
    ...grin(),
    group("rotate(32 9 35)", drop(9, 35, 0.93)),
    group("rotate(-32 55 35)", drop(55, 35, 0.93)),
  ]),
  face("wink", "Wink", "play joke চোখ টিপ", () => [
    oval(22, 27, 3.2, 4.2, ink, 0),
    line("M38 28Q43 21 49 28M22 39Q33 49 43 36", 2.9),
    ...cheeks(),
  ]),
  face("cool", "Cool", "sunglasses style awesome চশমা কুল", () => [
    line("M8 24H56M26 28Q32 25 38 28", 3),
    path("M10 24H29L27 31Q26 35 20 35Q13 35 12 31Z", dark),
    path("M35 24H54L52 31Q51 35 45 35Q38 35 37 31Z", dark),
    line("M17 31L21 27M42 31L46 27", 2, white),
    line("M26 43Q35 48 43 40", 2.9),
  ]),
  face(
    "sad",
    "Sad",
    "unhappy disappointed upset দুঃখ মন খারাপ",
    () => [
      ...eyes(32, 31),
      line("M15 24Q22 23 25 19M39 19Q42 23 49 24M23 45Q32 36 41 45", 2.6),
    ],
    gold,
  ),
  face(
    "angry",
    "Angry",
    "mad frustrated rage রাগ রেগে",
    () => [
      ...eyes(32, 31),
      line("M15 20L28 27M36 27L49 20M23 45Q32 35 41 45", 3.1),
      line("M53 5Q51 12 46 10M54 14Q56 11 61 12M52 16Q50 14 46 15", 2.5),
    ],
    "#ff8971",
  ),
  face("cry", "Crying", "tears sob কান্না কষ্ট দুঃখ", () => [
    path("M14 29H23L22 55Q17 55 13 49Z", sky, 1.6),
    path("M41 29H50L51 49Q47 55 42 55Z", sky, 1.6),
    line("M13 29Q21 29 25 23M39 23Q43 29 51 29", 3.1),
    oval(32, 41, 6, 8, dark, 2.1),
    line("M29 45Q32 42 35 45", 2.4, pink),
  ]),
  face("wow", "Surprised", "shocked surprised amazed wow অবাক বিস্ময়", () => [
    dot(21, 27, 7.2, white, 2),
    dot(43, 27, 7.2, white, 2),
    dot(21, 28, 3),
    dot(43, 28, 3),
    oval(32, 43, 5, 6.7, dark, 2.1),
    line("M45 5L48 2M52 11L58 8", 2.1),
  ]),
  face("thinking", "Thinking", "hmm idea ভাবনা চিন্তা ভাবছি", () => [
    ...eyes(35, 27),
    line("M18 23L29 18M40 18L51 21M27 39Q35 36 41 38", 2.55),
    path(
      "M21 52Q15 46 18 41Q21 38 24 44L26 47L40 42Q47 40 46 46L38 50Q44 51 39 56L31 61H22Q16 60 21 52Z",
      orange,
      2.15,
    ),
  ]),
  face(
    "sleepy",
    "Sleepy",
    "dream tired rest zzz ঘুম ক্লান্ত",
    () => [
      line("M15 28Q20 34 26 28M38 28Q44 34 49 28", 2.8),
      oval(32, 42, 5, 4, dark, 1.9),
      word("z", 44.5, 24, 14, dark),
      word("Z", 55, 15.5, 15.5),
    ],
    gold,
  ),
  face(
    "blush",
    "Blushing",
    "shy cute sweet লজ্জা মিষ্টি",
    () => [
      oval(17, 36, 6, 4, rose, 0),
      oval(47, 36, 6, 4, rose, 0),
      smiles(),
      line("M26 38Q32 44 38 38", 2.6),
    ],
    "#ffcc81",
  ),
  face("grinning", "Grinning", "big smile grin positive খুশি আনন্দ", () => [
    ...eyes(32, 26),
    path("M15 34Q33 37 49 34Q46 50 32 50Q18 50 15 34Z", white),
    line("M18 41Q32 43 46 41M26 36V48M38 36V48", 1.5),
  ]),
  face(
    "sick",
    "Sick",
    "fever ill unwell অসুস্থ জ্বর",
    () => [
      line("M15 28L25 32M39 32L49 28M25 43Q32 37 39 43", 2.7),
      group(
        "rotate(-30 48 37)",
        rect(31, 37, 30, 7, 3.5, white, 1.8),
        line("M43 40.5H56", 2.2, red),
        dot(56, 40.5, 2.4, red),
      ),
    ],
    mint,
  ),
  face(
    "scared",
    "Scared",
    "fear panic scary afraid ভয় ভয়ভীতি",
    () => [
      ...eyes(),
      oval(32, 43, 7, 8, dark, 2),
      line("M18 18Q22 20 26 17M38 17Q42 20 46 18", 2),
      oval(12, 43, 7.4, 12, orange, 2),
      oval(52, 43, 7.4, 12, orange, 2),
      line("M11 35L12 42M53 35L52 42", 1.7),
    ],
    sky,
  ),
  face(
    "confused",
    "Confused",
    "unsure question confused doubt দ্বিধা প্রশ্ন",
    () => [
      ...eyes(30, 30),
      line("M14 20L24 22M34 22Q40 16 46 20M20 44Q28 38 40 43", 2.7),
      path(
        "M47 9C48 2 61 2 61 10C61 15 55 15 55 20H50C50 12 56 14 56 10Q53 6 51 10Z",
        purple,
        1.7,
      ),
      dot(52.5, 25, 2.55, purple, 1.5),
    ],
  ),
  face(
    "star-struck",
    "Excited",
    "stars excited awesome সেরা মুগ্ধ",
    () => [
      star(20, 26, 10.5, white, 1.9),
      star(44, 26, 10.5, white, 1.9),
      ...grin(),
      shineStar(54, 8, 5.5, pink, 1.65),
    ],
    "#ffb05d",
  ),
  face("silly", "Silly", "funny tongue goofy joke মজা দুষ্টু", () => [
    dot(23, 25, 8, white, 1.9),
    dot(25, 26, 3.4),
    dot(45, 29, 3.5),
    line("M18 35Q30 44 45 38", 2.8),
    path("M30 40L31 46Q32 55 41 51Q45 49 44 39Z", pink, 2.1),
    line("M37 41V46", 1.55),
  ]),
  face("nervous", "Nervous", "worried stressed sweat stress চিন্তিত চাপ", () => [
    ...eyes(30, 29),
    rect(16, 38, 29, 9, 4.5, white, 1.9),
    line("M23 39V45M30 39V45M37 39V45", 1.4),
    drop(51, 19, 1.28),
  ]),
  face(
    "bored",
    "Bored",
    "neutral whatever tired uninterested বিরক্ত",
    () => [line("M15 28H26M38 28H49M24 42H40", 3.1), ...cheeks()],
    gold,
  ),
  face(
    "dizzy",
    "Dizzy",
    "confused faint exhausted মাথা ঘোরা",
    () => [
      line(
        "M13 28C13 17 30 18 28 29C26 38 15 34 18 28Q20 24 23 28M36 28C36 17 53 18 51 29C49 38 38 34 41 28Q43 24 46 28",
        2.5,
      ),
      line("M20 43Q24 39 30 43T43 43", 2.7),
    ],
    purple,
  ),
  face("kiss", "Kiss", "love heart flying kiss ভালোবাসা", () => [
    oval(21, 27, 3, 4, ink, 0),
    line("M38 28Q42 23 48 28M29 35Q41 37 33 40Q39 45 28 45", 2.8),
    heart(49, 44, 10, red, 1.9),
  ]),
  face("party", "Party", "party fun birthday celebrate উৎসব উদযাপন", () => [
    smiles(),
    path("M29 40L10 31L7 43Z", pink, 1.9),
    line("M10 36L4 32M9 41L3 46M34 40H29", 2.2),
    path("M11 19L14 3L30 12Z", purple, 2),
    line("M13 10L19 15", 1.9, white),
    shineStar(55, 13, 6, mint),
    dot(58, 29, 2.2, red),
  ]),
  face("nerd", "Nerd", "glasses clever smart study পড়া চশমা", () => [
    line("M9 26H55", 2.9),
    dot(20, 28, 9.5, white, 2.5),
    dot(44, 28, 9.5, white, 2.5),
    dot(22, 29, 3.2),
    dot(42, 29, 3.2),
    path("M27 43H37V49H27Z", white, 1.7),
    line("M22 41Q32 46 42 41M32 44V49", 2),
  ]),
];
