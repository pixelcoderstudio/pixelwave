import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { articles } from '../data/articles'
import { dateLabel } from '../utils/format'
import { Art, SearchBox, SectionHeader, Select } from './UI'

export function ArticleInfo({ article }) {
  return (
    <div className="article-info mono">
      <span>{article.category}</span>
      <time dateTime={article.date}>{dateLabel(article.date)}</time>
      <span>{article.minutes} min read</span>
    </div>
  )
}

export function ArticleCard({ article }) {
  return (
    <Link
      className="article-link"
      to={`/journal/${article.slug}`}
      aria-label={`Read Article: ${article.title}`}
    >
      <Art name={article.image} className="zoom-in" />
      <ArticleInfo article={article} />
      <h3 className="subhead">{article.title}</h3>
      <span className="article-read">
        Read Article
        <ArrowUpRight size={17} className="arrow" />
      </span>
    </Link>
  )
}

export function ArticleFilters({ query, setQuery, category, setCategory, sort, setSort }) {
  return (
    <div className="article-filters">
      <SearchBox value={query} onChange={setQuery} placeholder="Search articles" />
      <Select
        label="Article category"
        value={category}
        onChange={setCategory}
        options={['All categories', ...new Set(articles.map((item) => item.category))]}
      />
      <Select
        label="Sort articles"
        value={sort}
        onChange={setSort}
        options={['Newest first', 'Oldest first', 'Title A-Z']}
      />
    </div>
  )
}

export function JournalPreview({ current }) {
  const other = articles.filter((item) => item !== current)
  const items = current
    ? [
        ...other.filter((a) => a.category === current.category),
        ...other.filter((a) => a.category !== current.category),
      ]
    : other
  return (
    <section className={`wrap section ${current ? 'rule-top' : ''}`}>
      <SectionHeader
        label={current ? 'Keep reading' : 'Studio insights'}
        title={current ? 'Related articles' : 'Journal'}
        link="View Journal"
        to="/journal"
      />
      <div className="article-grid">
        {items.slice(0, 3).map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  )
}
