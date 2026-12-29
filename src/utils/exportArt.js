import { downloadFile, fileSlug } from './download'
import { artFormats } from '../data/playground'

function fillGradient(ctx, gradient, width, height) {
  // CSS gradients meet the two perpendiculars through the furthest corners.
  const angle = (gradient.angle * Math.PI) / 180
  const dx = Math.sin(angle),
    dy = -Math.cos(angle)
  const r = (Math.abs(dx * width) + Math.abs(dy * height)) / 2
  const paint = ctx.createLinearGradient(
    width / 2 - r * dx,
    height / 2 - r * dy,
    width / 2 + r * dx,
    height / 2 + r * dy,
  )
  gradient.colors.forEach((color, i) => paint.addColorStop(i / (gradient.colors.length - 1), color))
  return paint
}

async function drawShape(ctx, design, board) {
  const { width, height } = ctx.canvas
  const { shape, layout, palette } = design
  const element = board.querySelector('.artboard-shape')
  if (!element) return
  const vector = element.querySelector('svg').cloneNode(true)
  const size = (width * shape.size) / 100
  const x = (parseFloat(element.style.left) * width) / 100
  const y = (parseFloat(element.style.top) * height) / 100
  vector.setAttribute('color', palette[layout.shapeColor])
  vector.setAttribute('width', Math.ceil(size))
  vector.setAttribute('height', Math.ceil(size))
  const image = new Image()
  image.src =
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(vector))
  await image.decode()
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((shape.rotation * Math.PI) / 180)
  ctx.drawImage(image, -size / 2, -size / 2, size, size)
  ctx.restore()
}

function drawHeadline(ctx, board) {
  const node = board.querySelector('.artboard-type')
  if (!node?.firstChild) return
  const box = board.getBoundingClientRect()
  const scale = ctx.canvas.width / box.width
  const style = getComputedStyle(node)
  ctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * scale}px ${style.fontFamily}`
  ctx.fillStyle = style.color
  const supportsSpacing = 'letterSpacing' in ctx
  if (supportsSpacing) ctx.letterSpacing = `${parseFloat(style.letterSpacing) * scale}px`
  const baseline = ctx.measureText('Mg').fontBoundingBoxAscent
  const range = document.createRange()
  const lines = []
  let offset = 0
  // Use the actual wrapped line positions. This also respects manual breaks and font substitutions.
  for (const character of node.textContent) {
    range.setStart(node.firstChild, offset)
    offset += character.length
    range.setEnd(node.firstChild, offset)
    if (character === '\n') continue
    const bounds = range.getBoundingClientRect()
    const line = lines.at(-1)
    if (supportsSpacing && line && line.top === bounds.top) line.text += character
    else lines.push({ text: character, left: bounds.left, top: bounds.top })
  }
  for (const line of lines)
    ctx.fillText(line.text, (line.left - box.left) * scale, (line.top - box.top) * scale + baseline)
}

export async function exportArt(board, design, tool) {
  await document.fonts.ready
  const { width, height } = artFormats[design.format] || artFormats.landscape
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (tool === 'Color') {
    const stripe = width / design.palette.length
    design.palette.forEach((color, i) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(i * stripe), 0, Math.ceil(stripe), height)
    })
  } else {
    ctx.fillStyle = board.style.backgroundImage.includes('gradient')
      ? fillGradient(ctx, design.gradient, width, height)
      : design.shape.background
    ctx.fillRect(0, 0, width, height)
    await drawShape(ctx, design, board)
    drawHeadline(ctx, board)
  }
  const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!image) throw Error('Could not encode artwork')
  const name = tool === 'Composition' ? fileSlug(design.type.text) || 'composition' : fileSlug(tool)
  downloadFile(image, `pixelwave-${name}.png`)
}
