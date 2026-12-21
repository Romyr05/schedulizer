import { FONTS, toFontFace } from '../templates/fonts.js'

const SCALE = 2 // twice the template's size, so it stays sharp on phone screens

async function toDataUrl(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('A font could not be loaded.')
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

// An SVG used as an image can't see the page's fonts, so put the ones it uses inside it.
async function embedFonts(svg) {
  const used = FONTS.filter(({ family }) => svg.outerHTML.includes(`"${family}"`))
  const embedded = await Promise.all(
    used.map(async (font) => ({ ...font, url: await toDataUrl(font.url) })),
  )
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = embedded.map(toFontFace).join('\n')
  svg.prepend(style)
}

// Draws the SVG on a canvas and saves the canvas as a JPG.
export async function downloadJpg(svgElement, fileName) {
  const { width, height } = svgElement.viewBox.baseVal
  const svg = svgElement.cloneNode(true)
  svg.setAttribute('width', width)
  svg.setAttribute('height', height)
  await embedFonts(svg)

  const source = new XMLSerializer().serializeToString(svg)
  const svgUrl = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = svgUrl
    await image.decode()

    const canvas = document.createElement('canvas')
    canvas.width = width * SCALE
    canvas.height = height * SCALE
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)

    const jpg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
    if (!jpg) throw new Error('This browser could not create the image.')

    const link = document.createElement('a')
    link.href = URL.createObjectURL(jpg)
    link.download = fileName
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}
