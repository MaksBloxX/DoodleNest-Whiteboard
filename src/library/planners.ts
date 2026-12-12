import { type Item, type Stamp } from '../model'
import {
  arrow,
  art,
  blue,
  box,
  caption,
  centerText,
  dot,
  flat,
  gray,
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
  ribbons,
  rule,
  small,
  sticky,
  table,
  text,
  title,
  violet,
  white,
  yellow,
} from './kit'

export function kanban() {
  const cards = [
    ['Sketch screens', 'Review copy', 'Find testers'],
    ['User interviews', 'Build demo'],
    ['Define goals', 'Team kickoff'],
  ]
  const items = [
    ...title('Project board', 'bolt', yellow),
    ...ribbons(0, 91, 928, ['To do', 'Doing', 'Done'], [pink, yellow, mint], 29),
  ]
  cards.forEach((col, i) => {
    const x = i * 319
    items.push(rect(x, 173, 290, 326, '#fafafa', { sw: 1.4, color: '#b8bac7', lineStyle: 'dashed' }))
    col.forEach((s, k) => {
      const y = 193 + 101 * k
      items.push(
        box(
          x + 17,
          y,
          256,
          77,
          s,
          [purple, blue, peach, yellow, pink, mint, mint][i * 3 + k - (i === 2 ? 1 : 0)],
          20,
          { angle: (k === 1 ? -1 : 1) * 1.4, stamp: i === 2 ? 'check' : k === 1 ? 'pencil' : 'star', sw: 2 },
        ),
      )
    })
  })
  return items
}
export function daily() {
  const o = [
    ...title('My day', 'sun', yellow),
    ...panel(0, 98, 423, 376, 'Schedule', blue),
    ...panel(465, 98, 439, 193, 'Top three', mint),
  ]
  ;['Read & journal', 'Deep work', 'Lunch break', 'Team call', 'Go for a walk'].forEach((s, i) => {
    const y = 170 + i * 59
    o.push(
      caption(19, y, 99, ['8 AM', '10 AM', '1 PM', '3 PM', '6 PM'][i], hues[i], 17),
      text(144, y + 2, 263, s, 22),
    )
    if (i < 4) o.push(rule(137, y + 44, 399, y + 44))
  })
  return [
    ...o,
    list(492, 166, 392, 'Make an outline\nFinish a first draft\nGet feedback', 22, [0]),
    sticky(483, 327, 155, 'One thing\nat a time', yellow, -5, { decor: 'tape', font: 'script', size: 29 }),
    art(698, 329, 72, 'coffee', 77, 7),
    text(682, 421, 215, 'Take a break!', 23, { angle: -3 }),
    art(687, 457, 154, 'underline', 20, -3, violet),
  ]
}
export function roadmap() {
  const o = [...title('Six-week roadmap', 'flag', peach)]
  const parts = ['Research', 'Prototyping', 'User testing', 'Development', 'Launch']
  const span = [
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 3],
    [5, 1],
  ]
  for (let i = 0; i < 6; i++) {
    const x = 205 + i * 117
    o.push(
      caption(x, 95, 107, 'Week ' + (i + 1), hues[i]),
      rule(x - 5, 142, x - 5, 505, { lineStyle: 'dashed' }),
    )
  }
  parts.forEach((s, i) => {
    const y = 160 + i * 70
    o.push(
      text(3, y + 9, 188, s, 23),
      rule(0, y + 56, 908, y + 56),
      rect(210 + span[i][0] * 117, y, span[i][1] * 117 - 20, 44, hues[i], { sw: 2.15 }),
    )
  })
  o.push(art(833, 427, 53, 'star', 50, 7))
  return o
}
export function matrix() {
  const items: Item[] = [...title('Priority grid', 'target', mint)]
  ;['Do first', 'Schedule', 'Delegate', 'Let go'].forEach((s, i) => {
    const x = (i % 2) * 445,
      y = Math.floor(i / 2) * 202 + 96
    items.push(
      rect(x, y, 427, 183, [pink, mint, blue, purple][i]),
      text(x + 23, y + 15, 388, s, 28, { weight: 610 }),
      small(
        x + 23,
        y + 60,
        380,
        ['Important and urgent', 'Important, not urgent', 'Urgent, less important', 'Neither'][i],
      ),
      list(
        x + 22,
        y + 110,
        377,
        ['Send proposal', 'Plan next week', 'Organize files', 'Extra meetings'][i],
        22,
        [],
      ),
    )
  })
  return items
}
export function habit() {
  const items = [...title('Small steps, every day', 'flower', mint)]
  const things = ['Read 10 pages', 'Stretch', 'Sketch', 'Walk outside', 'Journal']
  ;['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((day, i) =>
    items.push(caption(242 + 95 * i, 88, 82, day, hues[i % 6])),
  )
  things.forEach((task, i) => {
    const y = 156 + 70 * i
    items.push(text(0, y, 220, task, 22), rule(0, y + 47, 905, y + 47))
    for (let j = 0; j < 7; j++)
      items.push(list(268 + j * 95, y - 8, 46, ' ', 38, j < [3, 1, 4, 2, 3][i] ? [0] : [], { leading: 1.2 }))
  })
  return items
}
export function storyboard() {
  const captions = [
    'A problem',
    'The search',
    'A discovery',
    'First attempt',
    'A turning point',
    'A fresh start',
  ]
  return [
    ...title('Six scenes', 'pencil', pink),
    ...captions.flatMap((s, i) => {
      const x = (i % 3) * 311,
        y = 88 + Math.floor(i / 3) * 218
      return [
        ...placeholder(x, y, 283, 146, hues[i]),
        dot(x + 17, y + 179, 16, hues[i], { text: String(i + 1), size: 18 }),
        text(x + 49, y + 162, 242, s, 22),
      ]
    }),
  ]
}
export function why() {
  const words = [
    'Fewer readers',
    'Irregular posts',
    'Writing takes too long',
    'No outline',
    'Topic chosen too late',
    'No planning time',
  ]
  const cards = words.map((w, i) => box(i * 94, 84 + i * 84, 355, 60, w, hues[(i + 3) % 6], 22))
  return [
    ...title('Five whys', 'idea', peach),
    ...cards,
    ...cards
      .slice(1)
      .flatMap((c) => [
        arrow(c.x + 269, c.y - 54, c.x + 335, c.y - 10, 15),
        text(c.x + 341, c.y - 62, 94, 'Why?', 21, { font: 'script', size: 28, weight: 650, angle: 5 }),
      ]),
    sticky(19, 325, 180, 'Choose a\ntopic on\nMonday', yellow, -5, { decor: 'tape', size: 25 }),
    art(208, 399, 81, 'swirl', 58, -5),
  ]
}
export function lotus() {
  const phrases = [
    'Change the scale',
    'Remove a step',
    'Ask a friend',
    'Go offline',
    'Make learning fun',
    'Team up',
    'Borrow a rule',
    'Reverse it',
    'Draw it',
  ]
  const nodes = phrases.map((s, i) =>
    box(
      (i % 3) * 326,
      Math.floor(i / 3) * 206,
      218,
      93,
      s,
      i === 4 ? purple : hues[(i + 1) % 6],
      i === 4 ? 26 : 23,
      { angle: ((i % 3) - 1) * 1.8, sw: i === 4 ? 3.3 : 2.3 },
    ),
  )
  return [
    ...nodes.filter((_, i) => i !== 4).map((n) => link(nodes[4], n)),
    ...nodes,
    art(469, 135, 53, 'idea'),
  ]
}
export function cornell() {
  const o = [
    ...title('Cornell notes', 'pencil', blue),
    caption(650, 5, 249, 'The water cycle', blue, 21),
    rect(0, 86, 902, 439, white),
    flat(4, 90, 244, 298, '#fff8dd', { round: false }),
    line(254, 89, 254, 389),
    line(2, 390, 900, 390),
    ...['Cues', 'Notes', 'Summary'].map((w, i) =>
      caption([20, 274, 20][i], [103, 103, 413][i], 155, w, [yellow, blue, mint][i], 21),
    ),
    text(20, 179, 215, 'What starts\nthe cycle?', 23),
    text(20, 286, 215, 'How do clouds\nform?', 23),
    list(
      275,
      168,
      600,
      'Sunlight warms lakes and rivers.\nLiquid water becomes vapor.\nVapor cools into tiny droplets.\nDroplets join and fall as rain.',
      22,
    ),
    art(812, 298, 61, 'sun'),
    text(210, 415, 638, 'Water travels between the ground and the air, changing form along the way.', 23),
  ]
  return o
}
export function flashcards() {
  const facts = [
    ['Orbit', 'The path of an object around another object.'],
    ['Rotation', 'A spin around an axis.'],
    ['Gravity', 'A pull between objects with mass.'],
    ['Light-year', 'The distance light travels in a year.'],
  ]
  return [
    ...title('Recall cards', 'planet', purple),
    ...facts.flatMap(([front, back], k) => {
      const x = (k % 2) * 461,
        y = Math.floor(k / 2) * 215 + 91
      return [
        rect(x, y, 436, 190, hues[k], { sw: 2.5 }),
        caption(x + 15, y + 17, 60, '0' + (k + 1), white, 16),
        text(x + 90, y + 15, 305, front, 26, { weight: 600 }),
        line(x + 21, y + 68, x + 414, y + 68, { sw: 1.7 }),
        text(x + 24, y + 91, 390, back, 22),
      ]
    }),
  ]
}
export function recall() {
  return [
    ...title('Revision ladder', 'check', mint),
    ...['Learn', 'Recall', 'Practice', 'Review'].flatMap((s, i) => {
      const x = i * 228,
        y = 301 - i * 67
      return [
        rect(x, y, 206, 484 - y, hues[i]),
        centerText(x + 103, y + 18, 184, s, 26, { weight: 615 }),
        centerText(
          x + 103,
          y + 77,
          182,
          [
            'Read the\nchapter',
            'Explain it\nwithout notes',
            'Take a\nshort quiz',
            'Try the hard\nquestions again',
          ][i],
          21,
        ),
        caption(x + 27, y - 56, 152, ['Day 1', 'Day 2', 'Day 5', 'Day 12'][i], hues[i], 20),
      ]
    }),
    arrow(27, 205, 367, 104, -32),
    art(392, 76, 47, 'sparkles'),
  ]
}
export function essay() {
  const intro = box(283, 0, 348, 83, 'Main argument', purple, 28, { stamp: 'idea' }),
    conclusion = box(316, 417, 287, 78, 'Conclusion', mint, 26, { stamp: 'flag' })
  const parts = ['Context', 'Evidence', 'Counterpoint'].map((s, i) =>
    box(
      12 + i * 312,
      179,
      265,
      127,
      s + '\n' + ['Set the scene', 'Give an example', 'Test the claim'][i],
      [yellow, blue, pink][i],
      23,
    ),
  )
  return [
    intro,
    conclusion,
    ...parts.flatMap((p, i) => [link(intro, p, (1 - i) * 30), link(p, conclusion, (1 - i) * 30), p]),
  ]
}
export function reading() {
  const o = [
    ...title('Reading journal', 'coffee', yellow),
    ...panel(315, 100, 561, 363, 'In my own words', purple),
    rect(22, 111, 246, 322, peach, { angle: -3, round: false }),
    rect(40, 98, 246, 322, blue, { angle: 2, round: false }),
    line(69, 97, 57, 416),
    art(127, 139, 85, 'planet'),
    centerText(176, 253, 183, 'Book title', 27, { weight: 580 }),
    centerText(173, 318, 165, 'Author', 22),
    text(344, 175, 489, 'A line worth keeping…', 23),
    rule(344, 224, 835, 224),
    text(344, 251, 489, 'The idea I want to remember…', 23),
    rule(344, 301, 835, 301),
    text(344, 332, 489, 'What I will read next…', 23),
    rule(344, 384, 835, 384),
  ]
  return [...o, ...[0, 1, 2, 3, 4].map((i) => art(38 + i * 46, 461, 35, 'star', 36, i % 2 ? 6 : -5))]
}
export function experiment() {
  return [
    ...title('Observation log', 'pencil', yellow),
    caption(596, 8, 309, 'Light & shadow', mint, 20),
    ...panel(0, 91, 356, 171, 'Question', blue),
    text(20, 166, 319, 'When is the shadow\nshortest?', 23),
    ...panel(0, 288, 356, 182, 'Prediction', pink),
    text(20, 364, 318, 'I think it will be\nshortest at noon.', 23),
    ...table(
      386,
      91,
      [177, 339],
      [
        ['Time', 'Shadow length'],
        ['9:00', '42 cm'],
        ['12:00', '15 cm'],
        ['15:00', '39 cm'],
      ],
      62,
      20,
      yellow,
    ),
    list(393, 373, 473, 'Compare the measurements\nExplain the pattern', 21, [0]),
  ]
}
export function meeting() {
  return [
    ...title('Team meeting', 'people', blue),
    ...panel(0, 102, 442, 208, 'Agenda', mint),
    list(20, 177, 397, 'Progress since last week\nFeedback from customers\nNext release', 22),
    ...panel(468, 102, 442, 208, 'Decisions', yellow),
    text(493, 181, 390, 'Run a small pilot before\nthe public release.', 23),
    caption(0, 352, 224, 'Action items', pink, 23),
    ...['Prepare demo', 'Invite 5 testers', 'Review results'].flatMap((s, i) => [
      list(i * 310, 417, 290, s, 22, i ? [] : [0]),
      small(i * 310 + 27, 465, 245, ['Mina   /   Mon', 'Rafi   /   Wed', 'Joy   /   Fri'][i], 18, {
        color: gray,
      }),
    ]),
  ]
}
export function swot() {
  const o: Item[] = []
  ;['Strengths', 'Weaknesses', 'Opportunities', 'Threats'].forEach((s, k) => {
    const x = (k % 2) * 455,
      y = Math.floor(k / 2) * 244
    o.push(
      rect(x, y, 436, 224, [mint, pink, blue, yellow][k]),
      art(x + 23, y + 23, 45, (['bolt', 'flag', 'idea', 'target'] as Stamp[])[k]),
      text(x + 85, y + 24, 331, s, 29, { weight: 600 }),
      list(
        x + 29,
        y + 98,
        370,
        [
          'Local expertise\nReturning customers',
          'Limited hours\nSmall inventory',
          'Online ordering\nNew partnerships',
          'Higher material costs\nSeasonal demand',
        ][k],
        23,
      ),
    )
  })
  return o
}
export function business() {
  const grid = [
    ['Partners', 'Local farms\nPackaging studio'],
    ['What we do', 'Roast beans\nHost tastings'],
    ['Our promise', 'Fresh coffee\nwith a known\norigin'],
    ['Relationships', 'Monthly boxes\nTasting notes'],
    ['Customers', 'Home brewers\nSmall offices'],
    ['Resources', 'Roaster\nDelivery bikes'],
    ['Channels', 'Online store\nWeekend stall'],
    ['Main costs', 'Beans  ·  Transport  ·  Equipment'],
    ['Revenue', 'Subscriptions  ·  Individual bags'],
  ]
  const dims = [
    [0, 0, 181, 351],
    [194, 0, 203, 169],
    [410, 0, 190, 351],
    [613, 0, 203, 169],
    [829, 0, 190, 351],
    [194, 182, 203, 169],
    [613, 182, 203, 169],
    [0, 365, 503, 142],
    [517, 365, 502, 142],
  ]
  return grid.flatMap(([name, notes], k) => {
    const [x, y, w, h] = dims[k]
    return [
      rect(x, y, w, h, white),
      box(x, y, w, 50, name, hues[k % 6], 21),
      text(x + 14, y + 72, w - 24, notes, 18.7, { leading: 1.48 }),
      ...([0, 2, 4].includes(k)
        ? [
            art(
              x + w / 2 - 36,
              231,
              71,
              ({ 0: 'people', 2: 'coffee', 4: 'heart' } as Record<number, Stamp>)[k],
            ),
          ]
        : []),
    ]
  })
}
export function fishbone() {
  const o = [
    ...title('Root cause map', 'target', pink),
    arrow(5, 295, 687, 295),
    box(700, 244, 211, 103, 'Late delivery', pink, 24),
  ]
  ;['People', 'Process', 'Tools', 'Timing', 'Supplies', 'Transport'].forEach((s, i) => {
    const x = (i % 3) * 216,
      y = i < 3 ? 99 : 428
    o.push(box(x, y, 178, 58, s, hues[i], 23), arrow(x + 104, i < 3 ? 165 : 420, x + 174, i < 3 ? 288 : 302))
  })
  return o
}
export function funnel() {
  const o = title('Customer funnel', 'target', blue)
  ;['Discover', 'Visit', 'Try', 'Subscribe', 'Recommend'].forEach((s, i) => {
    const width = 573 - i * 83,
      y = 95 + i * 84
    o.push(
      box(302 - width / 2, y, width, 66, s, hues[i], 24),
      rule(316 + width / 2, y + 34, 645, y + 34, { lineStyle: 'dashed' }),
      text(
        669,
        y + 16,
        260,
        ['See a post', 'Read our site', 'Start a trial', 'Pick a plan', 'Refer a friend'][i],
        22,
      ),
    )
  })
  return o
}
