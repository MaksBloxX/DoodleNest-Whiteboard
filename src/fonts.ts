import sans from '@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?inline'
import ink from '@fontsource-variable/shantell-sans/files/shantell-sans-latin-wght-normal.woff2?inline'
import pen from '@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2?inline'
import bangla from '@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2?inline'

export const families = {
  ink: 'InkHand, Bangla, sans-serif',
  sans: 'DM, Bangla, sans-serif',
  script: 'Script, Bangla, cursive',
  mono: 'ui-monospace, SFMono-Regular, Consolas, Bangla, monospace',
}
export type Font = keyof typeof families
export const fontNames: Record<Font, string> = {
  ink: 'Handwritten',
  sans: 'Sans serif',
  script: 'Cursive',
  mono: 'Monospace',
}
export const fontCSS = [
  ['DM', sans, '100 1000'],
  ['InkHand', ink, '300 800'],
  ['Script', pen, '400 700'],
  ['Bangla', bangla, '100 900'],
]
  .map(
    ([name, url, weight]) =>
      `@font-face{font-family:${name};font-style:normal;font-weight:${weight};font-display:swap;src:url("${url}") format("woff2")}`,
  )
  .join('\n')
const style = document.createElement('style')
style.textContent = fontCSS
document.head.appendChild(style)
