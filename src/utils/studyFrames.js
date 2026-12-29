const tau = 2 * Math.PI

function background(ctx, fill) {
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 1000, 1000)
}

function circle(ctx, x, y, radius, color) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, tau)
  ctx.fillStyle = color
  ctx.fill()
}

function magnetic(ctx, u, focusY) {
  background(ctx, '#16161d')
  const px = u * 1000,
    py = (focusY ?? 0.46) * 1000
  for (let x = 50; x < 1000; x += 60) {
    for (let y = 50; y < 1000; y += 60) {
      const d = Math.hypot(x - px, y - py)
      const pull = Math.exp((-d * d) / 85000)
      circle(
        ctx,
        x + (px - x) * pull * 0.13,
        y + (py - y) * pull * 0.13,
        2 + 25 * pull,
        d < 167 ? '#ff5835' : '#d7adff',
      )
    }
  }
  ctx.save()
  ctx.translate(px, py)
  ctx.rotate(px > 845 ? Math.PI * 0.45 : py > 790 ? -Math.PI * 0.48 : 0)
  ctx.fillStyle = '#fffcf2'
  ctx.fill(new Path2D('M0 0 L127 97 L78 107 L113 178 L73 198 L39 124 L0 158 Z'))
  ctx.restore()
}

function textile(ctx, u, focusY) {
  const cyan = ctx.createLinearGradient(0, 0, 1000, 1000)
  cyan.addColorStop(0, '#05baec')
  cyan.addColorStop(0.58, '#53ef9b')
  cyan.addColorStop(1, '#00abd3')
  background(ctx, cyan)
  const blue = ctx.createLinearGradient(0, 0, 1000, 570)
  blue.addColorStop(0, '#1431e9')
  blue.addColorStop(1, '#4706b5')
  ctx.fillStyle = blue
  // All cells share the same displacement field, including their intermediate edge points.
  function point(x, y) {
    const dx = x - 1000 * u,
      dy = y - 1000 * (focusY ?? 0.5)
    const pressure = 0.67 * Math.exp(-(dx * dx + dy * dy) / 82500)
    ctx.lineTo(
      x + dx * pressure + 39 * Math.sin(0.012 * y + 0.006 * x + u * 5),
      y + dy * pressure + 62 * Math.cos(0.009 * x - 0.002 * y - u * tau),
    )
  }
  const step = 64
  ctx.beginPath()
  for (let row = -2; row < 18; row++) {
    for (let col = -2; col < 18; col++) {
      if ((row + col) % 2) continue
      const x = col * step,
        y = row * step
      ctx.moveTo(x, y)
      for (let i = 0; i < step; i += 8) point(x + i, y)
      for (let i = 0; i < step; i += 8) point(x + step, y + i)
      for (let i = 0; i < step; i += 8) point(x + step - i, y + step)
      for (let i = 0; i <= step; i += 8) point(x, y + step - i)
      ctx.closePath()
    }
  }
  ctx.fill()
}

function pulse(ctx, u) {
  const ground = '#ff5026',
    ink = '#131215'
  background(ctx, ground)
  const phase = u * tau
  for (let i = 32; i >= 0; i--) {
    const depth = (32 - i) / 32
    const cx = 500 + (99 - 151 * Math.cos(phase)) * depth
    const cy = 505 + (-124 + 100 * Math.sin(phase)) * depth
    circle(ctx, cx, cy, 76 + i * 10.6, i % 2 ? ground : ink)
  }
  ctx.font = '700 65px "Space Grotesk",sans-serif'
  ctx.fillStyle = ink
  ctx.letterSpacing = '-3px'
  ctx.fillText('LOOP / 028', 36, 82)
  ctx.textAlign = 'right'
  ctx.fillText('19:00 CET', 962, 954)
  ctx.textAlign = 'left'
}

export function typePlate(word) {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 1000
  const ctx = surface.getContext('2d')
  background(ctx, '#d4fc57')
  const type = word.trim().toUpperCase() || 'SIGNAL'
  ctx.font = '700 240px "Space Grotesk", sans-serif'
  ctx.letterSpacing = '-13px'
  ctx.fillStyle = '#14211d'
  const metrics = ctx.measureText(type)
  ctx.scale(Math.min(2, 895 / metrics.width), 1)
  ctx.textAlign = 'center'
  for (let j = 0; j < 5; j++) ctx.fillText(type, 500 / ctx.getTransform().a, 184 + j * 200)
  return surface
}

function signal(ctx, u, _, plate) {
  if (!plate) return
  background(ctx, '#d4fc57')
  const amplitude = 34 + u * 137
  for (let y = 0; y < 1000; y += 2) {
    const offset = Math.sin(y * 0.011 + u * tau) * amplitude + 35 * Math.cos(y * 0.019 + u * 5)
    ctx.drawImage(plate, 0, y, 1000, 2, offset, y, 1000, 2)
    ctx.drawImage(plate, 0, y, 1000, 2, offset + (offset > 0 ? -1000 : 1000), y, 1000, 2)
  }
}

export function portraitPoints(image) {
  const sampler = document.createElement('canvas')
  sampler.width = sampler.height = 176
  const context = sampler.getContext('2d')
  context.drawImage(image, 0, 0, 176, 176)
  const { data } = context.getImageData(0, 0, 176, 176)
  const points = []
  for (let i = 0; i < data.length; i += 4) {
    const light = data[i] / 255
    if (light < 0.13) continue
    const seed = Math.sin(i * 1094.33)
    points.push({
      x: (1000 * ((i / 4) % 176)) / 176 + seed * 3,
      y: (1000 * Math.floor(i / 704)) / 176 + 3 * Math.cos(i),
      light,
      seed,
    })
  }
  return { image, points }
}

function portrait(ctx, u, focusY, source) {
  background(ctx, '#060607')
  if (!source) return
  ctx.globalAlpha = 0.1 + u * 0.86
  ctx.drawImage(source.image, 0, 0, 1000, 1000)
  ctx.globalAlpha = 1
  const py = (focusY ?? 0.44) * 1000
  for (const { light, x, y, seed } of source.points) {
    if (light < u * -0.5 + 0.54) continue
    const wind = Math.exp(-((x - 510) ** 2 + (y - py) ** 2) / 145000) * Math.sin(u * Math.PI)
    const spread = wind * Math.pow((seed + 1) / 2, 5)
    const size = 0.45 + light * (0.63 + u * 1.68)
    ctx.fillStyle = light > 0.59 ? '#ffbba2' : seed > 0 ? '#ff5b38' : '#f04019'
    ctx.fillRect(x + spread * 395, y + spread * (y - py) * 0.87 + 12 * wind * seed, size, size)
  }
}

export const studies = { cursor: magnetic, bend: textile, poster: pulse, signal, echo: portrait }
