import { pages } from '../data/pages'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, FolderOpen, Trash2 } from 'lucide-react'
import { Button, Page, Title, TextLink } from '../components/UI'
import { DesignStage } from '../components/DesignStage'
import { useDesignHistory } from '../hooks/useDesignHistory'
import {
  CompositionControls,
  GradientControls,
  PaletteControls,
  PlaygroundPanel,
  ShapeControls,
  TypographyControls,
} from '../components/PlaygroundControls'
import { PlaygroundArt } from '../components/PlaygroundArt'
import { remix, tools, presets } from '../data/playground'
import { projectBySlug, projects } from '../data/projects'
import { useCollection } from '../context/LocalData'
import { dateLabel, reduced } from '../utils/format'

function SavedArt({ records, remove, load, close }) {
  return (
    <section className="enter saved-art">
      <h2 className="statement">Saved compositions</h2>
      <p className="muted mt-3" role="status">
        {records.length
          ? 'Open a composition to keep experimenting. Edits can be saved as a new copy.'
          : 'No compositions saved on this device yet.'}
      </p>
      <div className="saved-grid">
        {records.map((record) => (
          <div key={record.id}>
            <PlaygroundArt design={record.design} />
            <div className="saved-caption">
              <div>
                <h3>{record.name}</h3>
                <p className="mono muted mt-2">{dateLabel(record.created)}</p>
              </div>
              <div className="flex gap-1 items-center">
                <button aria-label={`Open ${record.name}`} onClick={() => load(record.design)}>
                  Open <ArrowUpRight size={16} />
                </button>
                <button aria-label={`Delete ${record.name}`} onClick={() => remove(record.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <TextLink
              state={{ composition: record.id }}
              to="/start-a-project"
              aria-label={`Use ${record.name} in a brief`}
            >
              Use in a brief
            </TextLink>
          </div>
        ))}
      </div>
      <Button variant="outline" icon={ArrowLeft} onClick={close}>
        Back to playground
      </Button>
    </section>
  )
}

export function Playground() {
  const [params] = useSearchParams()
  const source = projectBySlug(params.get('inspired'))
  const [initialDesign] = useState(() => remix(source))
  const [tool, setTool] = useState('Composition')
  const [gallery, setGallery] = useState(false)
  const history = useDesignHistory(initialDesign, !gallery)
  const { design, change: setDesign } = history
  const [message, setMessage] = useState('')
  const [resetId, setResetId] = useState(0)
  const { records, add, remove } = useCollection('compositions')
  const area = useRef(null)

  const patch = (key, values) => setDesign((old) => ({ ...old, [key]: { ...old[key], ...values } }))
  const palette = (colors) => setDesign((old) => ({ ...old, palette: colors }))
  function reset() {
    if (tool === 'Composition') setDesign(initialDesign)
    if (tool === 'Color') palette(initialDesign.palette)
    if (tool === 'Typography')
      setDesign({
        ...design,
        type: initialDesign.type,
        layout: { ...design.layout, textColor: initialDesign.layout.textColor },
      })
    if (tool === 'Shape')
      setDesign({
        ...design,
        shape: initialDesign.shape,
        layout: { ...design.layout, shapeColor: initialDesign.layout.shapeColor },
      })
    if (tool === 'Gradient') patch('gradient', initialDesign.gradient)
    setResetId((id) => id + 1)
    setMessage(`${tool} reset`)
  }
  function view(saved, record) {
    if (record) {
      setDesign(record)
      setTool('Composition')
    }
    setGallery(saved)
    setMessage('')
    requestAnimationFrame(() => {
      area.current.focus({ preventScroll: true })
      if (area.current.getBoundingClientRect().top < 70)
        area.current.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' })
    })
  }
  function save(name) {
    if (add({ name: name || 'Untitled', design })) {
      setMessage('Composition saved on this device')
      return true
    }
  }
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3500)
    return () => clearTimeout(timer)
  }, [message, records])
  return (
    <Page {...pages.playground.meta}>
      <div className="wrap playground section-end">
        <header className="playground-heading">
          <div>
            <Title>Playground</Title>
            {source && (
              <Link className="source-credit" to={`/work/${source.slug}`}>
                Starting palette: {source.title} <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
          <Button variant="outline" icon={gallery ? ArrowLeft : FolderOpen} onClick={() => view(!gallery)}>
            {gallery ? 'Back to editor' : `Saved compositions (${records.length})`}
          </Button>
        </header>
        <div ref={area} tabIndex={-1}>
          {gallery ? (
            <SavedArt
              records={records}
              load={(record) => view(false, record)}
              close={() => view(false)}
              remove={remove}
            />
          ) : (
            <>
              <nav className="tool-menu" aria-label="Playground tools">
                {tools.map((label) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    aria-pressed={label === tool}
                    onClick={() => {
                      setMessage('')
                      setTool(label)
                    }}
                  >
                    <span className="tool-long">{label}</span>
                    <span className="tool-short">
                      {label === 'Composition' ? 'Compose' : label === 'Typography' ? 'Type' : label}
                    </span>
                  </button>
                ))}
              </nav>
              <div className="workspace" onPointerDownCapture={history.startGesture}>
                <DesignStage history={history} tool={tool} />
                <div>
                  <PlaygroundPanel tool={tool} reset={reset} key={`${tool}-${resetId}`}>
                    {tool === 'Color' && <PaletteControls palette={design.palette} update={palette} />}
                    {tool === 'Typography' && <TypographyControls design={design} patch={patch} />}
                    {tool === 'Shape' && <ShapeControls design={design} patch={patch} />}
                    {tool === 'Gradient' && (
                      <GradientControls
                        gradient={design.gradient}
                        update={(values) => patch('gradient', values)}
                      />
                    )}
                    {tool === 'Composition' && (
                      <CompositionControls
                        design={design}
                        update={(values) => patch('layout', values)}
                        save={save}
                      />
                    )}
                  </PlaygroundPanel>
                  <div role="status" className="play-message">
                    {message}
                    {message.startsWith('Composition saved') && (
                      <button onClick={() => view(true)}>View saved</button>
                    )}
                  </div>
                  {tool !== 'Composition' && (
                    <button
                      className="text-link"
                      onClick={() => {
                        setTool('Composition')
                        view(false)
                      }}
                    >
                      View composition <ArrowUpRight size={18} />
                    </button>
                  )}
                </div>
              </div>
              <section className="remix-picks">
                <h2 className="subhead">Studio presets</h2>
                <p className="muted">
                  Start with the palette of a project. Undo to return to your current design.
                </p>
                <div className="preset-grid">
                  {presets
                    .map((slug) => projects.find((p) => p.slug === slug))
                    .filter(Boolean)
                    .map((p) => {
                      const preset = remix(p)
                      return (
                        <button
                          type="button"
                          key={p.slug}
                          aria-label={`Apply ${p.title} preset`}
                          onClick={() => view(false, preset)}
                        >
                          <PlaygroundArt design={preset} />
                          <span>
                            {p.title}
                            <ArrowUpRight size={17} className="arrow" />
                          </span>
                        </button>
                      )
                    })}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </Page>
  )
}
