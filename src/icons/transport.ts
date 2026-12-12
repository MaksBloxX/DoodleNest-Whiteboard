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
  silver,
  sky,
  teal,
  white,
  yellow,
} from "./brush";

function wheel(x: number, y = 46, r = 6.35) {
  return group(
    `translate(${x} ${y})`,
    dot(0, 0, r, dark, 2.1),
    dot(0, 0, r * 0.46, white),
  );
}
function wheels(a = 16, b = 48, y = 46) {
  return [wheel(a, y), wheel(b, y)];
}
function car() {
  return [
    path(
      "M4 34L10 29L18 18Q20 15 27 15H36Q40 15 43 20L49 29L58 32Q61 33 61 38V44Q61 47 57 47H7Q3 47 3 43Z",
    ),
    path("M14 29L21 20H38L45 29Z", sky, 1.95),
    line("M30 20V29M29 31V43M33 34H37", 1.65),
    patch("M5 41H59V45H5Z", shade),
    rect(54, 35, 6, 4, 1, white, 1.55),
    rect(3.5, 34, 5, 5, 1, red, 1.4),
    ...wheels(),
  ];
}
function cycle() {
  return [
    dot(14, 45, 10.5, paper, 2.45),
    dot(50, 45, 10.5, paper, 2.45),
    line(
      "M14 45L23 26L33 45H14M23 26H42L33 45M50 45L40 17H48M19 20H27M22 20L25 28",
      4.5,
    ),
    line(
      "M14 45L23 26L33 45H14M23 26H42L33 45M50 45L40 17H48M19 20H27M22 20L25 28",
      1.5,
      accent,
    ),
    dot(33, 45, 2.9, accent, 1.6),
    line("M33 45L38 52H42", 2.15),
  ];
}
export const transport = [
  icon("sedan", "Car", "sedan motor automobile গাড়ি কার প্রাইভেটকার", red, car),
  icon("taxi", "Taxi", "taxi cab rental car ট্যাক্সি", yellow, () => [
    ...car(),
    rect(23, 9, 16, 6, 1.5, white, 1.9),
    ...repeat(5, (i) =>
      rect(19 + 4.4 * i, 36, 4.5, 4, 0, i % 2 ? white : ink, 0),
    ),
  ]),
  icon("bus", "Bus", "public coach school van বাস", teal, () => [
    rect(4, 12, 56, 37, 6),
    rect(8, 17, 48, 14, 2, sky, 1.9),
    line("M19 17V30M30 17V30M41 17V30M5 36H59", 1.8),
    line("M5 40H59", 2.8, white),
    rect(39, 31, 9, 17, 1, paper, 1.75),
    ...wheels(15, 50, 48),
  ]),
  icon("suv", "SUV", "jeep four wheel utility car offroad জিপ", blue, () => [
    path("M6 43V16H41L51 30H56Q60 30 60 35V46H7Z"),
    path("M11 21H39L46 30H11Z", sky, 1.85),
    rect(2, 24, 6, 16, 2, dark, 2),
    line("M19 15V12H35V15M20 21V30M31 21V30M30 30V45M33 34H37", 1.85),
    line("M11 42H57", 3, white),
    wheel(17, 46, 7.1),
    wheel(48, 46, 7.1),
  ]),
  icon(
    "sports-car",
    "Sports car",
    "racing super speed car স্পোর্টস কার",
    purple,
    () => [
      path("M5 31L20 27Q29 12 43 27L49 31Q61 32 61 45H4Z"),
      path("M23 29Q30 17 43 29Z", sky, 1.85),
      line("M12 28L8 22M4 21H15M21 35L34 39L39 35H50", 2.15),
      line("M54 35L59 38", 2.3, white),
      ...wheels(15, 48, 45),
    ],
  ),
  icon("pickup", "Pickup", "utility truck carrier car পিকআপ", orange, () => [
    path("M4 28H29V14H42L51 28L59 31L61 46H4Z"),
    path("M33 19H40L46 28H33Z", sky, 1.85),
    line("M29 29V43M33 33H37M9 35H24", 2),
    patch("M5 40H59V45H5Z", shade),
    ...wheels(),
  ]),
  icon(
    "ev",
    "Electric car",
    "ev battery electricity eco charging ইলেকট্রিক গাড়ি",
    mint,
    () => [
      group("translate(0 5)", ...car()),
      path("M35 3H26L22 17H30L28 25L42 11H33Z", yellow, 1.9),
      line("M15 10L10 6M47 12L52 8", 2),
    ],
  ),
  icon(
    "ambulance",
    "Ambulance",
    "hospital emergency van health অ্যাম্বুলেন্স",
    red,
    () => [
      rect(16, 7, 12, 8, 3, accent, 2),
      path("M4 12H40V18H51L60 32V47H4Z", white),
      path("M41 22H49L55 31H41Z", sky, 1.9),
      line("M5 40H59", 4, accent),
      line("M22 19V32M15.5 25.5H28.5", 5.8, accent),
      line("M40 19V46", 1.9),
      ...wheels(15, 49, 47),
    ],
  ),
  icon(
    "truck",
    "Delivery truck",
    "transport lorry van parcel ট্রাক",
    yellow,
    () => [
      rect(3, 12, 36, 31, 3),
      path("M39 22H50L60 34V46H39Z", orange),
      path("M43 26H49L55 34H43Z", sky, 1.7),
      line("M6 46H56M10 25H29M24 20L30 25L24 30", 2.7),
      ...wheels(14, 49),
    ],
  ),
  icon("bicycle", "Bicycle", "bike ride cycling সাইকেল", pink, cycle),
  icon(
    "motorbike",
    "Motorbike",
    "motorcycle ride racing বাইক মোটরসাইকেল",
    red,
    () => [
      wheel(14, 44, 10.5),
      wheel(50, 44, 10.5),
      path("M11 29L18 24H25L32 19L44 24L38 40H28Z"),
      line("M51 44L40 15L33 15M14 44L24 33M8 25H23", 3.7),
      rect(24, 34, 10, 11, 2, silver, 1.8),
      dot(46, 22, 4.75, yellow, 1.95),
      line("M8 20H14", 2),
    ],
  ),
  icon(
    "rickshaw",
    "Auto-rickshaw",
    "cng tuktuk three wheeler rickshaw অটো সিএনজি রিকশা",
    mint,
    () => [
      path("M5 39L7 18Q8 10 17 10H39Q45 10 47 17L53 32L57 45H5Z", yellow),
      rect(10, 18, 19, 16, 2, dark, 1.8),
      path("M34 18H44L49 31H34Z", sky, 1.95),
      path("M5 32H51Q59 34 59 45H5Z"),
      line("M32 17V44M10 39H25", 2),
      ...wheels(15, 50),
    ],
  ),
  icon(
    "train",
    "Train",
    "metro rail station railway ট্রেন রেলগাড়ি",
    blue,
    () => [
      line("M21 45L12 60M43 45L52 60M16 55H48", 3),
      rect(12, 6, 40, 44, 8),
      rect(17, 15, 30, 18, 3, sky, 1.9),
      line("M32 15V33M26 11H38"),
      dot(22, 41, 4, white, 1.8),
      dot(42, 41, 4, white, 1.8),
    ],
  ),
  icon("boat", "Boat", "ship sail ferry travel নৌকা জাহাজ", orange, () => [
    path("M6 40H58L49 53H15Z"),
    line("M32 40V5", 2.4),
    path("M29 8L11 35H29Z", white),
    path("M35 14L51 35H35Z", blue),
    line("M32 8H42L32 12", 2.8, accent),
    line("M5 54Q12 59 18 54Q25 59 32 54Q39 59 46 54Q53 59 59 54", 3, blue),
  ]),
  icon(
    "plane",
    "Airplane",
    "aeroplane flight airport travel বিমান প্লেন",
    sky,
    () => [
      group(
        "rotate(36 32 32)",
        path(
          "M27 22V13Q27 3 32 3Q37 3 37 13V22L59 34V40L37 34L35 50L43 56V60L32 58L21 60V56L29 50L27 34L5 40V34Z",
        ),
        line("M30 14H34M11 34L22 28M53 34L42 28", 2.2),
        line("M32 22V39", 3, white),
      ),
    ],
  ),
  icon("scooter", "Scooter", "vespa ride vehicle স্কুটার", pink, () => [
    wheel(14, 45, 8.5),
    wheel(49, 45, 8.5),
    path("M5 40Q3 28 23 26L30 43H36L42 19H48L50 36Q40 38 40 48H26L20 40Z"),
    line("M43 23L40 11H35M8 26H24", 3.55),
    dot(47, 15, 5, yellow, 1.9),
  ]),
  icon("tractor", "Tractor", "farm agriculture truck ট্রাক্টর", lime, () => [
    path("M11 14H32V27L54 28L57 45H13Z"),
    rect(15, 17, 13, 11, 1, sky, 1.85),
    line("M9 12H35M44 26V15H48", 3.1),
    wheel(18, 43, 13.5),
    wheel(50, 47, 8),
    line("M46 32H51", 2),
  ]),
  icon(
    "traffic",
    "Traffic light",
    "signal road lights transport stop সিগন্যাল ট্রাফিক",
    yellow,
    () => [
      rect(29, 47, 6, 14, 1.7, silver, 2),
      rect(17, 4, 30, 49, 6, dark),
      ...repeat(3, (i) =>
        group(
          `translate(0 ${14 + i * 14})`,
          dot(32, 0, 5.8, [red, accent, mint][i], 1.8),
          path("M9 -4H17V4Z", dark, 1.8),
          path("M55 -4H47V4Z", dark, 1.8),
        ),
      ),
    ],
  ),
];
