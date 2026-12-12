import React from 'react'
import { INK, type Stamp } from './model'

// Small ink drawings used in the example and in the canvas sticker library. Each
// is vector art so they can be moved, rotated and printed at any scale.
const gold = '#ffce38',
  violet = '#9872ff',
  mint = '#74dcbb',
  blue = '#83c6ff',
  coral = '#ff7865'
function Twinkle({ x, y, s = 1, fill = gold }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={fill}
      strokeWidth="2.4"
      d="M.3-14C1.6-5 4-1.5 11.6.5 3.8 2.4 2.3 5.3.1 14-2.1 4.9-4 2.7-11.4 1.1-4.5-1.7-2-4 .3-14Z"
    />
  )
}
function Rocket() {
  return (
    <g strokeWidth="2.95">
      <g transform="rotate(39 84 66)">
        <path
          d="M73 103C70 109 68 115 70 123L75 121Q75 135 83 144Q92 135 94 121L98 124Q101 114 96 103Z"
          fill="#ff9041"
        />
        <path d="M77 106Q73 119 84 136Q90 128 92 115L90 117L91 106Z" stroke="none" fill="#ffe448" />
        <path d="M65 106Q61 114 61 120M65 126l-1 6m36-20q4 7 2 13M84 151l-.5 3" strokeWidth="2.4" />
        <path fill={violet} d="M66 55Q40 69 48 108C53 101 60 95 68 94Z" />
        <path fill={violet} d="M103 55Q125 67 120 107Q113 98 100 93Z" />
        <path d="M51 93L55 84M53 98L56 94M114 88l3 7" strokeWidth="1.6" />
        <path fill="#6b55ce" d="M67 89L70 104Q83 108 98 104L101 87Z" />
        <path
          d="M84 0C70 12 57 36 59 61Q59 78 66 94Q82 100 102 94C106 84 110 71 109 55 109 36 97 11 84 0Z"
          fill="#fff"
        />
        <path d="M94 20Q114 55 100 93L94 94Q103 57 94 20Z" fill="#ddd4ff" stroke="none" />
        <path d="M84 .4C77 7 70 15 66 26Q81 32 102 27Q96 12 84 .4Z" fill={violet} />
        <path d="M83 2Q97 17 102 27L95 28Q91 14 83 2Z" stroke="none" fill="#8057ea" />
        <path d="M84 0C69 13 57 39 59 61Q59 78 66 94Q82 100 102 94C106 84 110 71 109 55 109 36 97 11 84 0Z" />
        <path d="M71 35l-2 4m33 30l-2 11m0 4l-1 3M64 77l3 8M79 18Q80 14 83 12" strokeWidth="1.9" />
        <path fill="#f3efff" d="M84 39Q97.5 40 98 53Q98 65 84 67Q70 66 70 53Q71 40 84 39Z" />
        <path d="M84 44Q93 45 93 53Q93 61 84 62Q75 62 75 53Q75 44 84 44Z" fill="#81c6ff" strokeWidth="1.85" />
        <path d="M78 53Q79 49 84 48" stroke="#fff" strokeWidth="2.7" />
        <path fill={violet} d="M84 72Q76 81 83 107Q91 85 84 72Z" strokeWidth="2.45" />
      </g>
      <path d="M24 100l-9 10m17-17-2 2m31 33-7 9M133 14l5-7M141 22l9-3" strokeWidth="2.6" />
      <Twinkle x={39} y={32} s={0.89} />
      <Twinkle x={134} y={96} s={1.02} />
      <path d="M23 51v10m-5-5h10M148 62l-1 8m-4-4 8 .3" strokeWidth="2.5" />
      <g stroke="none" fill="currentColor">
        <circle cx="60" cy="15" r="2.1" />
        <circle cx="116" cy="122" r="2" />
        <circle cx="12" cy="82" r="1.9" />
      </g>
    </g>
  )
}
function Tape() {
  return (
    <g stroke="none" opacity=".9">
      <path fill="#e8ddbf" d="M1 1L99 2L96 5L99 9L96 13L99 17L96 21L99 24L0 25L4 20L1 16L4 12L1 8L4 5Z" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
        <path key={n} d={`M${n * 11 + 5} 23l11-20`} opacity=".29" stroke="#fff8de" strokeWidth="4" />
      ))}
    </g>
  )
}
export const stampRatios: Partial<Record<Stamp, number>> = {
  rocket: 168 / 142,
  tape: 100 / 26,
  smile: 80 / 58,
  underline: 100 / 18,
  swirl: 1.8,
  rays: 1,
  rainbow: 1.3,
}
export const stampNames: Partial<Record<Stamp, string>> = {
  bolt: 'Lightning',
  people: 'Team',
  idea: 'Light bulb',
  sparkles: 'Sparkles',
  smile: 'Smile',
  swirl: 'Loop',
  tape: 'Washi tape',
  rays: 'Accent lines',
}
function Drawing({ name }: { name: Stamp }) {
  switch (name) {
    case 'rocket':
      return <Rocket />
    case 'target':
      return (
        <g strokeWidth="4.8">
          <path d="M78 32C61 11 34 12 19 27 2 45 5 70 22 84 40 99 67 92 79 75Q94 54 78 32Z" fill="#fff8eb" />
          <path
            d="M67 36C54 23 37 26 26 37 15 48 20 68 31 76 44 86 64 80 71 68Q81 51 67 36Z"
            fill="#ff947c"
          />
          <path d="M56 41C46 35 33 42 32 53 31 64 43 72 52 68Q62 66 63 54Q64 47 56 41Z" fill="#fff6e3" />
          <circle fill={coral} cx="47" cy="54" r="5.2" strokeWidth="3.8" />
          <path d="M47 54L83 17" strokeWidth="5.7" />
          <path fill={coral} d="M70 31L72 17L88 4L87 14 97 13L82 29Z" />
        </g>
      )
    case 'people':
      return (
        <g strokeWidth="5.2">
          <path fill="#c0f8eb" d="M61 55Q76 49 86 58Q95 67 95 81L67 82Z" />
          <path d="M69 20Q81 19 83 34Q84 48 71 49Q59 50 57 36Q56 21 69 20Z" fill="#c0f8eb" />
          <path d="M34 13C14 12 11 46 32 48 55 50 56 13 34 13Z" fill={mint} />
          <path d="M4 84C4 68 14 55 32 55Q58 54 64 83Q29 86 4 84Z" fill={mint} />
          <path d="M17 75l-.7 8M50 74l1 9" strokeWidth="4" />
        </g>
      )
    case 'bolt':
      return (
        <g strokeWidth="5.4">
          <path strokeLinejoin="round" fill={gold} d="M58 4L14 57L43 56L31 97L87 37L54 40Z" />
          <path d="M64 19L59 33L67 32M46 70L65 48" stroke="none" fill="#ff963b" />
          <path d="M53 44l-6 .6m-5 0-5 .5" stroke="#fff7b6" strokeWidth="3.9" />
        </g>
      )
    case 'flag':
      return (
        <g strokeWidth="5">
          <path d="M17 94L18 12" />
          <path fill={coral} d="M19 17Q34 5 53 14Q75 24 87 13L84 58Q71 67 51 58Q32 49 18 60Z" />
          <path d="M29 23Q36 19 43 21M69 54l8-2" strokeWidth="3.7" />
          <circle cx="18" cy="9" r="4" fill="currentColor" />
        </g>
      )
    case 'heart':
      return (
        <g strokeWidth="5">
          <path
            d="M49 90C29 73 4 53 7 31 10 9 38 5 50 32 62 6 90 7 94 29 96 46 81 65 49 90Z"
            fill="#ff8798"
          />
          <path d="M19 37C17 30 22 23 28 24" stroke="#fff" strokeWidth="5.3" />
        </g>
      )
    case 'smile':
      return (
        <g strokeWidth="5.7">
          <path d="M23 6l-.8 10M52 4l-.2 11" />
          <path d="M6 29C13 56 53 69 74 26" />
        </g>
      )
    case 'star':
      return (
        <g strokeWidth="4.5">
          <path
            d="M47 3Q50 1 53 8L64 33 90 34Q98 34 92 40L71 58 79 88Q80 93 74 90L49 74 23 92Q18 94 19 89L26 60 5 42Q.3 37 8 36L36 33Z"
            fill={gold}
          />
          <path d="M46 29l-3 10-10 1" stroke="#fff9bc" strokeWidth="5" />
        </g>
      )
    case 'idea':
      return (
        <g strokeWidth="4.6">
          <path
            d="M40 72C40 61 24 58 24 41 24 26 36 17 51 17 67 18 78 28 77 44 75 57 61 63 61 72Z"
            fill="#ffdb55"
          />
          <path d="M41 74L60 74 59 88Q50 100 41 88Z" fill="#bbc3d8" />
          <path d="M42 81l17-1M46 72Q46 58 40 49Q49 57 57 47L53 71M49 6V1M21 16l-6-6M12 41l-9-1M18 65l-7 5M79 16l6-6M86 40h9M80 65l7 5" />
          <path d="M34 39Q35 32 43 28" stroke="#fff" strokeWidth="6" />
        </g>
      )
    case 'sun':
      return (
        <g strokeWidth="4.8">
          <path d="M50 19C12 19 8 81 49 81 92 81 89 19 50 19Z" fill="#ffdb55" />
          <path d="M50 10V2M20 21l-6-6M12 50l-9-1M21 78l-7 8M79 21l7-7M89 49h9M80 79l6 7M49 91v7M41 40v4M58 40l1 4M38 56q12 17 23-1" />
        </g>
      )
    case 'planet':
      return (
        <g strokeWidth="4.4">
          <path d="M50 14Q80 14 84 44C90 95 15 100 15 50Q16 19 50 14Z" fill="#c4a3ff" />
          <path d="M22 35q14 0 31-15M21 70q40-5 60-38M48 83q28-12 36-29" stroke="#9966ee" strokeWidth="7" />
          <path d="M50 14Q80 14 84 44C90 95 15 100 15 50Q16 19 50 14Z" />
          <path
            d="M15 56Q-3 74 7 75C24 79 102 42 96 25Q94 19 79 22L82 28Q91 27 80 35Q45 61 17 65Z"
            fill="#ffde75"
          />
        </g>
      )
    case 'coffee':
      return (
        <g strokeWidth="4.7">
          <path d="M67 43Q96 38 94 59Q92 76 67 75Z" fill="#fff" />
          <path d="M10 36L74 35L71 66Q69 91 42 91Q16 91 14 70Z" fill="#ffab91" />
          <path d="M10 36Q34 47 74 35Q37 21 10 36Z" fill="#a06843" />
          <path d="M28 21Q33 18 29 14T30 6M46 19Q50 15 47 12T49 4" />
          <path
            fill="#fff6dc"
            strokeWidth="3.6"
            d="M43 75Q24 62 32 56Q38 51 42 60Q49 51 54 56Q62 61 43 75Z"
          />
        </g>
      )
    case 'check':
      return (
        <g strokeWidth="5">
          <path d="M88 33Q102 70 68 88Q31 105 12 69Q-5 31 33 14Q56 4 73 20" fill={mint} />
          <path d="M30 44L47 62L88 11" strokeWidth="9" />
        </g>
      )
    case 'flower':
      return (
        <g strokeWidth="4.6">
          <path
            fill="#ffabcf"
            d="M34 26C13 6 1 40 23 48 2 53 1 76 28 72 20 93 48 104 52 80 68 103 91 87 77 68 99 69 102 42 78 43 96 28 72 5 57 26 56-4 26 1 34 26Z"
          />
          <circle fill="#ffdf62" cx="50" cy="51" r="17" />
          <path d="M44 48v1M56 47v1M46 56q5 4 9 0" strokeWidth="3.5" />
        </g>
      )
    case 'rainbow':
      return (
        <g strokeWidth="4.25">
          {[coral, gold, mint, blue, '#fff'].map((c, k) => (
            <path
              key={k}
              d={`M${3 + k * 11} 71C${3 + k * 11} ${-14 + k * 15} ${120 - k * 11} ${-14 + k * 15} ${120 - k * 11} 71Z`}
              fill={c}
            />
          ))}
        </g>
      )
    case 'sparkles':
      return (
        <>
          <Twinkle x={41} y={55} s={2.9} />
          <Twinkle x={79} y={23} s={1.35} fill="#fff7bd" />
          <Twinkle x={81} y={77} s={1.12} />
        </>
      )
    case 'swirl':
      return (
        <path
          d="M3 13C23 64 107 86 117 43C127-7 49 27 83 69Q117 116 175 49M151 52L175 48L171 73"
          strokeWidth="4.9"
        />
      )
    case 'pencil':
      return (
        <g strokeWidth="4.6">
          <path d="M9 93L15 65L71 8Q78 1 87 13Q99 21 91 29L35 85Z" fill={gold} />
          <path d="M62 18L84 37L93 27Q99 20 87 11Q78 2 71 8Z" fill="#ff9aab" />
          <path d="M15 65L35 85L9 93Z" fill="#ffdbbc" />
          <path d="M12 82L21 90L9 93Z" fill="#25242c" />
          <path d="M54 26L76 45M26 75L63 37" />
        </g>
      )
    case 'pin':
      return (
        <g strokeWidth="4.5">
          <path d="M49 96Q47 93 23 66C-3 34 19 5 48 5Q88 5 87 43C87 61 66 81 49 96Z" fill={coral} />
          <circle cx="50" cy="41" r="15.5" fill="#fff" />
        </g>
      )
    case 'rays':
      return <path strokeWidth="10.5" d="M15 78l32 1M31 24l26 27M78 9l5 31" />
    case 'underline':
      return <path strokeWidth="3" d="M3 9Q56-1 97 6Q34 9 19 15" />
    case 'tape':
      return <Tape />
  }
}
export const Art = React.memo(function Art({
  name,
  x = 0,
  y = 0,
  w,
  h,
  color = INK,
}: {
  name: Stamp
  x?: number
  y?: number
  w: number
  h: number
  color?: string
}) {
  const vb =
    (
      {
        rocket: '168 142',
        smile: '80 58',
        tape: '100 26',
        underline: '100 18',
        swirl: '180 100',
        rainbow: '124 86',
      } as Partial<Record<Stamp, string>>
    )[name] || '100 100'
  const [W, H] = vb.split(' ').map(Number)
  return (
    <g
      transform={`translate(${x} ${y}) scale(${w / W} ${h / H})`}
      stroke={color}
      color={color}
      fill="none"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Drawing name={name} />
    </g>
  )
})
export function Logo() {
  return (
    <svg
      className="brandmark"
      xmlns="http://www.w3.org/2000/svg"
      width="37"
      height="37"
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 23.5C7.5 14.5 17.8 2.5 19.8 6.2C21 8.6 5.7 31.4 11.8 31.3C15.3 31.3 26.4 9.8 29.3 12C32 13.9 18.7 30.3 24.3 29.9C27 29.8 32.1 23.9 35.5 20.2"
        stroke="currentColor"
        strokeWidth="4.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
