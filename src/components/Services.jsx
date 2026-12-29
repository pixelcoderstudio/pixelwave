import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { services } from '../data/services'
import { capabilities } from '../data/site'
import { two } from '../utils/format'
import { Art, SectionHeader, TextLink, Title, Label } from './UI'

export function ServiceItem({ service, index, select, active }) {
  return (
    <Link
      to={`/services/${service.slug}`}
      className={`service-link ${active ? 'selected-service' : ''}`}
      onFocus={select}
      onMouseEnter={select}
    >
      <span className="mono">{two(index + 1)}</span>
      <h3>{service.name}</h3>
      <ArrowUpRight size={33} strokeWidth={1.45} />
    </Link>
  )
}

export function ServicesIndex({ full = false, except }) {
  const items = services.filter((item) => item.slug !== except)
  const [active, setActive] = useState(0)
  return (
    <section className="night">
      <div className={`wrap ${full ? 'section-end' : 'section'}`}>
        {full ? (
          <h2 className="sr-only">All disciplines</h2>
        ) : (
          <SectionHeader
            title={except ? 'Related services' : 'Creative services'}
            label={except ? 'More to explore' : 'What we do'}
            link="All Services"
            to="/services"
          />
        )}
        <div className="services-index">
          <div className="service-visual" key={items[active].slug}>
            <Art name={items[active].image} />
            <p>{items[active].summary}</p>
          </div>
          <div>
            {items.map((item, i) => (
              <ServiceItem
                key={item.slug}
                service={item}
                index={services.indexOf(item)}
                select={() => setActive(i)}
                active={i === active}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Capabilities({
  items = capabilities,
  label = 'Studio expertise',
  title = 'Capabilities',
  link = true,
}) {
  return (
    <section className="wrap section split-block">
      <div>
        <Label>{label}</Label>
        <Title as="h2">{title}</Title>
        {link && (
          <TextLink to="/process" className="mt-7">
            Explore Our Process
          </TextLink>
        )}
      </div>
      <ul className="capability-list">
        {items.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </section>
  )
}
