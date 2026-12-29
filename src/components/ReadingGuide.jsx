import { useEffect, useRef, useState } from 'react'
import { CopyButton } from './UI'
import { two } from '../utils/format'

export function ReadingGuide({ chapters }) {
  const [chapter, setChapter] = useState(-1)
  const line = useRef(null)
  useEffect(() => {
    const sections = chapters.map((_, i) => document.getElementById(`chapter-${i + 1}`))
    let frame
    const measure = () => {
      const bounds = sections.map((section) => section.getBoundingClientRect())
      const focus = innerHeight * 0.32
      const selected = bounds.findLastIndex((rect) => rect.top < focus)
      setChapter(selected)
      const start = bounds[0].top
      const finish = bounds.at(-1).bottom
      const t = (innerHeight * 0.8 - start) / (finish - start)
      line.current.style.transform = `scaleX(${Math.max(0, Math.min(1, t))})`
      frame = null
    }
    const schedule = () => {
      frame ??= requestAnimationFrame(measure)
    }
    measure()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [chapters])
  return (
    <aside>
      <div ref={line} aria-hidden="true" className="reading-progress" />
      <h2 className="mono">Table of contents</h2>
      <nav aria-label="Table of contents">
        {chapters.map(([name], i) => (
          <a key={name} href={`#chapter-${i + 1}`} aria-current={chapter === i ? 'location' : undefined}>
            <span className="mono">{two(i + 1)}</span>
            {name}
          </a>
        ))}
      </nav>
      <CopyButton text={window.location.origin + window.location.pathname} className="mt-8">
        Share link
      </CopyButton>
    </aside>
  )
}
