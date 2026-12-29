import { pages } from '../data/pages'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Images } from 'lucide-react'
import { demoWork, projects, projectBySlug } from '../data/projects'
import {
  Breadcrumbs,
  CopyButton,
  EmptyResults,
  Label,
  NotFound,
  Page,
  PageHeader,
  TextLink,
  Title,
} from '../components/UI'
import { PortfolioFilters, PortfolioGrid } from '../components/Portfolio'
import { ArtViewer, GalleryImage } from '../components/ArtViewer'
import { SaveProject, useShortlist } from '../components/SaveProject'
import { useArchiveFilters } from '../hooks/useArchiveFilters'
import { paletteOf } from '../data/playground'
import { matches, rotate } from '../utils/format'

const initialFilters = {
  query: '',
  category: 'All categories',
  industry: 'All industries',
  year: 'Newest first',
  featured: false,
  list: false,
  saved: false,
}

export function Work() {
  const [filters, set, reset] = useArchiveFilters(initialFilters)
  const { projects: savedProjects } = useShortlist()
  const results = projects
    .filter(
      (p) =>
        (!filters.saved || savedProjects.includes(p)) &&
        (!filters.featured || p.featured) &&
        (filters.category === initialFilters.category || p.serviceNames.includes(filters.category)) &&
        (filters.industry === initialFilters.industry || p.industry === filters.industry) &&
        matches(filters.query, p.title, p.client, p.year, p.type, p.industry, p.description, p.serviceNames),
    )
    .sort((a, b) => (filters.year === initialFilters.year ? b.year - a.year : a.year - b.year))
  return (
    <Page {...pages.work.meta}>
      <PageHeader {...pages.work.heading} className="work-heading" />
      <section className="wrap section-end" aria-label="Portfolio">
        <PortfolioFilters
          filters={filters}
          set={set}
          count={results.length}
          savedCount={savedProjects.length}
        />
        {filters.saved && savedProjects.length > 0 && (
          <div className="selection-note">
            <p>Saved on this device. Choose which projects to include in your brief.</p>
            <TextLink to="/start-a-project">Start a Project</TextLink>
          </div>
        )}
        {results.length ? (
          <>
            <h2 className="sr-only">Project results</h2>
            <PortfolioGrid items={results} list={filters.list} prioritize />
          </>
        ) : (
          <EmptyResults onReset={reset}>
            {filters.saved && !savedProjects.length
              ? 'Use the bookmark on a project to save it here.'
              : undefined}
          </EmptyResults>
        )}
        <p className="demo-note">{demoWork}</p>
      </section>
    </Page>
  )
}

