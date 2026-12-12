import { type Item, type Page, newPage } from '../model'
import { templates } from '../templates'
import * as p from './planners'
import * as d from './diagrams'
import * as bn from './bangla'
import { scheduleLine } from './builder'
import {
  arrow,
  art,
  bars,
  blue,
  box,
  caption,
  centerText,
  dot,
  drum,
  flat,
  gray,
  hues,
  line,
  link,
  list,
  mint,
  panel,
  pink,
  placeholder,
  purple,
  rect,
  rule,
  small,
  snow,
  sparkline,
  sticky,
  table,
  text,
  violet,
  white,
  yellow,
} from './kit'

export type EntryKind = 'page' | 'block'
export type Entry = {
  key: string
  kind: EntryKind
  title: string
  category: string
  keywords: string
  about: string
  custom?: boolean
  getPage: () => Page
}
export const PAGE_CATS = ['বাংলা', 'Planning', 'Ideas', 'Diagrams', 'Study', 'Design', 'Team']
export const BLOCK_CATS = ['Notes', 'Flow', 'Systems', 'UI', 'Charts', 'Planning']
const terms: Record<string, string> = {
  Planning: 'schedule plan calendar task পরিকল্পনা সময়সূচি',
  Study:
    'learning education school class lesson exam student পড়া পড়াশোনা শেখা ক্লাস পরীক্ষা pora porashona',
  বাংলা: 'bangla bengali বাংলা',
  Ideas: 'creative brainstorming idea আইডিয়া ভাবনা',
  Flow: 'diagram arrows connector process ফ্লো ডায়াগ্রাম',
  Diagrams: 'flow charts diagram ফ্লো ডায়াগ্রাম',
  Design: 'ui ux designer wireframe layout design ডিজাইন',
  UI: 'ux wireframe mobile interface component widgets ডিজাইন',
  Charts: 'graph analytics visual data chart statistics চার্ট গ্রাফ',
  Systems: 'architecture system design software code network web dev database server সফটওয়্যার',
  Notes: 'note page sticky নোট লেখা',
  Team: 'team business work workshop meeting মিটিং ব্যবসা',
}
// The catalog is metadata on first load. Only a visible card or a requested
// page constructs any drawing objects. A notebook never stores the catalog.
function entry(
  kind: EntryKind,
  key: string,
  category: string,
  name: string,
  keywords: string,
  about: string,
  draw: () => Item[] | Page,
): Entry {
  let snapshot: Page | undefined
  return {
    key,
    kind,
    title: name,
    category,
    keywords: `${terms[category]} ${keywords}`,
    about,
    getPage() {
      if (!snapshot) {
        const data = draw()
        snapshot = Array.isArray(data) ? newPage(name, data) : data
      }
      return snapshot
    },
  }
}
const page = (
  key: string,
  category: string,
  name: string,
  keywords: string,
  about: string,
  draw: () => Item[] | Page,
) => entry('page', key, category, name, keywords, about, draw)
export const pages: Entry[] = [
  page(
    'board',
    'Planning',
    'Kanban board',
    'agile project status sprint card কাজ কানবান বোর্ড',
    'Move tasks from To do to Doing to Done. Double-click a card to rename it.',
    p.kanban,
  ),
  page(
    'launch',
    'Ideas',
    'Launch plan',
    'product mind map rocket goals',
    'Start with an idea, then branch out to audience, features, goals and next steps.',
    () => templates[0],
  ),
  page(
    'phones',
    'Design',
    'Mobile wireframes',
    'app prototype screens onboarding phone sign up login মোবাইল অ্যাপ',
    'Sketch the first three screens of an app and the steps that connect them.',
    d.mobile,
  ),
  page(
    'map',
    'Ideas',
    'Mind map',
    'mindmap brainstorm মাইন্ড ম্যাপ ধারণা চিন্তা মানচিত্র',
    'Break a big question into why, what, how and when.',
    () => templates[3],
  ),
  page(
    'cornell',
    'Study',
    'Cornell notes',
    'note lecture revision summary নোট লেকচার',
    'Write notes on the right, cues on the left and a short recap below.',
    p.cornell,
  ),
  page(
    'arch',
    'Diagrams',
    'App architecture',
    'cloud system design software API server cache web dev',
    'Connect a browser, an API, a cache and a data store. Move the shapes to adapt the diagram.',
    d.architecture,
  ),
  page(
    'routine-bn',
    'বাংলা',
    'সাপ্তাহিক ক্লাস রুটিন',
    'school study timetable weekly class routine rutin student পড়া পড়াশোনা porar saptahik',
    'দিন ও সময় ধরে ক্লাস সাজান। নিজের বিষয় লিখতে ঘরে ডাবল-ক্লিক করুন।',
    bn.routine,
  ),
  page(
    'weekly',
    'Planning',
    'Weekly planner',
    'week timetable work daily checklist সাপ্তাহিক চেকলিস্ট',
    'Plan a five-day work week. Check off tasks as you finish them.',
    () => templates[4],
  ),
  page(
    'swot',
    'Team',
    'SWOT analysis',
    'business strategy strengths',
    'Name internal strengths and weaknesses, then map external opportunities and threats.',
    p.swot,
  ),
  page(
    'flow',
    'Diagrams',
    'User flow',
    'logic flowchart decision tree login website ফ্লোচার্ট',
    'Connect a starting point, a decision and two possible paths.',
    () => templates[1],
  ),
  page(
    'brainstorm',
    'Ideas',
    'Brainstorm',
    'brain storm sticky notes feature',
    'Put one thought on each sticky note. Drag related ideas together.',
    () => templates[2],
  ),
  page(
    'exam-bn',
    'বাংলা',
    'পরীক্ষার রুটিন',
    'exam revision schedule study syllabus student routine rutin পড়াশোনা porikkhar porikkha porikhar porikha',
    'বিষয়, তারিখ, প্রস্তুতির লক্ষ্য ও পরীক্ষার সময় একসঙ্গে রাখুন।',
    bn.exam,
  ),
  page(
    'tree',
    'Diagrams',
    'Org chart',
    'orgchart hierarchy organization team tree পরিবার গাছ',
    'Show reporting lines and split a team into smaller groups.',
    d.tree,
  ),
  page(
    'today',
    'Planning',
    'Daily focus',
    'daily time blocking personal checklist day planner আজ দৈনিক চেকলিস্ট',
    'Block out your day and keep your three most important tasks visible.',
    p.daily,
  ),
  page(
    'story',
    'Ideas',
    'Storyboard',
    'video scenes creative comic design',
    'Sketch six key scenes. Give each one a caption to test your story.',
    p.storyboard,
  ),
  page(
    'schema',
    'Diagrams',
    'Database schema',
    'ERD SQL ER entity software architecture tables database ডেটাবেস',
    'Map readers, orders and books to show one-to-many relationships.',
    d.schema,
  ),
  page(
    'matrix',
    'Planning',
    'Priority matrix',
    'importance urgent eisenhower time management',
    'Separate urgent work from important work to decide what to do next.',
    p.matrix,
  ),
  page(
    'web',
    'Design',
    'Landing page',
    'website browser frontend desktop wireframe ওয়েবসাইট',
    'Arrange a navigation bar, headline, visual, call to action and services.',
    d.web,
  ),
  page(
    'class-bn',
    'বাংলা',
    'আজকের পাঠ',
    'study student class notes school lesson নোট পড়া ক্লাস শিক্ষা ajker path pora',
    'মূল বিষয়, নতুন শব্দ ও একটি প্রশ্ন দিয়ে ক্লাসের নোট তৈরি করুন।',
    bn.banglaNotes,
  ),
  page(
    'recall',
    'Study',
    'Revision ladder',
    'spaced repetition study plan recall preparation routine রিভিশন',
    'Revisit a topic over four sessions, from reading to independent practice.',
    p.recall,
  ),
  page(
    'meeting',
    'Team',
    'Meeting notes',
    'agenda decisions action items নোট সভা',
    'Collect the agenda, decisions and follow-ups with owners and deadlines.',
    p.meeting,
  ),
  page(
    'milestones',
    'Diagrams',
    'Project timeline',
    'date events milestone history roadmap টাইমলাইন সময়রেখা',
    'See a project as a series of five milestones in time.',
    d.milestones,
  ),
  page(
    'flashcards',
    'Study',
    'Flashcards',
    'memory recall question answer cards vocabulary',
    'Pair terms with short definitions. Cover a definition and test yourself.',
    p.flashcards,
  ),
  page(
    'gantt',
    'Planning',
    'Project roadmap',
    'gantt chart weekly project timeline',
    'Map parallel work across six weeks. Resize a bar to change its duration.',
    p.roadmap,
  ),
  page(
    'persona',
    'Design',
    'User persona',
    'persona profile interview research ux',
    'Describe a specific person, their goals and the frustrations they face.',
    d.persona,
  ),
  page(
    'budget-bn',
    'বাংলা',
    'মাসিক বাজেট',
    'money finance monthly budget planning হিসাব টাকা আয় খরচ masik bajet hisab taka khoroch',
    'খাত অনুযায়ী মাসিক আয়, ব্যয় ও সঞ্চয় সাজান। পরিমাণ অনুযায়ী বারের দৈর্ঘ্য বদলান।',
    bn.budget,
  ),
  page(
    'why',
    'Ideas',
    'Five whys',
    '5 why root causes solve',
    'Follow a problem back to a cause you can change, then write down one action.',
    p.why,
  ),
  page(
    'lean',
    'Team',
    'Business model',
    'canvas startup revenue business lean value strategy',
    'Connect a customer promise to the partners, activities, costs and revenue behind it.',
    p.business,
  ),
  page(
    'empathy',
    'Design',
    'Empathy map',
    'customer behavior user interview',
    'Organize what someone says, thinks, does and feels.',
    d.empathy,
  ),
  page(
    'habit',
    'Planning',
    'Habit tracker',
    'personal goals streak weekly habits progress অভ্যাস',
    'Set five small habits for a week. Tap individual boxes to mark progress.',
    p.habit,
  ),
  page(
    'essay',
    'Study',
    'Essay outline',
    'research paragraph writing argument রচনা প্রবন্ধ',
    'Turn a main argument into context, evidence, counterpoint and conclusion.',
    p.essay,
  ),
  page(
    'fish',
    'Team',
    'Fishbone diagram',
    'cause effect ishikawa root analysis',
    'Sort possible causes of a problem along six branches.',
    p.fishbone,
  ),
  page(
    'trip-bn',
    'বাংলা',
    'ঘোরার পরিকল্পনা',
    'trip travel day plan tour ভ্রমণ বেড়ানো ghora vromon porikolpona',
    'পথ, সময় আর সঙ্গে নেওয়ার তালিকা দিয়ে এক দিনের ভ্রমণ সাজান।',
    bn.journeyPlan,
  ),
  page(
    'cycle',
    'Diagrams',
    'Iteration cycle',
    'loop lifecycle circular product dev',
    'Walk through discovery, building, testing and reflection as a repeating loop.',
    d.cycle,
  ),
  page(
    'reading',
    'Study',
    'Reading journal',
    'book notes reading review বই',
    'Keep a book, a quotation and the idea you want to remember together.',
    p.reading,
  ),
  page(
    'dashboard',
    'Design',
    'Dashboard layout',
    'data chart web analytics KPI admin',
    'Sketch a sidebar, key numbers and two charts for an analytics dashboard.',
    d.dashboard,
  ),
  page(
    'retro',
    'Team',
    'Retrospective',
    'agile scrum retro sprint start stop continue',
    'Review your last project and decide what to start, stop and continue.',
    () => templates[5],
  ),
  page(
    'lotus',
    'Ideas',
    'Idea bloom',
    'lotus prompts creativity spider brainstorm divergent',
    'Look at the same challenge from eight creative angles.',
    p.lotus,
  ),
  page(
    'words-bn',
    'বাংলা',
    'শব্দের মানচিত্র',
    'mind map vocabulary word study words বাংলা ব্যাকরণ shobdo shobder manchitro',
    'একটি শব্দের অর্থ, সমার্থক শব্দ, ব্যবহার ও শব্দজোড়া মনে রাখুন।',
    bn.wordMap,
  ),
  page(
    'lab',
    'Study',
    'Observation log',
    'science experiment school lab light shadow research',
    'Write a prediction and compare it with observations in a simple table.',
    p.experiment,
  ),
  page(
    'journey',
    'Design',
    'Customer journey',
    'journey map user experience UX feelings',
    'Plot the experience and emotions of a reader across five touchpoints.',
    d.journey,
  ),
  page(
    'funnel',
    'Team',
    'Sales funnel',
    'lead conversions business marketing customer',
    'Track the steps from discovering an offer to recommending it.',
    p.funnel,
  ),
]
const block = (key: string, category: string, name: string, keywords: string, draw: () => Item[]) =>
  entry(
    'block',
    'b-' + key,
    category,
    name,
    keywords,
    'Place a reusable group of editable objects on your canvas. Double-click a label to edit it, or ungroup to move the parts separately.',
    draw,
  )
