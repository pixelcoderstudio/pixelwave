import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { StudioDialog } from './StudioDialog'
import { Mark } from './UI'
import { images, studio } from '../data/site'
import { reel, sceneAt } from '../data/reel'
import { drawFrame } from '../utils/reelFrames'
import { reduced, two } from '../utils/format'

const timecode = (seconds) => `${two(Math.floor(seconds / 60))}:${two(Math.floor(seconds % 60))}`

export function ReelTrigger({ className = '' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className={`reel-trigger ${className}`}
        aria-label="Play studio showreel"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span className="reel-play">
          <Play fill="currentColor" size={15} strokeWidth={1.5} />
        </span>
        <span>Play showreel</span>
        <span className="mono">{timecode(reel.duration)}</span>
      </button>
      {open && <Showreel onDismiss={() => setOpen(false)} />}
    </>
  )
}

function Showreel({ onDismiss }) {
  const canvas = useRef(null)
  const audio = useRef(null)
  const pictures = useRef({})
  const clock = useRef(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(true)
  const [silent, setSilent] = useState(false)
  const [motionOff, setMotionOff] = useState(reduced)
  const scene = sceneAt(time)
  const ended = time >= reel.duration
  const render = useCallback(() => {
    if (canvas.current) drawFrame(canvas.current, pictures.current, clock.current, motionOff)
  }, [motionOff])

  useEffect(() => {
    const node = canvas.current
    const fit = () => {
      const density = Math.min(
        2,
        window.devicePixelRatio || 1,
        1920 / Math.max(node.clientWidth, node.clientHeight, 1),
      )
      node.width = Math.round(node.clientWidth * density)
      node.height = Math.round(node.clientHeight * density)
      render()
    }
    const observer = new ResizeObserver(fit)
    observer.observe(node)
    fit()
    const stop = () => {
      if (document.hidden) setPlaying(false)
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const preference = () => setMotionOff(media.matches)
    media.addEventListener('change', preference)
    document.addEventListener('visibilitychange', stop)
    let closed = false
    const sources = new Set(reel.scenes.flatMap((s) => s.images))
    for (const name of sources) {
      const img = new Image()
      pictures.current[name] = img
      img.onload = () => {
        if (!closed) render()
      }
      img.src = `/art/${name}${window.innerWidth < 700 ? '-sm' : ''}.webp`
    }
    document.fonts.ready.then(() => {
      if (!closed) render()
    })
    return () => {
      closed = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', stop)
      media.removeEventListener('change', preference)
    }
  }, [render])

  useEffect(() => {
    if (!playing) return
    const track = audio.current
    let frame,
      previous = performance.now(),
      lastUpdate = 0
    // The picture has its own clock, so a blocked or missing audio file cannot stall playback.
    const tick = (now) => {
      const next = Math.min(reel.duration, clock.current + Math.max(0, now - previous) / 1000)
      clock.current = next
      previous = now
      if (track.readyState && !track.paused && !track.seeking && Math.abs(track.currentTime - next) > 0.18)
        track.currentTime = next
      render()
      if (next >= reel.duration) {
        setTime(reel.duration)
        setPlaying(false)
        return
      }
      if (now - lastUpdate > 64) {
        setTime(next)
        lastUpdate = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, render])

  useEffect(() => {
    const track = audio.current
    if (!playing || muted || silent) return
    track.currentTime = clock.current
    track.volume = 0.62
    let stopped = false
    track.play().catch(() => {
      if (!stopped) setSilent(true)
    })
    return () => {
      stopped = true
      track.pause()
    }
  }, [playing, muted, silent])

  function seek(value) {
    const next = Math.max(0, Math.min(value, reel.duration))
    clock.current = next
    if (audio.current.readyState) audio.current.currentTime = next
    if (next === reel.duration) setPlaying(false)
    setTime(next)
    render()
  }
  function toggle() {
    if (ended) seek(0)
    setPlaying((old) => !old)
  }
  function key(event) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (event.target.tagName === 'INPUT') return
      event.preventDefault()
      seek(clock.current + (event.key === 'ArrowLeft' ? -2 : 2))
    }
    if ((event.code === 'Space' && !event.target.closest('button')) || event.key.toLowerCase() === 'k') {
      event.preventDefault()
      toggle()
    }
    if (event.key.toLowerCase() === 'm' && !silent) setMuted((old) => !old)
  }
  const PlayIcon = ended ? RotateCcw : playing ? Pause : Play
  const playLabel = ended ? 'Replay showreel' : playing ? 'Pause showreel' : 'Resume showreel'
  return (
    <StudioDialog className="reel-dialog" label="studio showreel" onDismiss={onDismiss} onKeyDown={key}>
      <div className="reel-heading">
        <Mark />
        <span className="mono">
          {studio.name} / {reel.title}
        </span>
      </div>
      <audio
        ref={audio}
        preload="none"
        onError={(event) => {
          if (event.target === audio.current) setSilent(true)
        }}
      >
        {reel.soundtrack.map(([src, type]) => (
          <source key={src} src={src} type={type} />
        ))}
      </audio>
      <div className="film-frame" onClick={toggle}>
        <canvas ref={canvas} aria-label={images[scene.images[0]]} role="img" />
      </div>
      <div className="reel-controls">
        <input
          type="range"
          min={0}
          max={reel.duration}
          step={0.1}
          value={time}
          aria-label="Showreel position"
          aria-valuetext={`${timecode(time)} of ${timecode(reel.duration)}`}
          onChange={(e) => seek(+e.target.value)}
          style={{ '--played': `${(time / reel.duration) * 100}%` }}
        />
        <div className="reel-transport">
          <button
            autoFocus
            className="transport-button"
            aria-label={playLabel}
            title={playLabel}
            onClick={toggle}
          >
            <PlayIcon size={21} fill={ended ? 'none' : 'currentColor'} />
          </button>
          <span className="mono">
            {timecode(time)} <span>/ {timecode(reel.duration)}</span>
          </span>
          <Link to={scene.to} className="scene-link">
            {scene.name} <ArrowUpRight size={18} />
          </Link>
          {!silent && (
            <button
              type="button"
              className="sound-toggle"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? 'Enable soundtrack' : 'Mute soundtrack'}
            >
              {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
              <span>Sound {muted ? 'off' : 'on'}</span>
            </button>
          )}
        </div>
      </div>
    </StudioDialog>
  )
}
