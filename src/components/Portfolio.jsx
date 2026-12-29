import { Link } from 'react-router-dom'
import { ArrowUpRight, Bookmark, LayoutGrid, List, Star } from 'lucide-react'
import { Art, SearchBox, Select, SectionHeader } from './UI'
import { SaveProject } from './SaveProject'
import { projects, selected, demoWork } from '../data/projects'
import { services } from '../data/services'

export function ProjectCard({ project, eager, compact = false }) {
  const { title, client, cover, serviceNames, slug, description, year, industry, type, gallery } = project
  return (
    <article className="project-unit">
      <Link to={`/work/${slug}`} className="project-link" aria-label={`View Project: ${title} for ${client}`}>
        <div className="work-art zoom-in">
          <Art name={cover} eager={eager} />
          {(gallery[0] || project.campaign) && !compact && (
            <Art name={gallery[0] || project.campaign} thumbnail className="work-alt" alt="" />
          )}
          <span className="view-project">
            View Project <ArrowUpRight size={19} />
          </span>
        </div>
        <div className="work-caption">
          <div className="work-title">
            <h3 className="subhead">{title}</h3>
            <span className="mono">{year}</span>
          </div>
          <div className="work-client">
            <span>{client}</span> <span>/</span> {industry}
          </div>
          <p className="work-intro">{description}</p>
          <p className="work-service muted">{serviceNames.join(' / ')}</p>
          <span className="work-category">{type}</span>
          <span className="mobile-view">
            View Project <ArrowUpRight size={17} />
          </span>
        </div>
      </Link>
      <SaveProject project={project} compact />
    </article>
  )
}

export function PortfolioGrid({ items, list, compact, stagger = false, prioritize = false }) {
  return (
    <div
      className={`${list ? 'work-list' : 'work-grid'} ${stagger ? 'stagger' : ''} ${compact ? 'work-compact' : ''}`}
    >
      {items.map((p, i) => (
        <ProjectCard key={p.slug} project={p} eager={prioritize && i === 0} compact={compact} />
      ))}
    </div>
  )
}

export function PortfolioFilters({ filters, set, count, savedCount }) {
  const { query, category, industry, year, featured, list, saved } = filters
  return (
    <div className="portfolio-tools">
      <div className="work-filters">
        <SearchBox value={query} onChange={set('query')} placeholder="Search projects" />
        <Select
          label="Filter by category"
          value={category}
          onChange={set('category')}
          options={['All categories', ...services.map((s) => s.name)]}
        />
        <Select
          label="Filter by industry"
          value={industry}
          onChange={set('industry')}
          options={['All industries', ...new Set(projects.map((p) => p.industry).sort())]}
        />
        <Select
          label="Sort by year"
          value={year}
          onChange={set('year')}
          options={['Newest first', 'Oldest first']}
        />
        <button
          className="featured-switch"
          onClick={() => set('featured')(!featured)}
          aria-pressed={featured}
        >
          <Star size={17} fill={featured ? 'currentColor' : 'none'} /> Featured
        </button>
      </div>
      <div className="results-row flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 sm:gap-8">
          <span role="status" className="mono">
            {count} {count === 1 ? 'Project' : 'Projects'}
          </span>
          <button className="saved-toggle" aria-pressed={saved} onClick={() => set('saved')(!saved)}>
            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
            Saved ({savedCount})
          </button>
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Portfolio view">
          <button
            type="button"
            title="Grid view"
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => set('list')(false)}
          >
            <LayoutGrid size={20} />
          </button>
          <button
            type="button"
            title="List view"
            aria-label="List view"
            aria-pressed={list}
            onClick={() => set('list')(true)}
          >
            <List size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function SelectedWork({
  items = selected,
  title = 'Selected work',
  label = 'Concept portfolio',
  compact = false,
}) {
  return (
    <section className={`wrap section ${compact ? '' : 'rule-top'}`}>
      <SectionHeader label={label} title={title} to="/work" link="View All Work" />
      <PortfolioGrid items={items} compact={compact} stagger={!compact} />
      <p className="demo-note">{demoWork}</p>
    </section>
  )
}
