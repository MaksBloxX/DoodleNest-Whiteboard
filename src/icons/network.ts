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
  silver,
  sky,
  teal,
  white,
  word,
  yellow,
} from "./brush";
import { laptop, monitor } from "./desktop";

// Original diagram symbols, not vendor artwork. Reuse visual conventions such
// as the round router, port rows and opposing arrows at a consistent scale.
function ports(x: number, y: number, n: number, step = 8) {
  return repeat(n, (i) =>
    rect(x + i * step, y, step - 2.4, 5, 0.8, dark, 1.35),
  );
}
function switchBody() {
  return [
    path("M4 30L13 12H51L60 30V48Q60 51 56 51H8Q4 51 4 48Z"),
    patch("M6 30L14 13H50L58 30Z", shine),
    line("M5 30H59"),
    ...ports(8, 36, 5, 8.5),
    line("M9 46h3M16 46h3M23 46h3", 1.5),
    dot(54, 39, 2.25, lime, 1.5),
  ];
}
function router() {
  return [
    path("M5 22V42A27 12 0 0 0 59 42V22Z"),
    patch("M47 28H58V42Q57 48 47 50Z", shade),
    oval(32, 22, 27, 12, accent),
    oval(32, 22, 26, 11, shine, 0),
    line(
      "M14 22H26L22 19M26 22L22 25M50 22H38L42 19M38 22L42 25M32 20V14L28 17M32 14L36 17M32 24V30L28 27M32 30L36 27",
      1.9,
    ),
    line("M13 39L22 42", 2.2),
    dot(47, 43, 2.5, lime, 1.55),
    dot(40, 44.5, 1.7, ink),
  ];
}
export function cloudShape(f = accent) {
  return path("M19 49C-1 49 -1 23 15 23C16 6 42 5 46 23C62 20 68 47 49 49Z", f);
}
function signal(scale = 1, x = 0, y = 0) {
  return group(
    `translate(${x} ${y}) scale(${scale})`,
    path("M5 18Q32 -3 59 18L54 24Q32 7 10 24Z"),
    path("M15 30Q32 16 49 30L44 36Q32 27 20 36Z"),
    path("M25 42Q32 36 39 42L32 52Z"),
  );
}
function serverUnit(y: number) {
  return group(
    `translate(0 ${y})`,
    rect(9, 0, 46, 14, 3),
    rect(14, 5, 17, 4, 1.4, dark, 1.4),
    dot(47, 7, 2.6, lime, 1.6),
    dot(40, 7, 1.6),
  );
}
function shield() {
  return [
    path("M32 7L53 15L51 39Q48 51 32 58Q16 51 13 39L11 15Z"),
    patch("M32 9L51 16L49 38Q46 50 32 56Z", shade),
  ];
}
export function cylinder() {
  return [
    path("M10 16V48A22 10 0 0 0 54 48V16Z"),
    patch("M41 21H53V47Q53 53 41 56Z", shade),
    oval(32, 16, 22, 10),
    oval(32, 16, 21, 9, shine, 0),
  ];
}
export const network = [
  icon(
    "router",
    "Router",
    "ip core edge gateway routing packet রাউটার",
    teal,
    router,
  ),
  icon(
    "switch",
    "Switch",
    "ethernet layer 2 access l2 lan catalyst switches সুইচ সুইচিং",
    blue,
    () => [
      ...switchBody(),
      line("M24 18H45L41 15M45 18L41 21M40 24H19L23 21M19 24L23 27", 1.85),
    ],
  ),
  icon(
    "firewall",
    "Firewall",
    "security wall brick protection asa ফায়ারওয়াল",
    orange,
    () => [
      rect(4, 11, 48, 42, 3),
      line(
        "M5 21H51M5 32H51M5 42H51M20 11V21M36 11V21M12 21V32M28 21V32M44 21V31M20 32V42M36 32V42M12 42V52M28 42V52",
        1.85,
      ),
      path("M47 25L60 30L59 44Q57 53 47 58Q37 53 35 44L34 30Z", mint),
      line("M41 40L46 45L54 36", 2.7),
    ],
  ),
  icon(
    "multilayer",
    "Layer 3 switch",
    "l3 multilayer distribution core switching সুইচ",
    purple,
    () => [
      ...switchBody(),
      line(
        "M18 21H26L23 18M26 21L23 24M46 21H38L41 18M38 21L41 24M32 19V15L29 17M32 15L35 17M32 23V27L35 25M32 27L29 25",
        1.8,
      ),
      rect(34, 32, 24, 17, 3, white, 1.8),
      word("L3", 46, 45, 12),
    ],
  ),
  icon(
    "wifi-router",
    "Wi-Fi router",
    "wireless home broadband wifi wlan ওয়াইফাই রাউটার",
    mint,
    () => [
      rect(7, 9, 5, 36, 2, paper),
      rect(52, 9, 5, 36, 2, paper),
      path("M3 43L10 34H54L61 43Z", silver),
      rect(3, 42, 58, 12, 3),
      line("M10 48H18M22 48H25", 2),
      ...repeat(3, (i) => dot(39 + 7 * i, 48, 1.9, white, 1.45)),
      signal(0.59, 13, 1),
    ],
  ),
  icon(
    "access-point",
    "Access point",
    "wireless ap wifi wlan hotspot অ্যাক্সেস পয়েন্ট",
    teal,
    () => [
      oval(32, 44, 26, 12, silver),
      oval(32, 40, 26, 12),
      oval(32, 40, 13, 5, paper, 1.8),
      dot(32, 39, 3.5, lime, 1.65),
      line("M32 35V15", 3.2),
      line(
        "M24 14Q18 19 24 24M40 14Q46 19 40 24M18 8Q7 19 18 29M46 8Q57 19 46 29",
        2.35,
      ),
    ],
  ),
  icon("hub", "Ethernet hub", "lan ports repeater wired হাব", yellow, () => [
    path("M4 24L12 18H52L60 24V43L52 49H12L4 43Z", paper),
    rect(4, 24, 56, 20, 3),
    ...ports(9, 31, 6),
    line("M14 39H48", 1.3),
    line("M16 17V10M32 17V10M48 17V10M24 50V56M40 50V56", 2.5),
  ]),
  icon(
    "server",
    "Server",
    "dhcp dns ftp http email web host data সার্ভার",
    blue,
    () => [
      rect(13, 5, 38, 54, 5, dark),
      serverUnit(7),
      serverUnit(24.5),
      serverUnit(42),
    ],
  ),
  icon(
    "rack",
    "Server rack",
    "datacenter data center rack cabinet ডেটা সেন্টার",
    purple,
    () => [
      rect(13, 3, 38, 58, 3, dark),
      ...repeat(5, (i) =>
        group(
          `translate(0 ${8 + i * 10})`,
          rect(17, 0, 30, 8, 1.5, [paper, accent][i % 2], 1.5),
          line("M21 4H31", 1.5),
          dot(42, 4, 1.65, lime, 1.1),
        ),
      ),
    ],
  ),
  icon(
    "storage",
    "Network storage",
    "storage nas san database data center ডেটাবেস",
    mint,
    () => [
      ...cylinder(),
      line("M11 26C11 39 53 39 53 26M11 37C11 50 53 50 53 37", 1.8),
      dot(32, 17, 3, ink),
      line("M32 17L21 13M32 17L41 12M32 17L36 21", 1.7),
      dot(21, 13, 2),
      dot(42, 12, 2),
      dot(36, 21, 2),
    ],
  ),
  icon(
    "internet",
    "Internet",
    "wan isp internet cloud public ইন্টারনেট ক্লাউড",
    sky,
    () => [
      cloudShape(),
      line("M10 36Q9 29 16 28M21 22Q23 15 30 15", 2.4, white),
      dot(37, 41, 17, white, 2.1),
      oval(37, 41, 7.5, 17, accent, 1.8),
      line("M20 41H54M24 31Q37 37 50 31M24 51Q37 45 50 51", 1.65),
    ],
  ),
  icon(
    "pc-host",
    "PC host",
    "workstation desktop end device machine client পিসি",
    blue,
    () => [
      ...monitor(),
      word("PC", 32, 30, 14),
      rect(45, 39, 15, 17, 2, mint, 2),
      rect(48, 42, 9, 6, 1, dark, 1.4),
      line("M50 53V49M55 53V49", 1.3),
    ],
  ),
  icon(
    "wifi-client",
    "Wireless client",
    "laptop end device wireless station user ল্যাপটপ",
    sky,
    () => [
      ...laptop(),
      group(
        "translate(32 27) scale(.37) translate(-32 -32)",
        signal(),
        dot(32, 57, 4),
      ),
    ],
  ),
  icon(
    "voip",
    "IP phone",
    "voip telephony office desk phone ফোন",
    purple,
    () => [
      path("M13 11H49Q54 11 55 16L60 50Q60 55 54 55H11Q6 55 6 50L9 15Z"),
      rect(26, 16, 24, 12, 2, paper, 1.8),
      line("M30 21H46M30 24H40", 1.5),
      ...repeat(3, (i) =>
        group(
          `translate(29 ${34 + 6 * i})`,
          ...repeat(3, (j) => rect(j * 8, 0, 5, 3, 1, white, 1.25)),
        ),
      ),
      path(
        "M12 7H19Q22 7 22 11V20Q22 23 17 23V40Q22 40 22 44V53Q22 57 18 57H10C0 57 3 7 12 7Z",
        silver,
      ),
    ],
  ),
  icon(
    "wifi",
    "Wireless",
    "signal wifi wi fi wlan hotspot wave ওয়াইফাই",
    teal,
    () => [signal(1, 0, 3)],
  ),
  icon(
    "wlc",
    "WLAN controller",
    "wireless lan controller wlc centralized",
    blue,
    () => [
      rect(5, 36, 54, 17, 4),
      ...ports(10, 42, 3),
      line("M41 45H52M32 36V27", 2),
      dot(32, 23, 5, mint, 2),
      line(
        "M22 17Q16 23 22 29M42 17Q48 23 42 29M17 11Q6 23 17 35M47 11Q58 23 47 35",
        2.6,
      ),
    ],
  ),
  icon("modem", "Modem", "dsl broadband cable optical onu মডেম", lime, () => [
    rect(8, 9, 32, 47, 7),
    rect(12, 14, 24, 37, 4, paper, 1.8),
    ...repeat(3, (i) => dot(19, 22 + i * 8, 2.2, [mint, yellow, red][i], 1.4)),
    line("M26 22H31M26 30H31M26 38H31M13 56V60M35 56V60", 2),
    line("M40 40Q58 47 55 30V16", 3),
    rect(50, 7, 10, 12, 2, silver),
  ]),
  icon(
    "rj45",
    "Ethernet cable",
    "rj45 utp cat5 cat6 cable connector lan wire ইথারনেট ক্যাবল",
    yellow,
    () => [
      line("M32 33V46C32 60 51 61 56 51", 9),
      line("M32 33V46C32 60 51 61 56 51", 4.5, accent),
      rect(16, 5, 32, 27, 3, paper),
      ...repeat(6, (i) => rect(19 + i * 4.5, 8, 3, 10, 0.5, accent, 1.05)),
      rect(14, 22, 36, 18, 4),
      rect(25, 18, 14, 14, 2, silver, 1.8),
      line("M23 36H41", 1.5),
    ],
  ),
  icon(
    "patch-panel",
    "Patch panel",
    "physical rack ports lan panel পোর্ট",
    teal,
    () => [
      rect(3, 10, 58, 44, 3, dark),
      ...repeat(2, (i) =>
        group(
          `translate(0 ${15 + 20 * i})`,
          rect(6, 0, 52, 14, 2, accent, 1.8),
          ...ports(9, 4, 6),
          line("M10 11H54", 1.4, white),
        ),
      ),
    ],
  ),
  icon(
    "vpn",
    "VPN",
    "private network tunnel lock secure ভিপিএন",
    purple,
    () => [
      cloudShape(sky),
      path("M26 35V28A10 10 0 0 1 46 28V35H41V28A5 5 0 0 0 31 28V35Z", white),
      rect(20, 33, 32, 25, 5),
      dot(36, 43, 3.7),
      line("M36 43V50", 3),
    ],
  ),
  icon(
    "balancer",
    "Load balancer",
    "distribution service lb traffic load balancing",
    pink,
    () => [
      line(
        "M32 14V48M11 49V31H53V49M7 44L11 48L15 44M28 44L32 48L36 44M49 44L53 48L57 44",
      ),
      rect(21, 4, 22, 12, 2),
      dot(32, 31, 7, paper, 2),
      line("M28 31H36M32 27V35", 1.9),
      ...repeat(3, (i) =>
        rect(4 + i * 21, 50, 14, 10, 2, [blue, mint, yellow][i], 2),
      ),
    ],
  ),
  icon(
    "bridge",
    "Bridge",
    "lan network link wireless bridge repeater ব্রিজ",
    orange,
    () => [
      line("M5 40H59M7 32Q17 30 17 14Q32 48 47 14Q48 29 57 32"),
      rect(13, 13, 7, 37, 2),
      rect(44, 13, 7, 37, 2),
      line("M25 27V40M32 31V40M39 27V40", 1.7),
      line("M6 55H58", 2.8, blue),
    ],
  ),
  icon(
    "mesh",
    "Mesh network",
    "topology wlan network graph peers star ring",
    mint,
    () => [
      line("M32 10L55 27L46 54H18L9 27ZM9 27H55L18 54L32 10L46 54L9 27"),
      ...repeat(5, (i) =>
        dot(
          [32, 55, 46, 18, 9][i],
          [10, 27, 54, 54, 27][i],
          6.4,
          [accent, blue, accent, yellow, accent][i],
          2.3,
        ),
      ),
    ],
  ),
  icon(
    "security",
    "Secure gateway",
    "security network protection check shield সিকিউরিটি",
    mint,
    () => [
      ...shield(),
      line("M22 32L29 39L43 24", 6, ink),
      line("M22 32L29 39L43 24", 2.3, white),
    ],
  ),
];