export function CaseStudyHero({ project: p, open }) {
  return (
    <header className="case-heading">
      <div className="wrap">
        <div className="case-headline-tools">
          <Breadcrumbs label="All projects" to="/work" title="Concept study" />
          <div className="case-actions">
            <button
              type="button"
              onClick={() => open(p.cover)}
              aria-label="Open project gallery"
              aria-haspopup="dialog"
            >
              <Images size={19} />
              <span>View gallery</span>
            </button>
            <SaveProject project={p} />
          </div>
        </div>
        <div className="page-heading-row enter">
          <Title>{p.title}</Title>
          <p className="lead page-aside">{p.description}</p>
        </div>
        <dl>
          {[
            ['Client', p.client],
            ['Industry', p.industry],
            ['Year', p.year],
            ['Project', p.type],
            [
              'Services',
              p.serviceNames.map((s, i) => (
                <Link key={s} to={`/services/${p.services[i]}`}>
                  {s}
                </Link>
              )),
            ],
          ].map(([name, value]) => (
            <div key={name}>
              <dt className="mono muted">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <GalleryImage className="case-cover" name={p.cover} open={open} eager />
    </header>
  )
}

function BrandPlate({ project: p }) {
  return (
    <figure style={{ backgroundColor: p.color, color: p.ink }} className={`brand-plate plate-${p.slug}`}>
      <div className="flex justify-between mono">
        <span>{p.client}</span>
        <span>{p.year}</span>
      </div>
      <strong>{p.word}</strong>
      <div className="plate-key mono">
        <span>{p.color}</span>
        <i />
        <span>{p.ink}</span>
      </div>
    </figure>
  )
}

function PaletteStudy({ project }) {
  return (
    <div className="case-palette">
      <div className="flex items-center justify-between gap-3">
        <h3 className="mono">Color palette</h3>
        <TextLink to={`/playground?inspired=${project.slug}`}>Remix this palette</TextLink>
      </div>
      <div className="swatch-strip" role="group" aria-label="Copy a color">
        {paletteOf(project).map((color, index) => (
          <CopyButton
            key={index}
            text={color.toUpperCase()}
            className="brand-swatch"
            label={`Copy ${color.toUpperCase()}`}
          >
            <i style={{ backgroundColor: color }} />
            <span className="mono">{color}</span>
          </CopyButton>
        ))}
      </div>
    </div>
  )
}

export function CaseStudyGallery({ project: p, open }) {
  const [second, third] = p.gallery
  const { projects: saved } = useShortlist()
  return (
    <article className="case-story wrap">
      <section className="case-brief section">
        <div>
          <Label>The challenge</Label>
          <h2 className="statement">{p.challenge}</h2>
        </div>
        <div>
          <h3 className="subhead">The concept</h3>
          <p className="lead">{p.concept}</p>
        </div>
      </section>
      <div className="case-pair">
        <BrandPlate project={p} />
        <GalleryImage name={second || p.cover} open={open} className={second ? '' : 'case-macro'} />
      </div>
      <section className="case-direction section">
        <h2 className="sr-only">Behind the work</h2>
        <div>
          <h3 className="subhead">Design direction</h3>
          <p className="lead">{p.design}</p>
        </div>
        <div>
          <h3 className="subhead">Execution</h3>
          <p className="lead">{p.execution}</p>
        </div>
        <PaletteStudy project={p} />
      </section>
      {third && <GalleryImage className="case-extra" name={third} open={open} />}
      {p.campaign && <GalleryImage className="case-campaign" name={p.campaign} open={open} />}
      <section className="case-outcome section">
        <Label>Final presentation</Label>
        <h2 className="statement">{p.outcome}</h2>
        <p className="demo-note">Fictional client and concept outcome. Not commissioned work.</p>
        <div className="case-cta">
          <TextLink to="/start-a-project">Start a Project</TextLink>
          {saved.length > 0 && <TextLink to="/work?saved=1">View saved work ({saved.length})</TextLink>}
        </div>
      </section>
    </article>
  )
}

export function CaseStudy() {
  const p = projectBySlug(useParams().slug)
  const [opened, setOpened] = useState(null)
  if (!p) return <NotFound />
  const index = projects.indexOf(p)
  const previous = rotate(projects, index, -1),
    next = rotate(projects, index, 1)
  return (
    <Page title={`${p.title} for ${p.client}`} image={p.cover} description={p.description}>
      <CaseStudyHero project={p} open={setOpened} />
      <CaseStudyGallery project={p} open={setOpened} />
      {opened && <ArtViewer project={p} start={opened} close={() => setOpened(null)} />}
      <nav className="case-nav night" aria-label="Case studies">
        <div className="wrap">
          <Link to={`/work/${previous.slug}`}>
            <span className="mono">
              <ArrowLeft size={18} /> Previous project
            </span>
            <span className="subhead">{previous.title}</span>
          </Link>
          <Link to="/work" className="text-link">
            Back to all projects
          </Link>
          <Link to={`/work/${next.slug}`}>
            <span className="mono">
              Next project <ArrowRight size={18} />
            </span>
            <span className="subhead">{next.title}</span>
          </Link>
        </div>
      </nav>
    </Page>
  )
}
