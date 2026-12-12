import { type Stamp } from '../model'
import {
  art,
  arrow,
  bars,
  blue,
  box,
  caption,
  centerText,
  dot,
  drum,
  flat,
  gray,
  group,
  hues,
  line,
  link,
  list,
  mint,
  panel,
  peach,
  pink,
  placeholder,
  purple,
  rect,
  rule,
  small,
  snow,
  sparkline,
  sticky,
  text,
  title,
  violet,
  white,
  yellow,
} from './kit'
import { parseLines, timeline } from './builder'

export function tree() {
  const lead = box(324, 0, 263, 80, 'Studio lead', purple, 25, { stamp: 'people' })
  const teams = ['Design', 'Engineering', 'Operations'].map((s, i) =>
    box(27 + i * 308, 189, 233, 76, s, hues[i + 1], 25),
  )
  const members = ['Artist', 'Writer', 'Web', 'Mobile', 'Sales', 'Support'].map((s, k) =>
    box(k * 154, 394, 134, 76, s, hues[Math.floor(k / 2) + 1], 21),
  )
  return [
    lead,
    ...teams.flatMap((team, i) => [link(lead, team, (1 - i) * 28), team]),
    ...members.flatMap((member, i) => [link(teams[Math.floor(i / 2)], member), member]),
  ]
}
export function architecture() {
  const web = box(5, 208, 153, 94, 'Browser', yellow, 24)
  const api = box(245, 207, 175, 96, 'API', blue, 28, { type: 'hexagon' })
  const read = box(504, 97, 182, 70, 'Read', mint, 24),
    write = box(504, 336, 182, 70, 'Write', pink, 24)
  const cache = box(775, 63, 161, 124, 'Cache', purple, 23, { type: 'cloud' })
  return [
    web,
    api,
    read,
    write,
    cache,
    link(web, api),
    link(api, read, -22),
    link(api, write, 22),
    link(read, cache),
    arrow(699, 368, 779, 368),
    ...drum(793, 299, 137, 133, blue, 'Store'),
    arrow(661, 183, 813, 292, 19, { lineStyle: 'dashed' }),
    caption(0, 0, 240, 'App architecture', purple, 22),
    small(162, 209, 78, 'Request', 16, { align: 'center' }),
    small(705, 218, 216, 'Cache miss', 16, { angle: 28 }),
    sticky(120, 351, 143, 'Watch for\nslow reads', yellow, -5, { decor: 'tape', size: 20 }),
  ]
}
export function entity(x: number, y: number, label: string, fields: string[], color = blue, w = 230) {
  return group(
    ...panel(x, y, w, 78 + fields.length * 42, label, color),
    ...fields.map((f, k) => small(x + 16, y + 70 + k * 42, w - 23, f, 18, { font: 'mono', weight: 500 })),
  )
}
export function schema() {
  return [
    ...title('Bookshop data model', 'pencil', purple),
    ...entity(0, 165, 'Readers', ['id   PK', 'name', 'email'], blue, 234),
    ...entity(337, 102, 'Orders', ['id   PK', 'reader_id', 'book_id', 'quantity', 'order_date'], yellow, 246),
    ...entity(686, 164, 'Books', ['id   PK', 'title', 'author', 'price'], mint, 243),
    arrow(324, 222, 245, 222),
    arrow(592, 261, 673, 261),
    centerText(281, 182, 80, 'N : 1', 18),
    centerText(632, 218, 81, 'N : 1', 18),
    small(0, 462, 770, 'PK = primary key   •   N : 1 = many to one', 19, { color: gray }),
  ]
}
export function cycle() {
  const a = box(300, 0, 227, 79, 'Discover', yellow, 25, { stamp: 'idea' }),
    b = box(591, 205, 212, 79, 'Build', mint, 26, { stamp: 'pencil' }),
    c = box(310, 417, 211, 79, 'Test', blue, 26, { stamp: 'check' }),
    d = box(13, 202, 227, 79, 'Reflect', pink, 25, { stamp: 'people' })
  return [
    a,
    b,
    c,
    d,
    link(a, b, -52),
    link(b, c, -51),
    link(c, d, -52),
    link(d, a, -54),
    art(360, 137, 119, 'rocket', 103),
    centerText(412, 257, 303, 'Repeat', 38, { weight: 555, angle: -3 }),
    art(331, 311, 167, 'underline', 23, -3, violet),
  ]
}
export function milestones() {
  return timeline(
    'From idea to launch',
    parseLines(
      'Day 1: Explore ideas\nDay 3: Make a sketch\nDay 7: Build a demo\nDay 10: User test\nDay 14: Launch',
    ),
  )
}
export function phone(x: number, y: number, w = 215, h = 389) {
  return group(
    rect(x, y, w, h, white, { lineStyle: 'solid', sw: 3 }),
    flat(x + w * 0.356, y + 12, w * 0.29, 6, '#333343'),
    flat(x + w * 0.33, y + h - 18, w * 0.34, 5, '#333343'),
  )
}
export function mobile() {
  return [
    ...phone(0, 59),
    ...phone(334, 59),
    ...phone(668, 59),
    ...['Welcome', 'Explore', 'Confirm'].map((s, k) =>
      centerText(108 + k * 334, 0, 224, s, 24, { weight: 555 }),
    ),
    art(44, 149, 130, 'rocket', 113),
    centerText(108, 289, 186, 'Off we go!', 23),
    caption(20, 361, 175, 'Get started', purple),
    caption(350, 99, 183, 'Search', snow, 17),
    ...placeholder(351, 158, 180, 83, mint),
    ...[0, 1, 2].flatMap((i) => [
      dot(370, 275 + i * 51, 17, hues[i]),
      rule(402, 267 + i * 51, 518, 267 + i * 51, { sw: 6 }),
      rule(402, 281 + i * 51, 479, 281 + i * 51, { sw: 4 }),
    ]),
    art(729, 157, 92, 'check'),
    centerText(776, 280, 183, 'All set!', 24),
    caption(688, 361, 175, 'Continue', mint),
    arrow(237, 261, 315, 261),
    arrow(570, 261, 649, 261),
  ]
}
export function browser(x: number, y: number, w: number, h: number) {
  return group(
    rect(x, y, w, h, white, { lineStyle: 'solid', sw: 2.75 }),
    line(x, y + 43, x + w, y + 43, { lineStyle: 'solid' }),
    ...[pink, yellow, mint].map((c, i) =>
      dot(x + 23 + 24 * i, y + 22, 6.6, c, { lineStyle: 'solid', sw: 1.65 }),
    ),
  )
}
export function web() {
  return [
    ...browser(0, 0, 908, 541),
    art(31, 70, 33, 'flower'),
    small(75, 67, 193, 'Studio', 26, { weight: 740 }),
    small(464, 76, 244, 'Work     About     Blog', 19),
    caption(736, 65, 146, 'Get in touch', pink, 17),
    text(45, 152, 420, 'Ideas in\nfull bloom.', 45, { weight: 601, leading: 1.1 }),
    caption(48, 295, 198, 'See our work', purple, 21),
    ...placeholder(481, 147, 376, 207, blue),
    ...['Research', 'Design', 'Build'].flatMap((s, i) => [
      box(46 + i * 280, 405, 250, 92, s, [peach, mint, purple][i], 23, {
        stamp: (['idea', 'pencil', 'bolt'] as Stamp[])[i],
      }),
    ]),
  ]
}
export function journey() {
  const o = [...title('Reader journey', 'people', purple)]
  const level = [0.5, 0.71, 0.12, 0.8, 0.9]
  ;['Discover', 'Browse', 'Sign up', 'Read', 'Return'].forEach((s, i) => {
    const x = i * 188
    o.push(
      box(x, 96, 170, 58, s, hues[i], 21),
      centerText(
        x + 85,
        180,
        163,
        ['Find a link', 'Pick a topic', 'Create a login', 'Read a story', 'Save a favorite'][i],
        18.5,
      ),
      box(x, 405, 170, 81, ['Curious', 'Excited', 'Confused', 'Focused', 'Happy'][i], hues[i], 20),
    )
    if (i > 0) o.push(rule(x - 9, 162, x - 9, 493, { lineStyle: 'dashed' }))
    if (i > 0)
      o.push(line(x - 103, 379 - 132 * level[i - 1], x + 85, 379 - 132 * level[i], { color: violet, sw: 4 }))
  })
  level.forEach((v, i) => o.push(dot(i * 188 + 85, 379 - v * 132, 13, hues[i])))
  return o
}
export function persona() {
  return [
    rect(0, 0, 282, 478, purple),
    dot(141, 126, 88, white),
    art(81, 62, 120, 'people'),
    centerText(141, 245, 247, 'Farah, 22', 31, { weight: 600 }),
    centerText(141, 302, 246, 'Design student\nDhaka', 22),
    art(99, 395, 83, 'heart', 63, 8),
    ...panel(310, 0, 565, 171, 'Goals', mint),
    list(333, 66, 520, 'Build a portfolio\nAsk classmates for feedback', 22),
    ...panel(310, 204, 565, 168, 'Frustrations', pink),
    list(333, 269, 519, 'Sketches scattered across apps\nHard to work on a small screen', 22),
    box(309, 407, 565, 72, '“I want to start with a sketch.”', yellow, 25, {
      font: 'script',
      size: 32,
      weight: 645,
    }),
  ]
}
export function dashboard() {
  const o = [
    ...browser(0, 0, 927, 525),
    flat(14, 58, 152, 453, snow),
    art(59, 79, 63, 'sun'),
    caption(24, 182, 131, 'Overview', purple, 18),
    ...['Activity', 'Projects', 'Reports', 'Settings'].map((s, i) => small(41, 257 + i * 54, 111, s, 19)),
  ]
  ;['Visitors', 'Orders', 'Returns'].forEach((s, i) => {
    const x = 192 + 238 * i
    o.push(
      rect(x, 77, 221, 112, [blue, mint, peach][i]),
      small(x + 16, 93, 177, s, 19),
      small(x + 16, 125, 190, ['1,280', '318', '12'][i], 33, { weight: 735 }),
    )
  })
  return [
    ...o,
    ...panel(192, 220, 331, 264, 'This week', yellow),
    ...panel(552, 220, 339, 264, 'This month', purple),
    ...bars(226, 312, 251, 135, [0.49, 0.6, 0.4, 0.74, 0.85, 0.61]),
    ...sparkline(592, 316, 253, 131, [0.19, 0.31, 0.63, 0.38, 0.51, 0.9]),
  ]
}
export function empathy() {
  return [
    ...['Says', 'Thinks', 'Does', 'Feels'].flatMap((s, k) => {
      const x = (k % 2) * 461,
        y = Math.floor(k / 2) * 265
      return [
        rect(x, y, 439, 237, hues[k]),
        centerText(x + 219, y + 33, 358, s, 29, { weight: 600 }),
        centerText(
          x + 219,
          y + 101,
          301,
          ['“I like to draw first.”', 'Can I do it faster?', 'Sketches on paper', 'Proud of sharing work'][k],
          22,
        ),
      ]
    }),
    dot(449, 252, 83, white, { sw: 3 }),
    art(394, 197, 111, 'people'),
  ]
}
