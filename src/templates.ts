import { type Item, type Book, type Pt, type Stamp, type Page, INK, newItem, newPage, newNote } from './model'
import { bindPoint, lineRect } from './geometry'

const purple = '#d5c2ff',
  pink = '#ffc8d8',
  peach = '#ffd3b4',
  yellow = '#ffeb99',
  mint = '#b9f0d5',
  blue = '#bcddff'
function box(
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  fill: string,
  more: Partial<Item> = {},
) {
  return newItem('rect', x, y, w, h, { text, fill, seed: 123, size: 26, weight: 540, sw: 2.45, ...more })
}
function label(
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  size = 22,
  more: Partial<Item> = {},
) {
  return newItem('text', x, y, w, h, { text, size, align: 'left', weight: 415, ...more })
}
function sticker(x: number, y: number, w: number, h: number, stamp: Stamp, angle = 0, color = INK) {
  return newItem('sticker', x, y, w, h, { stamp, angle, color })
}
function sticky(
  x: number,
  y: number,
  text: string,
  fill = yellow,
  angle = 0,
  w = 150,
  more: Partial<Item> = {},
) {
  return newItem('sticky', x, y, w, w, { text, angle, fill, size: 22, weight: 465, sw: 0, ...more })
}
function connector(a: Pt, b: Pt, bend: number, from?: Item, to?: Item, more: Partial<Item> = {}) {
  const r = lineRect(a, b)
  return newItem('arrow', r.x, r.y, r.w, r.h, {
    ...r,
    bend,
    seed: 152,
    sw: 2.6,
    from: from ? bindPoint(a, from) : undefined,
    to: to ? bindPoint(b, to) : undefined,
    ...more,
  })
}
function launch(): Page {
  const title = box(-173, -53, 346, 96, 'Product Launch', purple, {
    size: 38,
    weight: 563,
    sw: 3.05,
    seed: 2,
    angle: -1.6,
    decor: 'underline',
  })
  const goals = box(-434, -218, 170, 62, 'Goals', yellow, {
    stamp: 'target',
    angle: -2.5,
    seed: 357,
    size: 28,
  })
  const audience = box(246, -218, 203, 62, 'Audience', mint, {
    stamp: 'people',
    angle: 1.6,
    seed: 172,
    size: 26,
  })
  const features = box(-451, 88, 204, 62, 'Features', blue, { stamp: 'bolt', angle: -1.7, seed: 832 })
  const steps = box(239, 91, 220, 62, 'Next steps', pink, { stamp: 'flag', angle: 1.4, seed: 221 })
  const bullets = { list: 'dots', leading: 1.54, weight: 423 } as const
  return newPage(
    'Launch plan',
    [
      connector({ x: -130, y: -64 }, { x: -244, y: -186 }, 28, title, goals, { sw: 2.8, seed: 71 }),
      connector({ x: 125, y: -69 }, { x: 229, y: -187 }, -26, title, audience, { sw: 2.8, seed: 585 }),
      connector({ x: -134, y: 60 }, { x: -227, y: 118 }, -18, title, features, { sw: 2.8, seed: 301 }),
      connector({ x: 131, y: 55 }, { x: 221, y: 120 }, 21, title, steps, { sw: 2.8, seed: 42 }),
      title,
      sticker(-81, -222, 168, 142, 'rocket'),
      goals,
      label(-439, -142, 217, 72, '1,000 new users\nGet feedback', 21.3, { ...bullets, angle: -1.25 }),
      audience,
      label(253, -143, 193, 73, 'Creators\nSmall teams', 21.8, { ...bullets, angle: 1.05 }),
      features,
      label(-442, 163, 221, 73, 'Fast drawing\nEasy sharing', 21.7, { ...bullets, angle: -1.1 }),
      steps,
      label(252, 165, 220, 74, 'Build prototype\nInvite testers', 21.1, {
        ...bullets,
        list: 'checks',
        checked: [0],
        angle: 0.9,
      }),
      sticky(-73, 100, 'Keep it\nsimple!', '#ffeb8d', 5.25, 145, {
        decor: 'tapedSmile',
        font: 'script',
        weight: 670,
        leading: 1.008,
        size: 31,
      }),
      sticker(-476, -251, 37, 37, 'rays', -2, INK),
    ],
    [
      newNote(
        'Launch checklist',
        'Make the first version useful for small teams and independent creators.\n\n• Finish the drawing tools\n• Invite five people to try the prototype\n• Collect feedback before launch',
      ),
    ],
  )
}
// A tall arrangement makes the same starter drawing readable on a phone.
// It is chosen only for a new notebook. Saved artwork is never reflowed.
function tallLaunch(): Page {
  const p = launch()
  const [title, rocket, goals, targets, audience, who, features, what, steps, tasks, postit, rays] =
    p.items.slice(4)
  Object.assign(rocket, { x: -78, y: -232, w: 172, h: 145 })
  Object.assign(goals, { x: -220, y: -375, w: 184 })
  Object.assign(targets, { x: -233, y: -301 })
  Object.assign(audience, { x: 26, y: -375, w: 209 })
  Object.assign(who, { x: 40, y: -301 })
  Object.assign(features, { x: -234, y: 238, w: 211 })
  Object.assign(what, { x: -229, y: 312 })
  Object.assign(steps, { x: 20, y: 238 })
  Object.assign(tasks, { x: 30, y: 312 })
  Object.assign(postit, { y: 81, x: -66, w: 132, h: 132, size: 28 })
  Object.assign(rays, { x: -252, y: -401, w: 32, h: 32 })
  p.items.splice(
    0,
    4,
    connector({ x: -127, y: -62 }, { x: -136, y: -214 }, -32, title, targets, { sw: 3, seed: 51 }),
    connector({ x: 129, y: -69 }, { x: 146, y: -211 }, 30, title, who, { sw: 3, seed: 72 }),
    connector({ x: -121, y: 62 }, { x: -138, y: 219 }, 34, title, features, { sw: 3, seed: 735 }),
    connector({ x: 124, y: 55 }, { x: 134, y: 219 }, -34, title, steps, { sw: 3, seed: 462 }),
  )
  return p
}
function flow(): Page {
  const entry = box(-461, -125, 168, 81, 'Visit site', purple, { size: 25 })
  const decision = box(-174, -188, 233, 210, 'Signed\nin?', yellow, { type: 'diamond', size: 26, seed: 185 })
  const home = box(190, -125, 217, 81, 'Dashboard', mint, { size: 26 })
  const sign = box(-162, 145, 213, 79, 'Sign in', pink, { size: 26 })
  const welcome = box(190, 145, 217, 79, 'Welcome', blue, { size: 26 })
  return newPage('User flow', [
    connector({ x: -283, y: -84 }, { x: -184, y: -84 }, 0, entry, decision),
    connector({ x: 69, y: -84 }, { x: 180, y: -84 }, 0, decision, home),
    connector({ x: -57, y: 32 }, { x: -57, y: 136 }, 0, decision, sign),
    connector({ x: 62, y: 185 }, { x: 180, y: 185 }, 0, sign, welcome),
    connector({ x: 300, y: 135 }, { x: 300, y: -33 }, 0, welcome, home),
    label(80, -130, 79, 40, 'Yes', 22, { align: 'center' }),
    label(-38, 67, 110, 40, 'No', 22),
    entry,
    decision,
    sign,
    home,
    welcome,
  ])
}
function brainstorm(): Page {
  return newPage('Brainstorm', [
    sticky(-344, -221, 'Build a\ncommunity', yellow, -4.2, 197, { size: 26 }),
    sticky(-93, -217, 'Weekly\nchallenges', pink, 2.2, 197, { size: 26 }),
    sticky(152, -224, 'Sticker\nlibrary', mint, -2.5, 197, { size: 27 }),
    sticky(-348, 23, 'Mobile\nwidgets', blue, 2.2, 197, { size: 27 }),
    sticky(-99, 19, 'Team\ntemplates', purple, -4, 197, { size: 27 }),
    sticky(155, 17, 'Share your\nideas!', peach, 4, 197, { size: 27 }),
    sticker(-159, -39, 45, 47, 'star', 12),
    sticker(313, 180, 55, 56, 'heart', 8),
    sticker(110, -238, 42, 42, 'sparkles', -10),
  ])
}
function week(): Page {
  const items = [
    label(-475, -255, 550, 55, 'Week at a glance', 36, { weight: 580 }),
    sticker(-131, -264, 49, 49, 'sun'),
  ]
  const titles = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  for (let k = 0; k < 5; k++) {
    const left = -477 + k * 195
    items.push(
      box(left, -158, 176, 392, '', '#ffffff', { sw: 1.8, color: '#646674', seed: k + 1 }),
      box(left, -169, 176, 63, titles[k], [blue, mint, yellow, pink, purple][k], {
        size: 27,
        sw: 2.2,
        seed: 182 + k,
      }),
      label(
        left + 11,
        -76,
        157,
        140,
        ['Plan goals\nStand-up', 'Research\nSketch', 'Prototype', 'Review\nPolish', 'Share work\nReflect'][k],
        18,
        { list: 'checks', leading: 1.8 },
      ),
    )
  }
  return newPage('Weekly planner', items)
}
function mindMap(): Page {
  const root = box(-130, -69, 260, 141, 'Main idea', purple, { type: 'ellipse', size: 36, seed: 512 })
  const ns = [
    [-370, -168, 'Why?', yellow],
    [-370, 162, 'What?', pink],
    [370, -168, 'How?', mint],
    [370, 162, 'When?', blue],
  ] as const
  const items: Item[] = [root, sticker(-40, -149, 80, 89, 'idea', 9)]
  for (const [cx, cy, name, fill] of ns) {
    const next = box(cx - 103, cy - 43, 206, 86, name, fill, { type: 'ellipse', size: 28 })
    items.push(
      next,
      connector(
        { x: Math.sign(cx) * 120, y: Math.sign(cy) * 45 },
        { x: cx - Math.sign(cx) * 115, y: cy },
        Math.sign(cx) * Math.sign(cy) * 28,
        root,
        next,
      ),
    )
  }
  return newPage('Mind map', items)
}
function retro(): Page {
  const it: Item[] = []
  ;['Start', 'Stop', 'Continue'].forEach((name, n) => {
    const x = -455 + n * 315
    it.push(
      box(x, -230, 280, 62, name, [mint, pink, blue][n], { size: 28, seed: n + 1 }),
      sticky(
        x + 43,
        -108,
        ['Pair sessions', 'Long meetings', 'Team demos'][n],
        [yellow, peach, purple][n],
        n === 1 ? 4 : -3,
        188,
        { size: 27 },
      ),
    )
    if (n !== 2)
      it.push(
        connector({ x: x + 298, y: -221 }, { x: x + 298, y: 204 }, 0, undefined, undefined, {
          lineStyle: 'dashed',
          color: '#9898a8',
          sw: 2,
          type: 'line',
        }),
      )
  })
  return newPage('Retrospective', it)
}
export const templates = [launch, flow, brainstorm, mindMap, week, retro].map((make) => make())
const portrait = tallLaunch()
function welcomePage() {
  return innerWidth < 880 && innerHeight > innerWidth * 1.25 ? portrait : templates[0]
}
// Only the untouched example can switch layout on an orientation change. A
// previous session or even one edit produces a different item reference.
export function responsiveExample(previous: Item[]): Item[] {
  return previous === portrait.items || previous === templates[0].items ? welcomePage().items : previous
}
export function starterBook(): Book {
  const pages = templates.slice(0, 3)
  pages[0] = welcomePage()
  return {
    version: 1,
    name: 'My Notebook',
    active: pages[0].id,
    pages,
    prefs: { snap: false, pinTool: false, showHints: true, wheel: 'zoom', smartArrows: true, grid: 'dots' },
  }
}
