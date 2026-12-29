import { useRef, useState } from 'react'
import { Download, Redo2, Undo2 } from 'lucide-react'
import { PlaygroundArt } from './PlaygroundArt'
import { artFormats } from '../data/playground'
import { exportArt } from '../utils/exportArt'
import { Select } from './UI'

const options = Object.entries(artFormats).map(([id, format]) => [id, format.label])
const percent = (n) => Math.min(100, Math.max(0, Math.round(n)))

export function DesignStage({ tool, history }) {
  const { design, undo, redo, change } = history
  const { layout, format = 'landscape' } = design
  const { width, height } = artFormats[format] || artFormats.landscape
  const stage = useRef(null)
  const grip = useRef(null)
  const [error, setError] = useState(false)
  const [rendering, setRendering] = useState(false)
  const movable = tool === 'Composition'
  function position(x, y) {
    const next = { x: percent(x), y: percent(y) }
    if (next.x !== layout.x || next.y !== layout.y)
      change((old) => ({ ...old, layout: { ...old.layout, ...next } }))
  }
  function pointerDown(event) {
    if (!movable || !event.isPrimary || event.button !== 0) return
    if (event.pointerType === 'touch' && !event.target.closest('.artboard-shape')) return
    const element = stage.current
    element.setPointerCapture(event.pointerId)
    grip.current = { startX: event.clientX, startY: event.clientY, origin: layout }
  }
  function pointerMove(event) {
    if (!grip.current || !event.isPrimary) return
    const { startX, startY, origin } = grip.current
    position(
      origin.x + ((event.clientX - startX) / stage.current.clientWidth) * 100,
      origin.y + ((event.clientY - startY) / stage.current.clientHeight) * 100,
    )
  }
  function keyDown(event) {
    if (!movable || !event.key.startsWith('Arrow')) return
    event.preventDefault()
    const step = event.shiftKey ? 5 : 1
    const dx = event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0
    const dy = event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0
    position(layout.x + dx, layout.y + dy)
  }
  async function download() {
    setError(false)
    setRendering(true)
    try {
      await exportArt(stage.current.firstElementChild, design, tool)
    } catch {
      setError(true)
    } finally {
      setRendering(false)
    }
  }
  return (
    <div className="art-stage" style={{ '--ratio': width / height }}>
      <div className="stage-toolbar">
        <div className="stage-history">
          <button type="button" disabled={!undo} aria-label="Undo" title="Undo" onClick={undo}>
            <Undo2 size={19} />
          </button>
          <button type="button" disabled={!redo} aria-label="Redo" title="Redo" onClick={redo}>
            <Redo2 size={19} />
          </button>
        </div>
        {movable ? (
          <Select
            label="Canvas format"
            value={format}
            options={options}
            onChange={(format) => change({ ...design, format })}
          />
        ) : (
          <span className="mono muted">
            {width} x {height}
          </span>
        )}
        <button
          className="export-art"
          type="button"
          onClick={download}
          disabled={rendering}
          title={`Download artwork at ${width} x ${height}`}
        >
          <Download size={17} /> {rendering ? 'Exporting' : 'Export PNG'}
        </button>
      </div>
      <div className="stage-mat">
        <div
          ref={stage}
          className={`stage-frame ${movable ? 'is-editable' : ''}`}
          tabIndex={movable ? 0 : undefined}
          role={movable ? 'group' : undefined}
          aria-label={
            movable
              ? 'Canvas. Drag the shape or move it with the arrow keys. Hold Shift for larger steps.'
              : undefined
          }
          onKeyDown={keyDown}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onLostPointerCapture={() => {
            grip.current = null
          }}
        >
          <PlaygroundArt design={design} tool={tool} />
        </div>
      </div>
      {error && (
        <p role="alert" className="error">
          The preview could not be exported. Please try again.
        </p>
      )}
    </div>
  )
}
