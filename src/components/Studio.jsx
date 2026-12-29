import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { statistics } from '../data/site'
import { team, testimonials, demoStories } from '../data/studio'
import { projectBySlug } from '../data/projects'
import { reduced } from '../utils/format'
import { Art, Label, SectionHeader, SliderControls, TextLink } from './UI'

export function StatsCounter() {
  const target = useRef(null)
  const [progress, setProgress] = useState(1)
  useEffect(() => {
    if (reduced() || !('IntersectionObserver' in window)) return
    let handle
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        function tick(time) {
          const ratio = Math.min(Math.max(0, time - start) / 1150, 1)
          setProgress(1 - Math.pow(1 - ratio, 3))
          if (ratio < 1) handle = requestAnimationFrame(tick)
        }
        handle = requestAnimationFrame(tick)
      },
      { threshold: 0 },
    )
    observer.observe(target.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(handle)
    }
  }, [])
  return (
    <section className="stats wrap section" ref={target}>
      <h2 className="sr-only">Studio statistics</h2>
      <dl>
        {statistics.map(([num, end, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span className="sr-only">
                {num}
                {end}
              </span>
              <span aria-hidden="true">
                {Math.round(progress * num)}
                <em>{end}</em>
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function TeamCard({ person }) {
  return (
    <Link to={`/team/${person.slug}`} className="team-card">
      <Art name={person.image} alt={`Studio portrait of ${person.name}`} className="zoom-in" />
      <h3 className="subhead flex justify-between items-center">
        {person.name}
        <ArrowUpRight className="arrow" size={24} />
      </h3>
      <p className="muted">{person.role}</p>
    </Link>
  )
}

export function TeamGrid({ preview = false }) {
  return (
    <section className={`wrap ${preview ? 'section rule-top' : 'section-end'}`}>
      {preview ? (
        <SectionHeader label="Our people" title="Studio team" to="/team" link="Meet the Team" />
      ) : (
        <h2 className="sr-only">Team directory</h2>
      )}
      <div className="team-grid">
        {(preview ? team.slice(0, 3) : team).map((person) => (
          <TeamCard person={person} key={person.slug} />
        ))}
        {!preview && (
          <div className="team-invite">
            <h3 className="statement">Room for one more?</h3>
            <TextLink to="/careers">Explore Careers</TextLink>
          </div>
        )}
      </div>
    </section>
  )
}

export function StoryByline({ story }) {
  const project = projectBySlug(story.project)
  return (
    <div className="story-byline">
      <Art name={story.image} alt={`Portrait of ${story.name}`} />
      <p>
        <strong>{story.name}</strong>
        <span>
          {story.role}, {project.client}
        </span>
      </p>
    </div>
  )
}

export function TestimonialSlider({ featured = false }) {
  const [index, setIndex] = useState(0)
  const touch = useRef(null)
  const story = testimonials[index]
  const project = projectBySlug(story.project)
  return (
    <section className="story-section lilac" aria-label="Client stories" aria-roledescription="carousel">
      <div className="wrap section">
        <div className="stories-top">
          <Label>{featured ? 'Featured client story' : 'Client stories'}</Label>
          {!featured && <TextLink to="/client-stories">All Stories</TextLink>}
        </div>
        <div
          className="stories-main enter"
          key={story.name}
          aria-live="polite"
          onTouchStart={(e) => {
            touch.current = e.touches[0]
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return
            const end = e.changedTouches[0]
            const dx = end.clientX - touch.current.clientX
            if (Math.abs(dx) > 65 && Math.abs(end.clientY - touch.current.clientY) < 45)
              setIndex((index + testimonials.length - Math.sign(dx)) % testimonials.length)
            touch.current = null
          }}
        >
          <div>
            <Art name={story.image} alt={`Portrait of ${story.name}`} />
          </div>
          <div>
            <blockquote>&ldquo;{story.quote}&rdquo;</blockquote>
            <p className="story-name">
              <strong>{story.name}</strong>
              <span>
                {story.role}, {project.client}
              </span>
            </p>
            <TextLink to={`/work/${project.slug}`}>
              {project.title} / {story.service}
            </TextLink>
          </div>
        </div>
        <div className="stories-foot">
          <p className="demo-note">{demoStories}</p>
          <SliderControls index={index} count={testimonials.length} label="testimonial" onChange={setIndex} />
        </div>
      </div>
    </section>
  )
}