export const blocks: Entry[] = [
  block('todos', 'Notes', 'Checklist', 'tasks to-do todo check list কাজ তালিকা চেকলিস্ট কাজের তালিকা', () => [
    ...panel(0, 0, 286, 192, 'To do', yellow),
    list(20, 67, 253, 'Write a draft\nAsk for input\nShare results', 21, [0]),
  ]),
  block('fork', 'Flow', 'Decision branch', 'flowchart diamond yes no question হ্যাঁ না সিদ্ধান্ত', () => {
    const q = box(0, 38, 153, 135, 'Ready?', yellow, 21, { type: 'diamond' }),
      yes = box(249, 0, 110, 70, 'Yes', mint),
      no = box(249, 132, 110, 70, 'No', pink)
    return [q, yes, no, link(q, yes, -20), link(q, no, 20)]
  }),
  block('storage', 'Systems', 'Database', 'storage db cylinder data ডেটাবেস', () => drum(0, 0, 138, 148)),
  block('bar', 'Charts', 'Bar chart', 'column histogram data বার চার্ট', () =>
    bars(0, 0, 283, 168, [0.46, 0.81, 0.37, 0.64, 0.97]),
  ),
  block('phone', 'UI', 'Phone frame', 'iPhone wireframe smartphone device ফোন মোবাইল', () =>
    d.phone(0, 0, 150, 275),
  ),
  block('card', 'Planning', 'Task card', 'kanban ticket todo কাজ', () => [
    rect(0, 0, 294, 167),
    caption(17, 15, 104, 'Design', purple, 17),
    text(17, 65, 259, 'Review screens', 24),
    art(15, 114, 37, 'people'),
    small(165, 122, 123, 'Due Friday', 17),
  ]),
  block('idea', 'Notes', 'Idea banner', 'bulb highlight tip', () => [
    box(0, 0, 305, 91, 'A bright idea', yellow, 25, { stamp: 'idea', angle: -1.4 }),
    art(292, -20, 34, 'rays', 33, 108),
  ]),
  block('loop', 'Flow', 'Feedback loop', 'cycle repeat', () => {
    const a = box(0, 60, 141, 78, 'Make', blue),
      b = box(243, 60, 135, 78, 'Test', mint)
    return [a, b, arrow(66, 51, 310, 51, -60), arrow(307, 149, 68, 149, -57)]
  }),
  block('cloud', 'Systems', 'Cloud service', 'internet network', () => [
    box(0, 0, 232, 152, 'Cloud', blue, 26, { type: 'cloud' }),
  ]),
  block('line', 'Charts', 'Line chart', 'trend graph curve', () =>
    sparkline(0, 0, 260, 142, [0.27, 0.47, 0.19, 0.72, 0.54, 0.87]),
  ),
  block('form', 'UI', 'Sign-in form', 'authentication login form sign in', () => [
    rect(0, 0, 250, 230),
    centerText(125, 12, 222, 'Welcome', 24),
    ...['Email', 'Password', 'Sign in'].map((s, i) =>
      box(20, 59 + i * 54, 210, 42, s, i === 2 ? purple : snow, 17, {
        font: 'sans',
        lineStyle: 'solid',
        sw: i === 2 ? 2 : 1.3,
      }),
    ),
  ]),
  block('progress', 'Planning', 'Goal progress', 'track tracker meter status', () => [
    text(0, 0, 305, 'Goal: 3 of 5', 23),
    ...hues.slice(0, 5).map((c, k) => rect(60 * k, 52, 50, 37, k < 3 ? c : white)),
    art(257, -4, 42, 'target'),
  ]),
  block('definition', 'Notes', 'Definition card', 'meaning vocabulary explanation word', () => [
    ...panel(0, 0, 292, 163, 'Key term', mint),
    text(22, 74, 245, 'Explain it in your\nown words.', 21),
  ]),
  block('tree', 'Flow', 'Team branch', 'network organization tree chart', () => {
    const a = box(110, 0, 150, 58, 'Lead', pink),
      b = box(0, 144, 143, 62, 'Team A', blue),
      c = box(221, 144, 143, 62, 'Team B', mint)
    return [a, b, c, link(a, b, 16), link(a, c, -16)]
  }),
  block('rack', 'Systems', 'Server rack', 'backend hardware machine', () =>
    [0, 1, 2].flatMap((i) => [
      rect(0, i * 52, 209, 47, hues[i]),
      dot(21, i * 52 + 24, 8, white),
      ...Array.from({ length: 4 }, (_, j) => line(143 + j * 14, i * 52 + 15, 143 + j * 14, i * 52 + 33)),
    ]),
  ),
  block('quad', 'Charts', 'Four quadrants', 'axis grid priority', () => [
    ...hues
      .slice(0, 4)
      .map((c, i) => rect((i % 2) * 129, Math.floor(i / 2) * 99, 120, 90, c, { sw: 0, lineStyle: 'solid' })),
    arrow(-19, 94, 277, 94),
    arrow(125, 207, 125, -19),
  ]),
  block('search', 'UI', 'Search field', 'query input searchbar', () => [
    rect(0, 0, 275, 61, snow),
    dot(30, 28, 12, white),
    line(39, 37, 48, 46),
    small(66, 17, 192, 'Search…', 21, { color: gray }),
  ]),
  block('schedule', 'Planning', 'Daily slots', 'today times schedule', scheduleLine),
  block('quote', 'Notes', 'Quote', 'citation quotation callout', () => [
    flat(0, 0, 285, 155, '#f4efff'),
    line(6, 4, 6, 152, { color: violet, sw: 5 }),
    text(24, 15, 254, '“Keep it simple.”', 27, { font: 'script', size: 35, weight: 680 }),
    small(29, 104, 214, '— Author', 18),
  ]),
  block('linear', 'Flow', 'Three steps', 'steps arrow pipeline workflow', () => {
    const steps = ['Plan', 'Do', 'Check'].map((v, i) => box(171 * i, 0, 118, 71, v, hues[i], 23))
    return [...steps, link(steps[0], steps[1]), link(steps[1], steps[2])]
  }),
  block('api', 'Systems', 'API exchange', 'client backend HTTP request reply software', () => [
    box(0, 0, 114, 152, 'Client', blue),
    box(281, 0, 114, 152, 'API', purple),
    arrow(125, 52, 269, 52),
    arrow(269, 126, 125, 126),
    centerText(197, 14, 140, 'Request', 19),
    centerText(197, 85, 140, 'Reply', 19),
  ]),
  block('venn', 'Charts', 'Venn diagram', 'comparison intersection sets venn logic', () => [
    dot(85, 85, 85, purple, { opacity: 0.76 }),
    dot(196, 85, 85, mint, { opacity: 0.73 }),
    centerText(60, 66, 61, 'A', 25),
    centerText(223, 66, 61, 'B', 25),
  ]),
  block('profile', 'UI', 'Profile card', 'user person avatar', () => [
    rect(0, 0, 302, 111),
    dot(54, 55, 37, yellow),
    art(30, 32, 48, 'people'),
    small(111, 27, 171, 'Aria Noor', 22, { weight: 680 }),
    small(111, 60, 184, 'Illustrator', 16, { color: gray }),
  ]),
  block('goals', 'Planning', 'Goal & measure', 'target OKR key result', () => [
    box(0, 0, 298, 65, 'Weekly goal', mint, 24, { stamp: 'target' }),
    arrow(148, 78, 148, 120),
    box(29, 136, 244, 59, 'Read 25 pages', yellow, 21),
  ]),
  block('pair', 'Notes', 'Question & answer', 'faq recall q and a flashcard', () => [
    box(0, 0, 222, 88, 'Question?', pink, 24, { angle: -3 }),
    box(173, 115, 222, 88, 'Answer', blue, 24, { angle: 3 }),
    arrow(61, 111, 153, 161, 15),
  ]),
  block('ends', 'Flow', 'Start & finish', 'flowchart terminator start end', () => [
    box(0, 0, 134, 74, 'Start', mint, 22, { type: 'ellipse' }),
    arrow(146, 37, 221, 37),
    box(236, 0, 134, 74, 'End', pink, 22, { type: 'ellipse' }),
  ]),
  block('queue', 'Systems', 'Message queue', 'bus pipeline event service', () => [
    arrow(0, 36, 61, 36),
    ...hues.slice(0, 4).map((c, i) => rect(71 + i * 48, 0, 40, 72, c)),
    arrow(271, 36, 331, 36),
    centerText(164, 89, 251, 'Message queue', 23),
  ]),
  block('stack', 'Charts', 'Split bar', 'percentage stacked progress share horizontal', () => [
    ...['50%', '30%', '20%'].map((s, k) =>
      box([0, 175, 280][k], 0, [175, 105, 70][k], 66, s, hues[k], 20, { round: false }),
    ),
    ...['A', 'B', 'C'].flatMap((s, k) => [
      dot(70 + k * 85, 111, 9, hues[k]),
      text(89 + k * 85, 96, 54, s, 22),
    ]),
  ]),
  block('pic', 'UI', 'Image frame', 'photo placeholder', () => placeholder(0, 0, 252, 149, mint)),
  block('date', 'Planning', 'Calendar date', 'day appointment event', () => [
    ...panel(0, 0, 161, 174, 'Friday', pink),
    centerText(80, 70, 146, '18', 59, { weight: 620 }),
    line(30, -12, 30, 13, { sw: 5 }),
    line(129, -12, 129, 13, { sw: 5 }),
  ]),
  block('pin', 'Notes', 'Taped reminder', 'sticky note tape memo স্টিকি নোট', () => [
    sticky(0, 0, 157, 'Remember\nthis!', yellow, -5, {
      decor: 'tapedSmile',
      font: 'script',
      size: 30,
      weight: 670,
    }),
  ]),
  block('hub', 'Flow', 'Mind map branch', 'spider mindmap nodes মাইন্ড ম্যাপ', () => {
    const a = box(0, 72, 151, 75, 'Topic', purple, 23),
      c = ['Idea 1', 'Idea 2', 'Idea 3'].map((t, k) => box(227, k * 80, 120, 55, t, hues[k + 1], 20))
    return [a, ...c.flatMap((b, i) => [link(a, b, (i - 1) * 14), b])]
  }),
  block('record', 'Systems', 'Entity table', 'database UML schema ERD SQL', () =>
    d.entity(0, 0, 'Books', ['id  PK', 'title', 'author'], mint, 174),
  ),
  block('steps', 'Charts', 'Step chart', 'staircase trend growth stages', () => [
    ...hues.slice(0, 4).map((c, i) => rect(i * 70, 120 - i * 40, 70, 50 + i * 40, c, { round: false })),
    arrow(-12, 85, 207, -39, -9),
  ]),
  block('player', 'UI', 'Video player', 'media preview video player', () => [
    rect(0, 0, 245, 158, blue),
    dot(122, 66, 34, white),
    rect(111, 50, 30, 32, purple, { type: 'triangle', angle: 90 }),
    rule(20, 134, 226, 134, { sw: 7, color: white }),
    line(20, 134, 99, 134, { sw: 7, color: violet }),
    dot(100, 134, 9, white),
  ]),
  block('list', 'Planning', 'Priority labels', 'tags chips urgent backlog', () =>
    ['Now', 'Next', 'Later'].map((t, i) =>
      box(i * 129, 0, 116, 56, t, [pink, yellow, mint][i], 22, { angle: i * 2 - 2 }),
    ),
  ),
  block('head', 'Notes', 'Section heading', 'title banner section', () => [
    art(0, 0, 47, 'sparkles'),
    text(57, 4, 229, 'New section', 27, { weight: 570 }),
    art(54, 46, 198, 'underline', 16, -2, violet),
  ]),
  block('split', 'Flow', 'Parallel paths', 'fork join split merge parallel', () => {
    const a = dot(36, 105, 36, purple),
      b = dot(331, 105, 36, yellow),
      x = box(125, 0, 115, 60, 'A', mint),
      y = box(125, 151, 115, 60, 'B', blue)
    return [a, b, x, y, link(a, x), link(a, y), link(x, b), link(y, b)]
  }),
  block('window', 'Systems', 'Browser window', 'desktop website tab screen', () => d.browser(0, 0, 262, 175)),
  block('dots', 'Charts', 'Scatter plot', 'correlation XY data points graph', () => [
    line(0, 0, 0, 150),
    line(0, 150, 251, 150),
    rule(9, 135, 240, 15, { lineStyle: 'dashed' }),
    ...[0.1, 0.33, 0.24, 0.57, 0.38, 0.56, 0.79, 0.68, 0.89, 0.82].map((y, k) =>
      dot(16 + k * 23, 148 - 147 * y, 7.6, hues[k % 6], { sw: 1.6 }),
    ),
  ]),
  block('nav', 'UI', 'Menu bar', 'navbar menu tabs navigation', () => [
    rect(0, 0, 421, 71),
    art(18, 14, 40, 'flower'),
    small(79, 22, 188, 'Home     Work', 20),
    caption(261, 15, 142, 'Contact', mint, 19),
  ]),
  block('votes', 'Planning', 'Voting dots', 'team votes stickers dot voting ভোট', () =>
    hues.flatMap((c, i) => [0, 1, 2].map((k) => dot(21 + i * 44, 20 + 44 * k, 15, c))),
  ),
  block('procon', 'Notes', 'Pros & cons', 'two column compare upsides downsides', () => [
    ...panel(0, 0, 165, 154, 'Pros', mint),
    ...panel(182, 0, 165, 154, 'Cons', pink),
    list(12, 69, 134, 'Fast\nSimple', 18),
    list(196, 69, 129, 'Cost\nEffort', 18),
  ]),
  block('journey', 'Flow', 'Milestones', 'steps timeline milestone টাইমলাইন ধাপ সময়রেখা', () => [
    line(18, 50, 343, 50),
    ...[1, 2, 3].flatMap((n, i) => [
      dot(21 + 159 * i, 50, 25, hues[i], { text: String(n), size: 22 }),
      centerText(22 + 159 * i, 87, 132, 'Stage ' + n, 20),
    ]),
  ]),
  block('cpu', 'Systems', 'Microchip', 'processor compute hardware cpu', () => [
    box(36, 36, 128, 128, 'CPU', mint, 28),
    ...[0, 1, 2, 3].flatMap((i) => [
      line(56 + i * 29, 9, 56 + i * 29, 36),
      line(56 + i * 29, 164, 56 + i * 29, 191),
      line(9, 56 + i * 29, 36, 56 + i * 29),
      line(164, 56 + i * 29, 191, 56 + i * 29),
    ]),
  ]),
  block('metric', 'Charts', 'Metric card', 'KPI report numbers dashboard', () => [
    rect(0, 0, 276, 144),
    small(16, 17, 239, 'Total views', 20),
    small(16, 64, 130, '8,204', 33, { weight: 720 }),
    ...sparkline(150, 45, 94, 60, [0.25, 0.53, 0.38, 0.94]),
  ]),
  block('button', 'UI', 'Actions', 'CTA buttons primary secondary submit', () => [
    box(0, 0, 134, 63, 'Cancel', white, 20, { lineStyle: 'solid', font: 'sans' }),
    box(158, 0, 145, 63, 'Confirm', purple, 20, { lineStyle: 'solid', font: 'sans' }),
  ]),
  block('checkin', 'Planning', 'Mini tracker', 'weekly goals check-in tracking ট্র্যাকার', () =>
    table(
      0,
      0,
      [116, 56, 56, 56],
      [
        ['Goal', 'M', 'T', 'W'],
        ['Study', '+', '+', '–'],
        ['Walk', '+', '–', '+'],
      ],
      49,
      17,
      blue,
    ),
  ),
]
export const catalog = pages.concat(blocks)
