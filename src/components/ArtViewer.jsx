import { useRef, useState } from 'react'
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import { Art, SliderControls } from './UI'
import { StudioDialog } from './StudioDialog'
import { SaveProject } from './SaveProject'
import { images } from '../data/site'

export function GalleryImage({ name, open, className = '', eager = false }) {
  return (
    <button
      type="button"
      className={`gallery-image ${className}`}
      onClick={() => open(name)}
      aria-label={`Open gallery: ${images[name]}`}
      aria-haspopup="dialog"
    >
      <Art name={name} eager={eager} />
      <span className="expand-art">
        <Maximize2 size={18} />
      </span>
    </button>
  )
}

export function ArtViewer({ project, start, close }) {
  const entries = [project.cover, ...project.gallery, project.campaign].filter(Boolean)
  const [index, setIndex] = useState(Math.max(0, entries.indexOf(start)))
  const [zoom, setZoom] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const swipe = useRef(null)
  const photo = entries[index]

  function resetZoom() {
    setZoom(false)
    setPosition({ x: 0, y: 0 })
    setDragging(false)
    swipe.current = null
  }
  function move(to) {
    resetZoom()
    setIndex((to + entries.length) % entries.length)
  }
  function toggleZoom() {
    if (zoom) resetZoom()
    else setZoom(true)
  }
  function key(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(index + (event.key === 'ArrowRight' ? 1 : -1))
    }
    if (event.key.toLowerCase() === 'z') toggleZoom()
  }
  function startSwipe(event) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    swipe.current = { x: event.clientX, y: event.clientY, origin: position }
  }
  function drag(event) {
    const start = swipe.current
    if (!event.isPrimary || !start || !zoom) return
    const { clientWidth, clientHeight } = event.currentTarget
    const img = event.currentTarget.querySelector('img')
    const ratio = img?.naturalWidth / img?.naturalHeight || clientWidth / clientHeight
    const spanX = Math.max(0, Math.min(clientWidth, clientHeight * ratio) - clientWidth / 2)
    const spanY = Math.max(0, Math.min(clientHeight, clientWidth / ratio) - clientHeight / 2)
    const clamp = (n, bound) => Math.max(-bound, Math.min(bound, n))
    setPosition({
      x: clamp(start.origin.x + event.clientX - start.x, spanX),
      y: clamp(start.origin.y + event.clientY - start.y, spanY),
    })
  }
  function drop(event) {
    if (!event.isPrimary || !swipe.current) return
    const dx = event.clientX - swipe.current.x,
      dy = event.clientY - swipe.current.y
    if (!zoom && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) move(index - Math.sign(dx))
    else if (Math.hypot(dx, dy) < 5) toggleZoom()
    setDragging(false)
    swipe.current = null
  }
  return (
    <StudioDialog label="project gallery" className="gallery-dialog" onKeyDown={key} onDismiss={close}>
      <header className="gallery-bar">
        <div>
          <span>{project.title}</span>
          <span className="mono">{project.client}</span>
        </div>
        <SaveProject project={project} />
        <button
          className="circle"
          type="button"
          onClick={toggleZoom}
          aria-label={zoom ? 'Zoom out' : 'Zoom in'}
        >
          {zoom ? <ZoomOut /> : <ZoomIn />}
        </button>
      </header>
      <div
        className={`gallery-stage ${zoom ? 'enlarged' : ''} ${dragging ? 'moving' : ''}`}
        onPointerDown={startSwipe}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={() => {
          setDragging(false)
          swipe.current = null
        }}
      >
        <div style={{ transform: `translate3d(${position.x}px,${position.y}px,0) scale(${zoom ? 2 : 1})` }}>
          <Art key={photo} name={photo} eager full draggable={false} />
        </div>
      </div>
      <div className="gallery-foot">
        <p aria-live="polite">{images[photo]}</p>
        <SliderControls index={index} count={entries.length} onChange={move} label="gallery image" />
      </div>
    </StudioDialog>
  )
}
