import {
  accent,
  blue,
  dark,
  dot,
  group,
  icon,
  lime,
  line,
  mint,
  orange,
  oval,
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
  sky,
  teal,
  white,
  word,
  yellow,
} from "./brush";
import { cloudShape, cylinder } from "./network";

function windowFrame(color = white) {
  return [
    rect(4, 9, 56, 46, 5, color),
    path("M4 20V14Q4 9 9 9H55Q60 9 60 14V20Z", accent),
    dot(11, 14.5, 1.65),
    dot(17, 14.5, 1.65),
    dot(23, 14.5, 1.65),
  ];
}
function tile(value: string) {
  return [
    rect(8, 7, 48, 50, 8),
    patch("M10 44L45 9H54L12 54Z", shine),
    line("M14 17Q14 13 18 13H26", 2.1, white),
    word(value, 34, 48, 25),
  ];
}
function hex(value: string) {
  return [
    path("M32 4L56 17V47L32 60L8 47V17Z"),
    patch("M54 19L32 32V58L54 46Z", shade),
    word(value, 32, 39, 19),
  ];
}
export const programming = [
  icon(
    "source",
    "Source code",
    "code editor coding html software console ide কোড",
    purple,
    () => [
      ...windowFrame(),
      line("M24 30L15 37L24 44M40 30L49 37L40 44M35 26L29 48", 3.2),
    ],
  ),
  icon("python", "Python", "py programming language পাইথন", blue, () => [
    path(
      "M11 37C2 37 2 18 13 18H34V14H20V11C20 2 46 2 46 11V24Q46 30 39 30H20Q15 30 15 37Z",
    ),
    dot(26, 11, 1.9),
    path(
      "M53 27C62 27 62 46 51 46H30V50H44V53C44 62 18 62 18 53V40Q18 34 25 34H44Q49 34 49 27Z",
      yellow,
    ),
    dot(38, 53, 1.9),
  ]),
  icon(
    "javascript",
    "JavaScript",
    "js ts frontend web scripting language জাভাস্ক্রিপ্ট",
    yellow,
    () => tile("JS"),
  ),
  icon("html", "HTML", "website markup frontend tag html5 web", orange, () => [
    path("M9 6H55L51 52L32 59L13 52Z"),
    patch("M32 8H53L49 50L32 56Z", shine),
    word("HTML", 32, 26, 13),
    line("M26 35L21 40L26 45M38 35L43 40L38 45M34 33L30 47", 2.6),
  ]),
  icon("css", "CSS", "styles stylesheet frontend web css3", blue, () => [
    rect(8, 6, 40, 50, 4),
    line("M15 14H41M15 20H32", 2, white),
    word("CSS", 28, 39, 17),
    group(
      "rotate(32 49 38)",
      rect(44, 16, 10, 32, 2, pink, 2),
      path("M44 47H54L49 58Z", paper, 2),
      line("M45 23H54", 2),
    ),
  ]),
  icon(
    "typescript",
    "TypeScript",
    "ts javascript language typed web",
    blue,
    () => tile("TS"),
  ),
  icon(
    "react",
    "React",
    "jsx reactjs native frontend framework atom রিয়েক্ট",
    teal,
    () => [
      ...repeat(3, (i) =>
        group(
          `rotate(${i * 60} 32 32)`,
          oval(32, 32, 28, 10.8, "none", 4.1),
          oval(32, 32, 28, 10.8, "none", 1.3, accent),
        ),
      ),
      dot(32, 32, 5.5, accent, 1.9),
    ],
  ),
  icon("java", "Java", "jvm coffee hot cup জাভা", orange, () => [
    path("M43 26C64 19 63 44 45 41L44 36C55 37 55 28 43 31Z", paper),
    path("M11 24H48V32Q47 52 31 52H26Q12 52 11 32Z"),
    oval(29.5, 24, 18.5, 5, white, 2.2),
    oval(29.5, 25, 13, 2.5, dark, 0),
    line("M22 15Q15 9 25 5M32 16Q25 10 35 3M41 16Q37 12 43 9", 2.5),
    line("M8 54Q32 61 55 54", 3),
  ]),
  icon("cpp", "C++", "c plus cpp systems programming language", sky, () =>
    hex("C++"),
  ),
  icon("csharp", "C#", "dotnet c sharp development language", purple, () =>
    hex("C#"),
  ),
  icon("php", "PHP", "backend php scripting web", purple, () => [
    oval(32, 32, 29, 18),
    line("M12 24Q24 14 42 19", 2.2, white),
    word("php", 32, 37, 20),
  ]),
  icon(
    "node",
    "Node.js",
    "nodejs javascript server runtime backend",
    lime,
    () => [
      ...hex("JS"),
      dot(32, 7, 4.3, white, 1.9),
      dot(9, 46, 4.3, white, 1.9),
      dot(55, 46, 4.3, white, 1.9),
    ],
  ),
  icon("ruby", "Ruby", "gem rails jewel diamond language", red, () => [
    path("M4 25L17 10H47L60 25L32 56Z"),
    path("M4 25H60L47 10H17Z", shine, 1.8),
    line("M17 10L21 25L32 56L43 25L47 10M21 25L32 10L43 25", 1.9),
    line("M11 21L16 15", 2.6, white),
  ]),
  icon(
    "terminal",
    "Terminal",
    "command cli cmd prompt shell bash console টার্মিনাল",
    mint,
    () => [
      ...windowFrame(dark),
      line("M14 29L23 37L14 45M29 45H43", 3.4, accent),
    ],
  ),
  icon(
    "git",
    "Git",
    "github gitlab version control branch merge source repository",
    orange,
    () => [
      path(
        "M5 29L29 5Q32 2 35 5L59 29Q62 32 59 35L35 59Q32 62 29 59L5 35Q2 32 5 29Z",
      ),
      line("M27 19V46M27 26Q29 35 42 34", 3),
      dot(27, 19, 4.7, paper, 2.1),
      dot(27, 46, 4.7, paper, 2.1),
      dot(42, 34, 4.7, paper, 2.1),
    ],
  ),
  icon(
    "api",
    "API",
    "interface integration rest cloud http json programming",
    teal,
    () => [
      rect(11, 15, 42, 34, 6),
      line("M6 11V23H11M58 11V23H53M6 53V41H11M58 53V41H53", 2),
      word("API", 32, 38, 18),
      ...repeat(4, (i) =>
        dot(i % 2 ? 58 : 6, i > 1 ? 53 : 11, 3.1, yellow, 1.7),
      ),
    ],
  ),
  icon(
    "sql",
    "SQL database",
    "db mysql data postgresql storage ডেটাবেস",
    yellow,
    () => [
      ...cylinder(),
      word("SQL", 32, 44, 16),
      line("M18 15Q25 10 36 11", 2, white),
    ],
  ),
  icon(
    "json",
    "JSON",
    "code braces document object data file web",
    pink,
    () => [
      path("M11 4H38L53 19V59H11Z", white),
      path("M38 4V19H53Z"),
      rect(8, 22, 48, 26, 5),
      word("{ }", 32, 41, 21),
      line("M18 12H31M18 17H25", 1.6),
    ],
  ),
  icon(
    "container",
    "Containers",
    "docker kubernetes cluster boxes microservices packaging",
    blue,
    () => [
      ...[0, 1, 2].map((i) =>
        group(
          `translate(${[32, 18, 46][i]} ${[17, 40, 40][i]})`,
          path(
            "M-13 -7L0 -14L13 -7V7L0 14L-13 7Z",
            [accent, mint, purple][i],
            2,
          ),
          path("M0 0L13 -7V7L0 14Z", shade, 1.7),
          path("M-13 -7L0 0L13 -7L0 -14Z", shine, 1.7),
        ),
      ),
    ],
  ),
  icon("bug", "Bug", "debug fix error testing সফটওয়্যার বাগ", red, () => [
    line(
      "M21 6L26 15M43 6L38 15M20 28L12 24V16M44 28L52 24V16M15 36H6M49 36H58M20 44L12 49V56M44 44L52 49V56",
      2.9,
    ),
    dot(32, 22, 12, dark, 2.3),
    oval(32, 38, 17, 20),
    line("M32 19V58", 2.2),
    dot(24, 31, 3),
    dot(40, 31, 3),
    dot(24, 43, 3.5),
    dot(40, 43, 3.5),
  ]),
  icon(
    "ide",
    "Code editor",
    "vscode ide visual studio code development editor app সফটওয়্যার",
    blue,
    () => [
      ...windowFrame(dark),
      line("M17 21V54", 1.7),
      line("M10 26H12M10 32H12M10 38H12", 1.9, white),
      line("M23 27H43M30 48H40", 2.7, accent),
      line("M30 34H51", 2.7, mint),
      line("M26 41H44", 2.7, pink),
    ],
  ),
  icon(
    "mobile-app",
    "Mobile app",
    "mobile android ios app flutter engineer development অ্যাপ",
    purple,
    () => [
      rect(10, 4, 32, 56, 6, paper),
      rect(14, 9, 24, 41, 3),
      line("M23 55H29"),
      rect(21, 18, 38, 26, 5, white),
      line("M33 25L27 31L33 37M47 25L53 31L47 37M42 23L38 39", 2.4),
    ],
  ),
  icon(
    "cloud-code",
    "Cloud code",
    "hosting server cloud functions deploy web devops aws",
    sky,
    () => [
      cloudShape(),
      line("M25 27L18 34L25 41M39 27L46 34L39 41M34 24L30 44", 2.85),
    ],
  ),
  icon("binary", "Binary", "machine language data bits cpu chip", lime, () => [
    rect(10, 10, 44, 44, 5, dark),
    ...repeat(4, (i) =>
      group(
        `rotate(${i * 90} 32 32)`,
        line("M18 5V10M27 5V10M37 5V10M46 5V10", 2.6),
      ),
    ),
    word("101", 32, 29, 16, accent),
    word("010", 32, 44, 16, accent),
  ]),
];
