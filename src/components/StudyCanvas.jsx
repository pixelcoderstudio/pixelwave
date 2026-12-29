import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { images } from '../data/site'
import { studies, typePlate, portraitPoints } from '../utils/studyFrames'
import { Art } from './UI'

export function StudyCanvas({ image, value, focusY, word }) {
  const canvas = useRef(null)
  const [source, setSource] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    if (image === 'echo') {
      const photo = new Image()
      photo.src = '/art/echo.webp'
      photo
        .decode()
        .then(() => {
          if (active) setSource(portraitPoints(photo))
        })
        .catch(() => {
          if (active) setFailed(true)
        })
    }
    if (image === 'signal')
      document.fonts.ready.then(() => {
        if (active) setSource(typePlate(word))
      })
    return () => {
      active = false
    }
  }, [image, word])
  useLayoutEffect(() => {
    if (failed) return
    const ctx = canvas.current.getContext('2d', { alpha: false })
    if (!ctx) {
      setFailed(true)
      return
    }
    studies[image](ctx, value / 100, focusY, source)
  }, [failed, focusY, image, value, source])
  if (failed) return <Art name={image} eager />
  return (
    <canvas
      ref={canvas}
      role="img"
      width="1000"
      height="1000"
      aria-label={image === 'signal' ? `Distorted type study: ${word || 'SIGNAL'}` : images[image]}
    />
  )
}
