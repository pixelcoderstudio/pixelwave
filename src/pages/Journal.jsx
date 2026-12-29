import { pages } from '../data/pages'
import { useArchiveFilters } from '../hooks/useArchiveFilters'
import { Link, useParams } from 'react-router-dom'
import { articles } from '../data/articles'
import { team } from '../data/studio'
import { matches } from '../utils/format'
import { ReadingGuide } from '../components/ReadingGuide'
import { ArticleCard, ArticleFilters, ArticleInfo, JournalPreview } from '../components/Journal'
import { Art, Breadcrumbs, EmptyResults, Label, NotFound, Page, TextLink, Title } from '../components/UI'
import { NewsletterForm } from '../components/Footer'

function Author({ author }) {
  return (
    <Link to={`/team/${author.slug}`} className="author">
      <Art name={author.image} alt={`Portrait of ${author.name}`} />
      <div>
        <strong>{author.name}</strong>
        <span>{author.role}</span>
      </div>
    </Link>
  )
}

const journalFilters = { query: '', category: 'All categories', sort: 'Newest first' }
export function Journal() {
  const [filters, set, clear] = useArchiveFilters(journalFilters)
  const { query, category, sort } = filters
  const featured = articles[0]
  const author = team.find((item) => item.slug === featured.author)
  const showFeature = !query.trim() && category === 'All categories' && sort === 'Newest first'
  const results = articles
    .filter(
      (item) =>
        (category === 'All categories' || item.category === category) &&
        matches(
          query,
          item.title,
          item.category,
          item.intro,
          item.author.replace('-', ' '),
          item.chapters.flat(),
        ) &&
        !(showFeature && item === featured),
    )
    .sort((a, b) =>
      sort === 'Title A-Z'
        ? a.title.localeCompare(b.title)
        : sort === 'Newest first'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date),
    )
  return (
    <Page {...pages.journal.meta} image={featured.image}>
      <header className="wrap journal-heading">
        <Title>Journal</Title>
        <p className="lead">{pages.journal.intro}</p>
      </header>
      {showFeature && (
        <section className="wrap feature-story">
          <Link className="feature-art" to={`/journal/${featured.slug}`}>
            <Art name={featured.image} eager className="zoom-in" />
          </Link>
          <div>
            <Label>Featured article</Label>
            <h2>
              <Link to={`/journal/${featured.slug}`}>{featured.title}</Link>
            </h2>
            <ArticleInfo article={featured} />
            <Author author={author} />
            <TextLink to={`/journal/${featured.slug}`}>Read Article</TextLink>
          </div>
        </section>
      )}
      <section className="journal-index wrap section-end">
        <h2 className="sr-only">Article archive</h2>
        <ArticleFilters
          {...filters}
          setQuery={set('query')}
          setCategory={set('category')}
          setSort={set('sort')}
        />
        <p className="mono muted my-7" role="status">
          {showFeature
            ? 'More from the studio'
            : `${results.length} ${results.length === 1 ? 'article' : 'articles'}`}
        </p>
        {results.length ? (
          <div className="article-grid">
            {results.map((item) => (
              <ArticleCard key={item.slug} article={item} />
            ))}
          </div>
        ) : (
          <EmptyResults onReset={clear} />
        )}
      </section>
      <div className="lilac">
        <div className="wrap section journal-news">
          <Title as="h2">Stay in the loop</Title>
          <NewsletterForm />
        </div>
      </div>
    </Page>
  )
}

export function ArticleDetail() {
  const { slug } = useParams()
  const item = articles.find((a) => a.slug === slug)
  if (!item) return <NotFound />
  const author = team.find((p) => p.slug === item.author)
  return (
    <Page title={item.title} description={item.intro} image={item.image} article>
      <article className="article-detail wrap">
        <header>
          <Breadcrumbs label="Journal" to="/journal" title={item.category} />
          <h1 className="enter">{item.title}</h1>
          <div className="article-byline">
            <Author author={author} />
            <ArticleInfo article={item} />
          </div>
        </header>
        <Art className="article-cover" name={item.image} eager />
        <div className="article-body section">
          <ReadingGuide chapters={item.chapters} />
          <div>
            <p className="article-intro">{item.intro}</p>
            {item.chapters.map(([heading, ...paragraphs], i) => (
              <section key={heading} id={`chapter-${i + 1}`} tabIndex={-1}>
                <h2 className="subhead">{heading}</h2>
                {paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {item.figure?.after === i + 1 && (
                  <figure className="article-figure">
                    <Art name={item.figure.image} />
                    <figcaption>{item.figure.caption}</figcaption>
                    {item.figure.project && (
                      <TextLink to={`/work/${item.figure.project}`}>View Project</TextLink>
                    )}
                    {item.figure.experiment && (
                      <TextLink to={`/experiments/${item.figure.experiment}`}>Explore Experiment</TextLink>
                    )}
                  </figure>
                )}
              </section>
            ))}
            <div className="rule-top mt-16 pt-10">
              <Author author={author} />
              <p className="muted mt-4">{author.bio}</p>
            </div>
          </div>
        </div>
      </article>
      <JournalPreview current={item} />
    </Page>
  )
}
