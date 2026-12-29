import { pages } from '../data/pages'
import { useParams } from 'react-router-dom'
import { projects } from '../data/projects'
import { services } from '../data/services'
import { two } from '../utils/format'
import { FAQAccordion } from '../components/FAQAccordion'
import { Capabilities, ServicesIndex } from '../components/Services'
import { SelectedWork } from '../components/Portfolio'
import {
  Art,
  Breadcrumbs,
  Button,
  FinalCTA,
  Label,
  NotFound,
  Page,
  PageHeader,
  SectionHeader,
  TextLink,
  Title,
} from '../components/UI'

export function Services() {
  return (
    <Page {...pages.services.meta} dark>
      <PageHeader {...pages.services.heading} dark />
      <ServicesIndex full />
      <Capabilities />
      <SelectedWork items={[projects[0], projects[2]]} title="In practice" compact />
      <FinalCTA />
    </Page>
  )
}

export function ServiceDetail() {
  const { slug } = useParams()
  const service = services.find((item) => item.slug === slug)
  if (!service) return <NotFound />
  const related = projects
    .filter((item) => item.services.includes(slug))
    .sort((a, b) => a.services.indexOf(slug) - b.services.indexOf(slug))
    .slice(0, 2)
  return (
    <Page title={service.name} dark image={service.image} description={service.description}>
      <header className={`service-hero night service-${slug}`} style={{ '--service-color': service.color }}>
        <Art eager name={service.image} />
        <div className="wrap relative enter">
          <Breadcrumbs
            label="Services"
            to="/services"
            title={`Discipline ${two(services.indexOf(service) + 1)}`}
          />
          <Title>{service.name}</Title>
          <p className="lead">{service.description}</p>
          <Button to={`/start-a-project?service=${slug}`}>Start a Project</Button>
        </div>
      </header>
      <section className="wrap section split-block">
        <Label>What we create</Label>
        <h2 className="statement">{service.outcome}</h2>
      </section>
      <div className="lilac" style={{ background: service.color }}>
        <Capabilities items={service.capabilities} label={service.name} link={false} />
      </div>
      <section className="section wrap rule-top">
        <SectionHeader label="How we work" title="Creative process" to="/process" link="Our Full Process" />
        <div className="three-steps">
          {service.steps.map(([title, text], i) => (
            <div key={title}>
              <span className="mono">{two(i + 1)}</span>
              <h3 className="subhead">{title}</h3>
              <p className="copy muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <SelectedWork items={related} label="In the portfolio" title="Related work" compact />
      <section className="wrap section split-block rule-top">
        <div>
          <Title as="h2">FAQs</Title>
          <TextLink className="mt-6" to="/faq">
            All Questions
          </TextLink>
        </div>
        <FAQAccordion items={service.faq} />
      </section>
      <ServicesIndex except={slug} />
      <FinalCTA />
    </Page>
  )
}
