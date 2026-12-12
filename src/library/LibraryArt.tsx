import { Art } from '../art'

export function LibraryMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <rect
        x="4"
        y="7"
        width="21"
        height="24"
        rx="4"
        transform="rotate(-14 14 19)"
        fill="#ffdc72"
        stroke="#343048"
      />
      <rect
        x="9"
        y="4"
        width="21.5"
        height="25.5"
        rx="4"
        transform="rotate(11 20 16)"
        fill="#cbbdff"
        stroke="#343048"
      />
      <path d="M19 9q1.6 6 7 7.5-6 1-7 6-1.2-5.5-7-6 5.2-1.2 7-7.5Z" fill="#fff" stroke="#343048" />
      <path d="M31 25v9m-4.5-4.5h9" stroke="#6950ec" strokeWidth="2.5" />
    </svg>
  )
}

export function ListArtwork() {
  return (
    <svg
      className="lib-art"
      role="presentation"
      viewBox="0 0 354 142"
      fill="none"
      stroke="#272639"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-10 72 71)">
        <path d="M31 34Q77 32 118 34L116 122Q75 125 32 121Z" stroke="none" fill="#ddd4ff" />
        <path d="M25 26Q69 22 111 25L110 116Q67 117 26 115Z" fill="#fff" />
        <path d="M24 26Q69 24 112 25M25 59l1 49" strokeWidth="1.2" />
        <Art name="tape" x={43} y={16} w={46} h={15} />
        {[44, 66, 88].map((y, k) => (
          <g key={y} transform={`translate(39 ${y})`}>
            <path d="M0 0H10V11H0Z" fill={['#aeefd0', '#ffdf82', '#cebbff'][k]} />
            <path d={`M20 5Q33 4 ${k === 1 ? 46 : 56} 6`} strokeWidth="2.55" />
            {k === 0 && <path d="m1 3 4 4 8-11" />}
          </g>
        ))}
      </g>
      <path
        d="M128 70C149 101 184 67 160 62Q144 59 155 77Q171 95 199 72M188 72l12-1-1 11"
        strokeWidth="2.45"
      />
      <g strokeWidth="2.45">
        <path d="M253 70Q273 38 289 37M251 74l43-1m-39 5q17 29 34 29" />
        <path d="M282 20Q304 17 329 20q8 2 8 14t-9 15q-23 1-44-1-10-1-9-14 0-11 7-14Z" fill="#ffc3d4" />
        <path d="M297 58h38q13-1 12 14 0 12-11 14-24 1-46-1-7-2-6-15 1-12 13-12Z" fill="#a9eaca" />
        <path d="M283 96q21-2 45 0 10 0 9 13t-9 15h-45q-12-2-12-15-1-10 12-13Z" fill="#b3d9ff" />
        <path d="M222 47q40-6 38 29-2 28-34 23-23-5-20-28 2-18 16-24Z" fill="#ffde72" />
        <path d="M221 70Q231 70 244 68m-19 10 14-.7M291 35l29-1M301 72q15-2 29 0M291 111q18-2 29-1" />
      </g>
      <Art name="sparkles" x={120} y={11} w={39} h={41} />
      <Art name="star" x={45} y={98} w={28} h={27} />
      <Art name="rays" x={193} y={17} w={26} h={25} />
      <path d="m161 120 1-11m-5 5 11 1M249 16v11m-5-5h11" stroke="#8662f1" strokeWidth="3.1" />
      <g transform="rotate(4,0,0)">
        <Art name="pencil" x={89} y={49} w={66} h={65} />
      </g>
    </svg>
  )
}
