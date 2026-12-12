import {
  accent,
  blue,
  dark,
  dot,
  group,
  icon,
  ink,
  lime,
  line,
  mint,
  orange,
  paper,
  patch,
  path,
  pink,
  purple,
  rect,
  red,
  repeat,
  shade,
  shine,
  shineStar,
  silver,
  sky,
  teal,
  white,
  yellow,
} from "./brush";

export function screen(
  x: number,
  y: number,
  w: number,
  h: number,
  color = accent,
) {
  const k = Math.min(w, h) / 23;
  return group(
    `translate(${x} ${y})`,
    rect(0, 0, w, h, 2.8 * k, color),
    patch(
      `M2 ${h - 3}L${w * 0.5} 1.2H${w * 0.75}L${w * 0.25} ${h - 1.2}H4Z`,
      shine,
    ),
    line(`M5 ${h - 5}h${w - 10}`, 1.4, white),
    line(`M6 6h${w * 0.17}`, 1.8, white),
  );
}
export function monitor() {
  return [
    path("M26 41 L38 41L40 53H24Z", silver),
    rect(17, 52, 30, 5, 2.5, paper),
    rect(4, 8, 56, 37, 5, paper),
    screen(8, 12, 48, 26),
    dot(32, 41.5, 1.3),
  ];
}
export function laptop() {
  return [
    rect(9, 10, 46, 35, 4, dark),
    screen(13, 14, 38, 26),
    path("M9 44H55L61 50V52Q61 55 57 55H7Q3 55 3 52V50Z", paper),
    line("M4 50H60M26 47H38", 1.9),
    patch("M5 51H59V53H5Z", shade),
  ];
}
export const desktop = [
  icon(
    "desktop",
    "Desktop",
    "pc computer monitor display screen ডেস্কটপ কম্পিউটার মনিটর",
    blue,
    () => [
      ...monitor(),
      path("M29 18L43 27L36 28L40 34L36 36L32 29L28 34Z", white, 1.8),
      shineStar(52, 10, 7),
    ],
  ),
  icon("keyboard", "Keyboard", "typing peripherals keys কীবোর্ড", purple, () => [
    line("M30 19V13Q30 7 37 7H44"),
    rect(2.5, 17, 59, 35, 5),
    patch("M4 45Q7 48 11 48H59V49H6Z", shade),
    ...repeat(3, (i) =>
      group(
        `translate(7 ${22 + i * 6.8})`,
        ...repeat(7, (j) => rect(j * 7.3, 0, 5.3, 4.4, 1, white, 1.3)),
      ),
    ),
    rect(7, 42.5, 9, 4.4, 1, white, 1.4),
    rect(18.5, 42.5, 27, 4.4, 1, paper, 1.4),
    rect(48, 42.5, 8, 4.4, 1, white, 1.4),
  ]),
  icon("laptop", "Laptop", "notebook computer macbook pc ল্যাপটপ", mint, () => [
    ...laptop(),
    line("M27 21L22 26L27 31M37 21L42 26L37 31M34 20L30 32", 2.1),
  ]),
  icon(
    "workstation",
    "PC tower",
    "computer CPU case gaming cabinet ডেস্কটপ",
    teal,
    () => [
      path("M13 10L25 4H48L52 7V52L40 60H13Z", dark),
      rect(12, 10, 28, 50, 3, paper),
      path("M40 11L52 6V52L40 60Z", silver),
      line("M19 17H33M19 21H33M46 33V44", 2),
      dot(26, 38, 10, accent, 2.1),
      dot(26, 38, 4, white, 1.8),
      line("M26 30V33M34 38H31M26 46V43M18 38H21", 1.6),
      dot(32, 54, 2, ink),
      line("M19 54H24"),
    ],
  ),
  icon("phone", "Smartphone", "mobile ios android ফোন মোবাইল", pink, () => [
    group(
      "rotate(7 32 32)",
      rect(16, 3, 32, 58, 6, paper),
      rect(19.5, 7, 25, 47, 3),
      patch("M21 27L37 8H42L21 36Z", shine),
      line("M28 10H36M29 57.5H35", 1.8),
      ...repeat(3, (i) =>
        rect(22 + i * 7, 43, 5, 5, 1.25, [yellow, purple, white][i], 1.1),
      ),
    ),
    shineStar(13, 22, 6),
  ]),
  icon("tablet", "Tablet", "ipad drawing pen stylus ট্যাব", purple, () => [
    rect(7, 5, 42, 54, 5, white),
    rect(11, 9, 34, 43, 2),
    line("M25 55.5H31", 1.9),
    line("M18 34Q26 15 24 30T34 28Q32 37 39 30", 3, white),
    group(
      "rotate(16 50 35)",
      rect(47, 11, 7, 37, 3, yellow, 1.9),
      path("M47 47L51 56L54 47Z", paper, 1.8),
      line("M47 18H54", 1.8),
    ),
  ]),
  icon("mouse", "Mouse", "pc cursor click মাউস", mint, () => [
    line("M30 17Q22 4 36 4H43"),
    group(
      "rotate(-14 32 36)",
      rect(15, 14, 34, 46, 16),
      path("M16 34L16 30A16 16 0 0 1 48 30V34Z", white),
      line("M32 14V34"),
      rect(29, 20, 6, 11, 3, accent, 2),
      line("M21 40Q21 51 29 54", 2, white),
    ),
    line("M50 13L54 8M54 20L60 18"),
  ]),
  icon("printer", "Printer", "paper print office scanner প্রিন্টার", blue, () => [
    rect(15, 5, 34, 21, 2, white),
    line("M21 11H43M21 16H35", 1.7),
    rect(4, 20, 56, 27, 6),
    rect(5.5, 30, 53, 15, 4, shade, 0),
    dot(53, 26, 2.2, lime, 1.5),
    line("M11 26H17", 2),
    rect(11, 33, 42, 10, 3, dark, 2),
    path("M16 37H48L51 58H13Z", white),
    line("M21 43H42M21 48H38M21 53H33", 1.8),
  ]),
  icon(
    "headphones",
    "Headphones",
    "audio music sound headset হেডফোন",
    orange,
    () => [
      path("M6 39V29A26 25 0 0 1 58 29V39H52V29A20 19 0 0 0 12 29V39Z", dark),
      rect(4, 32, 13, 22, 6),
      rect(47, 32, 13, 22, 6),
      rect(13, 28, 9, 31, 4, paper),
      rect(42, 28, 9, 31, 4, paper),
      line("M27 22V32M33 19V35M39 22V29", 2.3),
    ],
  ),
  icon("webcam", "Webcam", "video meeting webcam lens ওয়েবক্যাম", purple, () => [
    path("M21 38H43L48 54H16Z", silver),
    rect(7, 12, 50, 31, 13),
    dot(32, 27.5, 13, white, 2.1),
    dot(32, 27.5, 9, dark, 2),
    dot(35, 24, 3.4, white),
    dot(14, 27, 2.4, lime, 1.6),
    line("M50 25V30", 2),
  ]),
  icon(
    "controller",
    "Gamepad",
    "games joystick play controller গেম গেমপ্যাড",
    pink,
    () => [
      line("M32 23Q29 7 39 7"),
      path(
        "M18 15Q9 14 6 29L3 46Q1 60 12 55L23 44H41L52 55Q63 60 61 46L58 29Q55 14 46 15Q32 21 18 15Z",
      ),
      path("M16 23H21V29H27V34H21V40H16V34H10V29H16Z", white, 1.9),
      ...repeat(4, (i) =>
        dot(
          [45, 51, 45, 39][i],
          [25, 31, 37, 31][i],
          2.65,
          [mint, yellow, purple, sky][i],
          1.55,
        ),
      ),
      line("M29 38H34", 2),
    ],
  ),
  icon(
    "flash",
    "USB drive",
    "memory flash pen drive pendrive storage ইউএসবি পেনড্রাইভ",
    yellow,
    () => [
      group(
        "rotate(35 32 32)",
        rect(22, 3, 20, 24, 1, silver),
        rect(17, 22, 30, 37, 6),
        line("M22 28H42", 2),
        rect(26, 9, 4, 7, 0, ink, 0),
        rect(34, 9, 4, 7, 0, ink, 0),
        rect(26, 49, 12, 5, 2.5, white, 1.8),
        line("M32 44V33M29 36L32 33L35 36M32 41L26 38M32 43L37 40", 1.6),
      ),
    ],
  ),
  icon(
    "chip",
    "Processor",
    "chip cpu gpu silicon electronics প্রসেসর",
    teal,
    () => [
      ...repeat(4, (i) =>
        group(
          `rotate(${i * 90} 32 32)`,
          line("M18 4V13M25 4V13M32 4V13M39 4V13M46 4V13", 3),
        ),
      ),
      rect(11, 11, 42, 42, 5),
      rect(19, 19, 26, 26, 3, dark),
      line("M25 24H38M24 29H32", 2, white),
      dot(15.5, 48, 1.45),
    ],
  ),
  icon(
    "hdd",
    "Hard drive",
    "disk storage hdd data drive হার্ডডিস্ক",
    blue,
    () => [
      rect(11, 4, 42, 56, 5, silver),
      dot(32, 27, 17, accent, 2.1),
      dot(32, 27, 5, paper, 2),
      line("M21 25Q23 18 30 16", 2.2, white),
      path("M43 49L31 35L47 43Z", paper),
      dot(45, 46, 4, white, 1.8),
      line("M18 53H30M17 10h1M46 10h1"),
    ],
  ),
  icon("ram", "Memory", "ram ddr computer মেমোরি র‍্যাম", mint, () => [
    group(
      "rotate(-17 32 32)",
      rect(5, 17, 54, 29, 2),
      rect(6, 40, 52, 6, 1, yellow, 1.8),
      ...repeat(4, (i) => rect(10 + i * 11.7, 23, 8.5, 11, 1, dark, 1.6)),
      ...repeat(11, (i) => line(`M${11 + 4 * i} 42v3`, 1.35)),
      line("M5 28H8M56 28H59"),
    ),
  ]),
  icon("speakers", "Speakers", "music sound audio স্পিকার", purple, () => [
    ...repeat(2, (i) =>
      group(
        `translate(${5 + i * 29} 10)`,
        rect(0, 0, 24, 45, 4),
        dot(12, 29, 8.5, paper, 1.8),
        dot(12, 29, 4, dark, 1.5),
        dot(12, 10, 4, pink, 2),
        line("M6 17H18", 1.35),
      ),
    ),
  ]),
  icon("watch", "Smartwatch", "watch time wearable ঘড়ি", pink, () => [
    rect(22, 3, 20, 58, 5),
    rect(12, 12, 40, 40, 11, dark),
    rect(16, 16, 32, 32, 8, paper),
    line("M32 22V32L40 37", 3),
    dot(32, 32, 3, accent, 1.9),
    rect(52, 24, 4, 9, 2, silver, 1.8),
  ]),
  icon("camera", "Camera", "photography picture photo ক্যামেরা", yellow, () => [
    path(
      "M5 24Q5 18 10 18H17L22 10H39L44 18H54Q60 18 60 24V49Q60 54 54 54H10Q5 54 5 49Z",
    ),
    line("M6 27H59M6 45H59", 1.8),
    dot(32, 36, 15, white, 2.1),
    dot(32, 36, 10, blue, 2),
    dot(35, 33, 3.4, white),
    rect(48, 21.5, 6, 3.5, 1, red, 1.15),
  ]),
];
