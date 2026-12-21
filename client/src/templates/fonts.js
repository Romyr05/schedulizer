// Every font the templates use. The same files are used on the page and inside the JPG.
import arimo400 from '@fontsource/arimo/files/arimo-latin-400-normal.woff2?url'
import arimo700 from '@fontsource/arimo/files/arimo-latin-700-normal.woff2?url'
import barlow500 from '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-500-normal.woff2?url'
import barlow700 from '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal.woff2?url'
import federo400 from '@fontsource/federo/files/federo-latin-400-normal.woff2?url'
import instrument400 from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url'
import italiana400 from '@fontsource/italiana/files/italiana-latin-400-normal.woff2?url'
import londrina400 from '@fontsource/londrina-solid/files/londrina-solid-latin-400-normal.woff2?url'
import londrina900 from '@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2?url'
import pacifico400 from '@fontsource/pacifico/files/pacifico-latin-400-normal.woff2?url'
import shrikhand400 from '@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff2?url'

export const FONTS = [
  { family: 'Arimo', weight: 400, url: arimo400 },
  { family: 'Arimo', weight: 700, url: arimo700 },
  { family: 'Barlow Semi Condensed', weight: 500, url: barlow500 },
  { family: 'Barlow Semi Condensed', weight: 700, url: barlow700 },
  { family: 'Federo', weight: 400, url: federo400 },
  { family: 'Instrument Serif', weight: 400, url: instrument400 },
  { family: 'Italiana', weight: 400, url: italiana400 },
  { family: 'Londrina Solid', weight: 400, url: londrina400 },
  { family: 'Londrina Solid', weight: 900, url: londrina900 },
  { family: 'Pacifico', weight: 400, url: pacifico400 },
  { family: 'Shrikhand', weight: 400, url: shrikhand400 },
]

export const toFontFace = ({ family, weight, url }) =>
  `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(${url}) format('woff2'); }`

export function loadPageFonts() {
  const style = document.createElement('style')
  style.textContent = FONTS.map(toFontFace).join('\n')
  document.head.append(style)
}
