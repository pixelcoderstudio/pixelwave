import { useRef } from 'react'
import { Art } from './UI'
import { reduced } from '../utils/format'

// Update only the compositor layers, not the React tree, as the pointer moves.
export function useArtMotion() {
  const frame = useRef(null)
  const offset = (x, y) => {
    frame.current?.style.setProperty('--art-x', x.toFixed(3))
    frame.current?.style.setProperty('--art-y', y.toFixed(3))
  }
  function move(event) {
    if (event.pointerType !== 'mouse' || reduced()) return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    offset((event.clientX - left) / width - 0.5, (event.clientY - top) / height - 0.5)
  }
  return { frame, move, clear: () => offset(0, 0) }
}

export function HeroArt({ slide, artwork, frame }) {
  const previous = useRef(null)
  const transition = useRef(null)
  function reveal({ currentTarget: image }) {
    // Keep the same picture element while loading. Crossfade only once the new source is ready.
    const last = previous.current
    previous.current = image.currentSrc
    transition.current?.cancel()
    if (!last || last === image.currentSrc || reduced() || !image.animate) return

    const scene = image.parentElement
    scene.style.backgroundImage = `url("${last}")`
    const fade = image.animate(
      [
        { opacity: 0, transform: 'scale(1.045)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 650, easing: 'cubic-bezier(.21,.65,.29,1)' },
    )
    transition.current = fade
    fade.onfinish = fade.oncancel = () => {
      if (transition.current === fade) scene.style.removeProperty('background-image')
    }
  }
  return (
    <div className="hero-art" aria-live="polite" ref={frame}>
      <div className="hero-layer">
        <Art name={artwork} className={`scene scene-${slide}`} eager onLoad={reveal} />
        <div className="hero-light" aria-hidden="true" />
      </div>
    </div>
  )
}
