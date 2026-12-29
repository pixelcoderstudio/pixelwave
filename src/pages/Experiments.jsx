import { pages } from '../data/pages'
import { useArchiveFilters } from '../hooks/useArchiveFilters'
import { studies } from '../utils/studyFrames'
import { StudyCanvas } from '../components/StudyCanvas'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Art, Breadcrumbs, Button, Label, NotFound, Page, TextLink, Title } from '../components/UI'
import { experiments } from '../data/experiments'
import { dateLabel, rotate, two } from '../utils/format'

export function FeaturedExperiment() {
  const item = experiments.find((item) => item.featured) || experiments[0]
  return (
    <section className="featured-experiment night">
      <Art name={item.image} />
      <div className="wrap relative">
        <Label>Featured experiment</Label>
        <Title as="h2">{item.title}</Title>
        <p className="lead">
          {item.concept} {item.description}
        </p>
        <Button to={`/experiments/${item.slug}`} variant="white">
          Explore Experiment
        </Button>
      </div>
    </section>
  )
}

export function ExperimentFilters({ active, setActive }) {
  const categories = ['All', 'Motion', 'Typography', 'Digital Art', 'Interaction', 'Visual Studies']
  return (
    <div className="categories" role="group" aria-label="Filter experiments">
      {categories.map((name) => (
        <button type="button" key={name} aria-pressed={name === active} onClick={() => setActive(name)}>
          {name}
        </button>
      ))}
    </div>
  )
}

export function ExperimentCard({ item }) {
  return (
    <Link to={`/experiments/${item.slug}`} className="experiment-link">
      <div className="experiment-caption mono">
        <span>PW / {two(experiments.indexOf(item) + 1)}</span>
        <span>{item.category}</span>
      </div>
      <Art name={item.image} className="zoom-in" />
      <h3 className="subhead">
        {item.title}
        <ArrowUpRight className="arrow" />
      </h3>
      <p className="muted">{item.concept}</p>
      <div className="experiment-caption">
        <span className="mono muted">{dateLabel(item.date)}</span>
        <span>View Details</span>
      </div>
    </Link>
  )
}

const labFilters = { category: 'All' }
export function Experiments() {
  const [{ category: active }, set] = useArchiveFilters(labFilters)
  const filtered = experiments.filter((item) => active === 'All' || item.category === active)
  return (
    <Page {...pages.experiments.meta} dark>
      <div className="night">
        <header className="exhibit-header">
          <Art name="echo" eager />
          <div className="wrap relative enter">
            <Label>PixelWave Lab</Label>
            <Title>
              Studio
              <br /> experiments
            </Title>
            <p className="lead">{pages.experiments.intro}</p>
            <Button to="/playground" variant="white">
              Open Playground
            </Button>
          </div>
        </header>
        <section className="wrap section-end">
          <h2 className="sr-only">Exhibition</h2>
          <ExperimentFilters active={active} setActive={set('category')} />
          <div key={active} className="experiment-grid enter">
            {filtered.map((item) => (
              <ExperimentCard key={item.slug} item={item} />
            ))}
          </div>
        </section>
      </div>
      <section className="lilac">
        <div className="section wrap split-block">
          <Label>Make your own</Label>
          <div>
            <Title as="h2">Interactive playground</Title>
            <p className="lead my-8">{pages.playground.intro}</p>
            <Button to="/playground" variant="dark">
              Open Playground
            </Button>
          </div>
        </div>
      </section>
    </Page>
  )
}

function StudyViewer({ item }) {
  const [value, setValue] = useState(50)
  const [focusY, setFocusY] = useState(null)
  const [word, setWord] = useState('SIGNAL')
  const [playing, setPlaying] = useState(false)
  const direction = useRef(1)
  const last = useRef(50)
  function adjust(next) {
    setPlaying(false)
    last.current = next
    setValue(next)
  }
  useEffect(() => {
    if (!playing) return
    let frame,
      start = performance.now()
    const step = (now) => {
      const x = last.current + Math.min(now - start, 100) * direction.current * 0.022
      if (x > 100 || x < 0) direction.current *= -1
      last.current = Math.max(0, Math.min(x, 100))
      setValue(last.current)
      start = now
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  const delta = value - 50
  const styles = {
    flux: { filter: `hue-rotate(${delta * 3.6}deg) saturate(${1 + Math.abs(delta) / 60})` },
    float: { filter: `hue-rotate(${delta * 2}deg) sepia(${Math.abs(delta) * 0.009})` },
    groove: {
      transform: `rotate(${delta * 3.6}deg) scale(${1 - Math.abs(Math.sin((delta * Math.PI) / 50)) * 0.12})`,
    },
  }
  function interact(event) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    setFocusY(Math.max(0, Math.min(1, (event.clientY - top) / height)))
    adjust(Math.max(0, Math.min(100, ((event.clientX - left) / width) * 100)))
  }
  return (
    <div className="study-viewer">
      <div
        className={`study-image study-${item.image}`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          interact(event)
        }}
        onPointerMove={(event) => {
          if (event.buttons === 1 || (item.image === 'cursor' && !playing && event.pointerType === 'mouse'))
            interact(event)
        }}
      >
        {studies[item.image] ? (
          <StudyCanvas image={item.image} value={value} focusY={focusY} word={word} />
        ) : (
          <Art name={item.image} style={styles[item.image]} eager draggable={false} />
        )}
      </div>
      <div className="study-controls">
        <button
          className="circle"
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? 'Pause study' : 'Play study'}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <label>
          <span className="mono">{item.control}</span>
          <input type="range" min="0" max="100" value={value} onChange={(e) => adjust(+e.target.value)} />
        </label>
        <button
          className="circle"
          type="button"
          aria-label="Reset study"
          onClick={() => {
            adjust(50)
            setWord('SIGNAL')
            setFocusY(null)
            direction.current = 1
          }}
        >
          <RotateCcw />
        </button>
      </div>
      {item.image === 'signal' && (
        <label className="signal-control">
          <span className="mono">Poster text</span>
          <input
            type="text"
            value={word}
            maxLength={12}
            placeholder="SIGNAL"
            onChange={(event) => setWord(event.target.value)}
          />
        </label>
      )}
    </div>
  )
}

export function ExperimentDetail() {
  const { slug } = useParams()
  const item = experiments.find((entry) => entry.slug === slug)
  if (!item) return <NotFound />
  const index = experiments.indexOf(item),
    next = rotate(experiments, index, 1)
  return (
    <Page dark image={item.image} title={item.title} description={item.description}>
      <div className="night">
        <article className="wrap experiment-detail section-end">
          <div>
            <Breadcrumbs label="Experiments" to="/experiments" title={`Study ${two(index + 1)}`} />
            <Title>{item.title}</Title>
            <p className="mono muted my-6">
              {item.category} / {dateLabel(item.date)}
            </p>
            <p className="lead study-description">
              {item.concept} {item.description}
            </p>
            <h2 className="mono mt-9 mb-3">Creative notes</h2>
            <p className="copy muted">{item.notes}</p>
            <TextLink className="mt-8" to="/playground">
              Open Playground
            </TextLink>
          </div>
          <StudyViewer item={item} />
        </article>
      </div>
      <section className="wrap section">
        <Label>Next experiment</Label>
        <TextLink className="profile-next" to={`/experiments/${next.slug}`}>
          {next.title}
        </TextLink>
      </section>
    </Page>
  )
}
