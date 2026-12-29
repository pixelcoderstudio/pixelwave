import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigationType } from 'react-router-dom'
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Search,
  X,
} from 'lucide-react'
import { closing, images, studio } from '../data/site'
import { pages } from '../data/pages'
import { copyText, reduced, two } from '../utils/format'

export function Page({
  title,
  description = studio.description,
  image,
  dark = false,
  article = false,
  noIndex = false,
  children,
  className = '',
}) {
  const { pathname } = useLocation()
  const origin = import.meta.env.VITE_SITE_ORIGIN || window.location.origin
  const canonical = origin + pathname
  useLayoutEffect(() => {
    const full = title ? `${title} | ${studio.name}` : `${studio.name} | Independent Creative Studio`
    document.title = full
    document.querySelector('meta[name="description"]').content = description
    const meta = {
      title: full,
      type: article ? 'article' : 'website',
      description,
      url: canonical,
      site_name: studio.name,
      image: origin + (image ? `/art/${image}.webp` : studio.preview.path),
      'image:alt': image ? images[image] || full : studio.preview.alt,
    }
    for (const [key, content] of Object.entries(meta)) {
      document.querySelector(`meta[property="og:${key}"]`).content = content
      const card = document.querySelector(`meta[name="twitter:${key}"]`)
      if (card) card.content = content
    }
  }, [title, description, image, article, origin, canonical])
  return (
    <main id="main" tabIndex={-1} className={`${dark ? 'on-night' : 'on-day'} ${className}`}>
      {noIndex ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={canonical} />}
      {children}
    </main>
  )
}

export function ScrollToTop() {
  const location = useLocation()
  const navigation = useNavigationType()
  const previous = useRef(location)
  const positions = useRef(new Map())
  useLayoutEffect(() => {
    const original = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = original
    }
  }, [])
  useLayoutEffect(() => {
    const last = previous.current
    previous.current = location
    const anchor = location.hash && document.getElementById(location.hash.slice(1))
    const filtersOnly =
      location.pathname === last.pathname &&
      location.search !== last.search &&
      location.hash === last.hash &&
      navigation === 'REPLACE'
    const returnTo = navigation === 'POP' ? positions.current.get(location.key) : undefined
    if (anchor) {
      anchor.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' })
      anchor.focus({ preventScroll: true })
    } else if (!filtersOnly) {
      window.scrollTo({ top: returnTo || 0, behavior: 'instant' })
      // Leave the skip link first in the tab order on initial page load.
      if (last.key !== location.key) document.getElementById('main')?.focus({ preventScroll: true })
    }
    // Keep the reading position when returning from a detail page.
    const record = () => positions.current.set(location.key, window.scrollY)
    record()
    if (positions.current.size > 80) positions.current.delete(positions.current.keys().next().value)
    window.addEventListener('scroll', record, { passive: true })
    return () => window.removeEventListener('scroll', record)
  }, [location, navigation])
  return null
}

export function Art({ name, alt, className = '', eager = false, full = false, thumbnail = false, ...props }) {
  const [useFull, setUseFull] = useState(null)
  const small = !full && !/^(team|client)-/.test(name) && name !== useFull
  const [failed, setFailed] = useState(null)
  const description = alt ?? images[name] ?? ''
  if (name === failed)
    return (
      <span className={`art art-fallback ${className}`} role="img" aria-label={description || studio.name}>
        <Mark />
      </span>
    )
  return (
    <picture className={`art ${className}`}>
      {small && <source media={thumbnail ? 'all' : '(max-width: 650px)'} srcSet={`/art/${name}-sm.webp`} />}
      <img
        src={`/art/${name}.webp`}
        alt={description}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
        onError={(e) => {
          if (small && e.currentTarget.currentSrc.endsWith('-sm.webp')) setUseFull(name)
          else setFailed(name)
        }}
        {...props}
      />
    </picture>
  )
}

export function Mark({ className = '' }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 52 36" fill="currentColor">
      <g transform="translate(8 0) skewX(-18)">
        <path d="M1 12h7v16H1z" />
        <path d="M10 2h7v25h-7z" />
        <path d="M19 8h7v26h-7z" />
        <path d="M28 3h7v25h-7z" />
        <path d="M37 8h7v15h-7z" />
      </g>
    </svg>
  )
}

export function Logo() {
  return (
    <Link to="/" className="wordmark" aria-label={`${studio.name} home`}>
      <Mark />
      <span>{studio.name}</span>
      <sup>&reg;</sup>
    </Link>
  )
}

export function Button({
  to,
  children,
  variant = 'accent',
  icon: Icon = ArrowUpRight,
  className = '',
  ...props
}) {
  const Tag = to ? Link : 'button'
  return (
    <Tag {...(to ? { to } : { type: 'button' })} className={`btn btn-${variant} ${className}`} {...props}>
      {children}
      {Icon && <Icon size={19} strokeWidth={1.9} />}
    </Tag>
  )
}

export function TextLink({ to, children, className = '', ...props }) {
  return (
    <Link to={to} className={`text-link ${className}`} {...props}>
      {children}
      <ArrowUpRight size={18} />
    </Link>
  )
}

