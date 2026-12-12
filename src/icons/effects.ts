import {
  accent,
  blue,
  dark,
  dot,
  group,
  heart,
  icon,
  line,
  mint,
  orange,
  oval,
  path,
  pink,
  purple,
  rect,
  red,
  repeat,
  shineStar,
  sky,
  star,
  white,
  yellow,
} from "./brush";

export const effects = [
  icon(
    "sparkle-effect",
    "Sparkles",
    "magic stars shine twinkle আলো তারা",
    yellow,
    () => [
      shineStar(25, 34, 22, accent, 2.5),
      shineStar(47, 14, 11, pink, 2.1),
      shineStar(49, 48, 8, purple),
      dot(11, 10, 2.5),
      dot(39, 57, 1.75),
    ],
  ),
  icon(
    "burst",
    "Pop burst",
    "comic pow wow boom impact highlight star বিস্ময়",
    pink,
    () => [
      path(
        "M7 9L23 17L31 3L37 16L54 8L50 24L61 31L47 37L56 54L39 47L34 61L24 48L9 55L14 37L3 31L16 25Z",
      ),
      path(
        "M19 22L29 25L32 17L36 26L44 22L40 32L48 37L35 37L32 45L28 38L20 40L23 32Z",
        yellow,
        1.9,
      ),
    ],
  ),
  icon(
    "bolt-effect",
    "Lightning",
    "flash thunder energy electric speed বিদ্যুৎ",
    yellow,
    () => [
      path("M31 3H49L36 25H52L19 61L25 36H11Z"),
      line("M9 17L16 21M47 43L54 49M48 15L57 10M31 11L22 27", 2.5),
    ],
  ),
  icon(
    "action",
    "Motion lines",
    "wind fast speed hurry dash running গতি",
    blue,
    () => [
      path(
        "M4 23Q34 24 57 12Q53 25 9 29ZM8 34L57 32L59 38L4 39ZM13 46Q36 44 55 52L39 53Z",
      ),
      line("M10 17L19 16M44 45H51", 2.7),
    ],
  ),
  icon(
    "confetti",
    "Confetti",
    "party celebrate festival birthday celebration উৎসব",
    purple,
    () => [
      path("M6 58L17 21L43 47Z"),
      path("M9 51L27 53L35 50L11 44Z", yellow, 1.6),
      path("M14 37L34 40L26 31L16 29Z", pink, 1.8),
      line("M28 22Q32 19 29 14T29 5M41 35Q46 31 50 35T60 31", 3),
      star(48, 13, 10, yellow, 1.85),
      dot(40, 24, 2.9, mint, 1.5),
      rect(50, 42, 6, 6, 1, red, 1.7),
      dot(14, 11, 2.4, blue, 1.5),
    ],
  ),
  icon("heart-effect", "Heart", "love happy like ভালোবাসা হৃদয়", red, () => [
    group("rotate(-8 32 35)", heart(32, 35, 26, accent, 2.35)),
    line("M14 27Q15 21 20 21", 3, white),
    shineStar(49, 11, 7, yellow, 1.9),
    line("M5 14L11 18M14 7L16 13", 2.25),
  ]),
  icon(
    "bulb-effect",
    "Bright idea",
    "idea inspiration light think lightbulb আইডিয়া বুদ্ধি",
    yellow,
    () => [
      path("M23 45C22 39 14 37 14 25A18 18 0 0 1 50 25C50 37 42 39 41 45Z"),
      rect(23, 45, 18, 10, 3, purple),
      path("M27 55Q32 65 37 55Z", dark),
      line("M29 45V34L23 27M35 45V34L41 27M25 50H39", 2),
      line("M21 21Q23 16 27 15", 2.65, white),
      line("M5 16L9 18M5 29H9M55 18L60 14M55 29H60M32 2V4", 2.25),
    ],
  ),
  icon(
    "speech",
    "Speech bubble",
    "message chat talk callout quote কথা",
    mint,
    () => [
      path("M7 13Q29 6 54 12Q61 23 57 44L34 46L19 58L20 46L7 45Q2 28 7 13Z"),
      ...repeat(3, (i) => dot(20 + i * 12, 29, 3)),
    ],
  ),
  icon(
    "thought",
    "Thought bubble",
    "idea mind cloud thinking ভাবনা",
    sky,
    () => [
      path(
        "M13 38Q1 36 5 24Q4 16 14 16Q18 4 30 10Q40 -1 49 12Q60 10 59 24Q64 38 48 39Q42 47 32 41Q16 49 13 38Z",
      ),
      dot(22, 50, 4, accent, 2),
      dot(14, 58, 2.6, accent, 1.75),
    ],
  ),
  icon(
    "exclamation",
    "Exclamation",
    "attention emphasis important ! গুরুত্বপূর্ণ সতর্কতা",
    orange,
    () => [
      path("M25 6L43 9L35 41H25Z"),
      dot(29, 52, 7, accent, 2.25),
      line("M16 18L7 14M16 26L6 28M48 21L58 19M47 29L54 33", 2.85),
    ],
  ),
  icon("question", "Question", "confused doubt help ? প্রশ্ন", purple, () => [
    path(
      "M13 18C16 -3 52 -1 52 20C52 33 36 31 35 42H24C23 25 40 29 40 19C40 12 26 12 24 21Z",
    ),
    dot(29, 53, 7, accent, 2.35),
    line("M8 27L15 29M49 40L55 46M51 34L59 35", 2.6),
  ]),
  icon("fire", "Fire", "flame trending hot popular আগুন", orange, () => [
    path(
      "M30 4Q45 14 44 29Q50 27 51 19C67 42 49 59 32 59C12 59 1 39 17 21Q17 28 23 31Q33 16 30 4Z",
    ),
    path("M33 29Q34 38 24 45C12 58 43 65 44 49Q42 37 33 29Z", yellow, 2),
  ]),
  icon(
    "star-effect",
    "Star",
    "favorite rating winner badge তারকা তারা",
    yellow,
    () => [
      group("rotate(-8 32 32)", star(32, 33, 29, accent, 2.35)),
      line("M18 27L28 26L32 18", 2.8, white),
      line("M48 9L52 4M53 16L60 14M7 45L12 43", 2.4),
    ],
  ),
  icon(
    "swoop",
    "Swoosh arrow",
    "doodle curve arrow pointer direction তীর",
    mint,
    () => [
      path("M5 53Q12 22 43 18L40 7L60 20L47 42L45 28Q24 27 5 53Z"),
      line("M8 34Q12 24 25 19", 2.1),
    ],
  ),
  icon(
    "circle-effect",
    "Highlight ring",
    "circle mark oval emphasis দাগ হাইলাইট",
    red,
    () => [
      group(
        "rotate(-13 32 32)",
        oval(32, 32, 28, 17, "none", 4.8, accent),
        line("M6 29C10 7 49 8 56 22C66 42 28 57 13 50", 2.7, accent),
      ),
      line("M45 50L52 55M53 43L60 45", 2.5),
    ],
  ),
  icon(
    "approved",
    "Check mark",
    "done yes success right correct ok pass tick ঠিক হ্যাঁ",
    mint,
    () => [
      path("M5 32L14 23L26 36L51 10L60 17L26 55Z"),
      line("M29 42L49 21", 2.65, white),
    ],
  ),
  icon(
    "cross-effect",
    "Cross",
    "x no fail delete wrong error ভুল না",
    red,
    () => [
      path(
        "M15 6L32 23L50 7L58 16L41 33L56 49L46 57L31 41L14 58L6 48L22 32L6 15Z",
      ),
      line("M14 15L23 24M44 45L49 50", 2.9, white),
    ],
  ),
  icon(
    "pointer-effect",
    "Click",
    "tap pointer press hand gesture touch ক্লিক",
    yellow,
    () => [
      group(
        "rotate(-15 32 37)",
        path(
          "M23 51L13 36C9 30 15 27 19 31L24 36V12Q24 6 29 7Q33 7 33 13V25Q39 21 42 28Q47 25 50 32Q56 30 56 37V43Q56 51 50 55V59H27V55Z",
          white,
        ),
        line("M33 24V32M42 28V34M50 32V37", 2),
      ),
      line("M5 21H12M9 9L15 14M22 4V8M33 6L29 11", 3.2, accent),
    ],
  ),
];
