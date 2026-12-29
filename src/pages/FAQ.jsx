import { pages } from '../data/pages'
import { useState } from 'react'
import { FAQAccordion } from '../components/FAQAccordion'
import { EmptyResults, Page, PageHeader, SearchBox, TextLink } from '../components/UI'
import { faqs } from '../data/faq'
import { matches, two } from '../utils/format'

export function FAQ() {
  const [query, setQuery] = useState('')
  const groups = faqs
    .map(({ name, items }) => ({ name, items: items.filter(([q, a]) => matches(query, name, q, a)) }))
    .filter((group) => group.items.length)
  return (
    <Page {...pages.faq.meta}>
      <PageHeader {...pages.faq.heading} className="lilac">
        <SearchBox value={query} onChange={setQuery} placeholder="Search questions" />
      </PageHeader>
      <div className="wrap faq-groups section">
        <aside>
          <p className="mono muted mb-5">Topics</p>
          <nav aria-label="FAQ topics">
            {groups.map((group) => (
              <a key={group.name} href={`#${group.name.replaceAll(' ', '-')}`}>
                {group.name}
              </a>
            ))}
          </nav>
        </aside>
        <div>
          {!groups.length && <EmptyResults onReset={() => setQuery('')} />}
          {groups.map(({ name, items }) => (
            <section key={name} id={name.replaceAll(' ', '-')}>
              <h2 className="subhead">
                <span className="mono">{two(faqs.findIndex((x) => x.name === name) + 1)}</span>
                {name}
              </h2>
              <FAQAccordion items={items} />
            </section>
          ))}
          <section className="faq-more">
            <h2 className="subhead">Still curious?</h2>
            <TextLink to="/contact">Contact the Studio</TextLink>
          </section>
        </div>
      </div>
    </Page>
  )
}