export function SocialLinks({ items = studio.socials }) {
  return (
    <div className="social-links flex flex-wrap gap-x-6 gap-y-3">
      {items.map(([label, url]) => (
        <a className="inline-flex items-center gap-1" href={url} target="_blank" rel="noreferrer" key={label}>
          {label}
          <ArrowUpRight size={15} />
        </a>
      ))}
    </div>
  )
}

export function Availability() {
  return (
    <p className="mono availability">
      <i />
      {studio.availability}
    </p>
  )
}

export function Label({ children, className = '' }) {
  return (
    <div className={`eyebrow mono ${className}`}>
      <Mark />
      {children}
    </div>
  )
}

export function Title({ as: Tag = 'h1', children, dot = true, className = '' }) {
  return (
    <Tag className={`title ${className}`}>
      {children}
      {dot && <span className="period">.</span>}
    </Tag>
  )
}

export function SectionHeader({ label, title, link, to, children, className = '' }) {
  return (
    <div className={`section-heading ${className}`}>
      <div>
        {label && <Label>{label}</Label>}
        <Title as="h2">{title}</Title>
      </div>
      {to && <TextLink to={to}>{link}</TextLink>}
      {children}
    </div>
  )
}

export function PageHeader({ label, title, intro, children, dark, className = '' }) {
  return (
    <header className={`page-heading ${dark ? 'night' : ''} ${className}`}>
      <div className="wrap">
        <Label>{label}</Label>
        <div className="page-heading-row">
          <Title>{title}</Title>
          {(intro || children) && (
            <div className="page-aside">
              {intro && <p className="lead">{intro}</p>}
              {children}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export function Breadcrumbs({ to, label, title }) {
  return (
    <nav aria-label="Breadcrumb" className="crumbs mono flex items-center gap-2">
      <Link to={to}>{label}</Link>
      <ChevronRight size={14} />
      <span aria-current="page">{title}</span>
    </nav>
  )
}

export function FinalCTA() {
  return (
    <section className="closing night">
      <Art name="flux" />
      <div className="wrap relative">
        <Title as="h2" dot={false}>
          {closing.title}
        </Title>
        <p className="lead">{closing.description}</p>
        <div className="actions">
          <Button to="/start-a-project">Start a Project</Button>
          <Button variant="outline" to="/contact">
            Contact the Studio
          </Button>
        </div>
      </div>
    </section>
  )
}

export function SliderControls({ index, count, onChange, label = 'slide' }) {
  return (
    <div className="slider-controls flex items-center">
      <div className="slider-progress mono flex items-center" aria-hidden="true">
        <span>{two(index + 1)}</span>
        <span className="track">
          <i style={{ transform: `translateX(${index * 100}%)`, width: `${100 / count}%` }} />
        </span>
        <span>{two(count)}</span>
      </div>
      <span className="sr-only" role="status">
        {label} {index + 1} of {count}
      </span>
      <button
        className="circle"
        aria-label={`Previous ${label}`}
        onClick={() => onChange((index + count - 1) % count)}
      >
        <ArrowLeft />
      </button>
      <button className="circle" aria-label={`Next ${label}`} onClick={() => onChange((index + 1) % count)}>
        <ArrowRight />
      </button>
    </div>
  )
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search-field">
      <Search size={19} />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')}>
          <X size={18} />
        </button>
      )}
    </div>
  )
}

export function Select({ label, value, onChange, options, className = '' }) {
  return (
    <label className={`select-field ${className}`}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((item) => {
          const [key, caption] = Array.isArray(item) ? item : [item, item]
          return (
            <option key={key} value={key}>
              {caption}
            </option>
          )
        })}
      </select>
      <ChevronDown size={16} />
    </label>
  )
}

export function EmptyResults({ onReset, children = 'No matches this time.' }) {
  return (
    <div className="empty-results">
      <h3 className="subhead">{children}</h3>
      <Button variant="outline" onClick={onReset}>
        Clear filters
      </Button>
    </div>
  )
}

export function CopyButton({ text, children, className = '', label }) {
  const [status, setStatus] = useState('')
  const id = useId()
  useEffect(() => {
    if (!status) return
    const timeout = setTimeout(() => setStatus(''), 2600)
    return () => clearTimeout(timeout)
  }, [status])
  return (
    <button
      type="button"
      className={`copy-button ${className}`}
      aria-label={label}
      aria-describedby={id}
      onClick={async () => {
        if (await copyText(text)) setStatus('Copied!')
        else window.prompt('Copy this text:', text)
      }}
    >
      {children}
      {status ? <Check size={17} /> : <Copy size={17} />}
      <span className="copy-status" id={id} role="status">
        {status}
      </span>
    </button>
  )
}

export function NotFound() {
  return (
    <Page dark noIndex {...pages.notFound.meta}>
      <section className="lost night">
        <Art name="flux" eager />
        <div className="wrap relative">
          <Label>Page not found</Label>
          <Title>404</Title>
          <p className="lead">{pages.notFound.intro}</p>
          <div className="actions">
            <Button to="/">Back to Home</Button>
            <Button to="/work" variant="outline">
              Explore Our Work
            </Button>
          </div>
        </div>
      </section>
    </Page>
  )
}
