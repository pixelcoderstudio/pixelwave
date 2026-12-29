import { sceneAt } from '../data/reel'

const clamp = (value) => Math.max(0, Math.min(value, 1))
const ease = (value) => 1 - (1 - clamp(value)) ** 4

// Use the same timeline at any viewport ratio. All camera coordinates are fractions of the frame.
export function drawFrame(canvas, images, seconds, reducedMotion) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return
  const scene = sceneAt(seconds)
  const { word, effect } = scene
  const shots = scene.images.map((name) => images[name])
  const w = canvas.width,
    h = canvas.height,
    unit = Math.min(w, h)
  const portrait = w < h
  const t = reducedMotion ? (seconds - scene.start < 2 ? 1.24 : 3.32) : seconds - scene.start
  const beat = Math.exp(-7 * (t % 0.5))
  const enter = ease(t * 2.3)
  const layer = (fn) => {
    ctx.save()
    fn()
    ctx.restore()
  }
  function rect(fill, x = 0, y = 0, width = 1, height = 1) {
    ctx.fillStyle = fill
    ctx.fillRect(x * w, y * h, width * w, height * h)
  }
  function clip(x, y, width, height, draw) {
    layer(() => {
      ctx.beginPath()
      ctx.rect(w * x, h * y, w * width, h * height)
      ctx.clip()
      draw()
    })
  }
  function photo(index, { zoom = 1, cx = 0.5, cy = 0.5, x = 0, y = 0, width = 1, height = 1 } = {}) {
    const image = shots[index]
    if (!image?.naturalWidth) return
    const scale = zoom * Math.max((width * w) / image.width, (height * h) / image.height)
    const sw = image.width * scale,
      sh = image.height * scale
    clip(x, y, width, height, () =>
      ctx.drawImage(image, w * x + (width * w - sw) * cx, h * y + (height * h - sh) * cy, sw, sh),
    )
  }
  function type(
    text,
    x,
    y,
    width,
    color,
    { weight = 700, family = 'Space Grotesk', tracking = -0.066, outline = false, height = 1 } = {},
  ) {
    layer(() => {
      ctx.font = `${weight} 180px "${family}",sans-serif`
      ctx.textBaseline = 'alphabetic'
      ctx.letterSpacing = `${180 * tracking}px`
      const box = ctx.measureText(text)
      const scale = (width * w) / Math.max(1, box.width)
      ctx.translate(x * w, y * h)
      ctx.scale(scale, scale * height)
      ctx.translate(
        -(box.width - 180 * tracking) / 2,
        (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2,
      )
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      if (outline) ctx.strokeText(text, 0, 0)
      else ctx.fillText(text, 0, 0)
    })
  }
  function disc(x, y, r, fill) {
    ctx.beginPath()
    ctx.arc(x * w, y * h, unit * r, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
  }
  function ribs(strength) {
    for (let i = 0; i < 12; i++) {
      const y = (0.138 * i + 0.02) % 1
      const travel = w * (0.1 + 0.06 * Math.sin(i * 8)) * strength
      const hh = Math.min(((i % 3) + 1) * 0.013, 1 - y) * h
      ctx.drawImage(canvas, 0, y * h, w, hh, travel, y * h, w, hh)
    }
  }
  function paired(a, b, k) {
    const split = 0.5 + 0.06 * Math.cos(Math.PI * k)
    if (portrait) {
      photo(a, { height: split, zoom: 1.12 - 0.1 * k })
      photo(b, { y: split, height: 1 - split, zoom: 1 + 0.18 * k })
    } else {
      photo(a, { width: split, zoom: 1.12 - 0.1 * k })
      photo(b, { x: split, width: 1 - split, zoom: 1 + 0.18 * k })
    }
  }

  rect('#08080b')
  switch (effect) {
    case 'open': {
      photo(0, { zoom: 1.12 + (1 - enter) * 0.56 + t * 0.06, cy: 0.5 - t * 0.1 })
      rect('#07071257')
      for (let i = 0; i < 6; i++) {
        clip(0, i / 6, 1, 1 / 6 + 0.001, () => {
          type(word, 0.5 + (1 - ease(t * 2.1 - i * 0.05)) * 0.85, 0.5, 0.8, '#ffffff', {
            height: portrait ? 1.28 : 1,
          })
        })
      }
      ribs((1 - enter) * 0.8)
      break
    }
    case 'velocity': {
      photo(0, { zoom: 1.1 + 0.09 * t, cy: 0.22 })
      type(word, 0.5, 0.75, 0.78, '#ffffff', { height: 1.2, outline: t < 0.55 })
      ribs(0.38 * beat + 1 - enter)
      if (t > 1.75) clip(0, 0, ease((t - 1.75) * 2.5), 1, () => paired(1, 2, (t - 2) / 2))
      break
    }
    case 'pulse': {
      rect('#ff761d')
      const size = 0.92 + 0.04 * beat
      for (let i = 0; i < 72; i++) {
        const x = i / 72,
          half =
            (0.1 + 0.25 * Math.abs(Math.sin(x * 8 + t * 4)) + 0.045 * beat) * Math.abs(Math.sin(x * 28 + t))
        rect('#191716', x, 0.5 - half, 0.006, half * 2)
      }
      const radius = 0.43 * size * enter
      layer(() => {
        disc(0.5, 0.5, radius, '#ff7627')
        ctx.clip()
        photo(0, {
          zoom: 1 + t * 0.04,
          width: (unit * 2 * radius) / w,
          height: (unit * 2 * radius) / h,
          x: 0.5 - (radius * unit) / w,
          y: 0.5 - (radius * unit) / h,
        })
      })
      if (t >= 2) {
        const split = 0.5 * ease((t - 2) * 2.3)
        rect('#161316', 0, 0, split)
        if (portrait) {
          photo(1)
          rect('#14101430')
          type(word, 0.5, 0.73, 0.78, '#ffffff')
        } else {
          photo(1, { x: split, width: 1 - split, zoom: 1 + 0.1 * (4 - t) })
          type(word, 0.5 * split, 0.49, 0.78 * split, '#ff7722')
        }
      }
      break
    }
    case 'bloom': {
      photo(0, { zoom: 1.44 - 0.084 * t, cy: 0.38 + 0.09 * t })
      const size = ease((t - 0.45) / 2.72)
      layer(() => {
        disc(0.5, 0.49, 1.04 * size, '#d0dc85')
        ctx.clip()
        photo(1, { zoom: 1.6 - 0.13 * t, cy: 0.55 })
      })
      if (t < 1.6) {
        rect(`rgba(24,36,15,${0.36 * (1 - ease((t - 1) / 0.6))})`)
        layer(() => {
          ctx.globalAlpha = 1 - ease((t - 1) / 0.6)
          type(word, 0.5, 0.5, 0.66, '#fffef1', { weight: 350, tracking: -0.044 })
        })
      }
      break
    }
    case 'sprint': {
      photo(0, { zoom: 1 + t * 0.26, cy: 0.58 })
      const cut = ease((t - 0.6) * 1.65)
      clip(1 - cut, 0, cut, 1, () => photo(1, { zoom: 1.4 - 0.092 * t, cy: 0.11, cx: 0.3 }))
      for (let i = -1; i <= 1; i++) {
        type(
          word,
          0.5 + (i % 2 ? 1 : -1) * (0.24 * (1 - enter) + 0.01 * beat),
          0.5 + i * 0.31,
          0.85,
          i === 0 ? '#ff532d' : '#fff1e6',
          { outline: i !== 0, height: portrait ? 1.85 : 0.98 },
        )
      }
      if (t > 2.5) photo(1, { zoom: 1.55 - (t - 2.5) * 0.25, cy: 0.1, cx: 0.22 })
      ribs(0.62 * beat)
      break
    }
    case 'lemon': {
      photo(0, { zoom: 1 + 0.1 * t })
      if (t < 2) {
        for (let j = 0; j < 2; j++) {
          const x = 0.11 + 0.78 * j,
            y = j ? 0.18 : 0.82
          layer(() => {
            ctx.translate(w * x, h * y)
            ctx.rotate(t * 1.2)
            for (let k = 0; k < 14; k++) {
              ctx.rotate(Math.PI / 7)
              disc((0.071 * unit) / w, 0, 0.06 + beat * 0.012, '#ffdb37')
            }
            disc(0, 0, 0.05, '#ff6934')
          })
        }
      } else {
        paired(1, 0, (t - 2) / 2)
        layer(() => {
          ctx.translate(w * 0.5, h * 0.5)
          ctx.rotate(-0.13)
          ctx.scale(0.86 + 0.14 * ease(3 * (t - 2)), 0.86 + 0.14 * ease(3 * (t - 2)))
          disc(0, 0, 0.344, '#ffdc35')
          type(word, 0, 0, (0.54 * unit) / w, '#211519', { family: 'Georgia' })
        })
      }
      break
    }
    case 'space': {
      photo(0, { zoom: 1.15 - 0.034 * t })
      for (let i = 0; i < 8; i++) {
        const open = ease((t - 0.12 * i - 0.7) / 1.4)
        clip(i / 8, i % 2 ? 0 : 1 - open, 0.125, open, () => photo(1, { zoom: 1.34 - 0.079 * t }))
      }
      rect('#15151344')
      type(word, 0.5, 0.5, 0.59, '#f6f4ee', { weight: 470 })
      break
    }
    case 'lab': {
      const item = t < 0.5 ? 0 : t < 1 ? 1 : 2
      photo(item, { zoom: 1 + (t % 0.5) * 0.25 })
      ribs(0.36 * beat)
      if (item === 2) type(word, 0.5, 0.5, 0.52, '#fff')
      break
    }
    case 'end': {
      photo(0, { zoom: 2.5 - 0.25 * t, cy: 0.45 })
      rect(`rgba(8,8,11,${0.4 + 0.6 * ease(t * 0.73)})`)
      type(word, 0.5, 0.5, 0.64 + 0.13 * (1 - enter), '#faf9ff')
      break
    }
  }
}
