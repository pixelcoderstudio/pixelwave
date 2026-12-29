import { Link, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { jobs, culture } from '../data/careers'
import { two } from '../utils/format'
import { ApplicationForm } from '../components/Forms'
import { Art, Breadcrumbs, Label, NotFound, Page, SectionHeader, TextLink, Title } from '../components/UI'

export function Careers() {
  return (
    <Page title="Careers" image="studio" description={culture.intro}>
      <header className="careers-intro">
        <div className="wrap page-heading">
          <Label>Careers at PixelWave</Label>
          <div className="page-heading-row enter">
            <Title>Join the studio</Title>
            <div className="page-aside">
              <p className="lead">{culture.intro}</p>
              <a href="#open-roles" className="text-link">
                Open Roles ({jobs.length})<ArrowDown size={18} />
              </a>
            </div>
          </div>
        </div>
        <Art name="studio" eager />
      </header>
      <section className="wrap section split-block">
        <div>
          <Label>Studio culture</Label>
          <Title as="h2">Life here</Title>
        </div>
        <div>
          <h3 className="subhead">How we work</h3>
          <p className="lead mt-5 mb-12">{culture.philosophy}</p>
          <h3 className="subhead">The environment</h3>
          <p className="lead mt-5">{culture.environment}</p>
          <TextLink to="/team" className="mt-8">
            Meet the Team
          </TextLink>
        </div>
      </section>
      <section className="night">
        <div className="section wrap">
          <SectionHeader title="Benefits" label="Working together" />
          <div className="benefits">
            {culture.benefits.map(([benefit, text], i) => (
              <div key={benefit}>
                <span className="mono">{two(i + 1)}</span>
                <h3 className="subhead">{benefit}</h3>
                <p className="copy muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="open-roles" className="wrap section" tabIndex={-1}>
        <SectionHeader label="Opportunities" title="Open roles" />
        {jobs.map((job) => (
          <Link to={`/careers/${job.slug}`} key={job.slug} className="job-link">
            <h3 className="subhead">{job.title}</h3>
            <p>{job.location}</p>
            <p>{job.type}</p>
            <ArrowUpRight className="arrow" />
          </Link>
        ))}
        <p className="demo-note">{culture.demo}</p>
      </section>
    </Page>
  )
}

export function JobDetail() {
  const { slug } = useParams()
  const job = jobs.find((item) => item.slug === slug)
  if (!job) return <NotFound />
  return (
    <Page title={`${job.title} Careers`} description={job.overview} image={job.image}>
      <header className="wrap job-header">
        <div>
          <Breadcrumbs to="/careers#open-roles" label="Open roles" title="Careers" />
          <Title>{job.title}</Title>
          <p className="mono my-6">
            {job.location} &middot; {job.type}
          </p>
          <p className="lead">{job.overview}</p>
          <a href="#apply" className="btn btn-dark mt-8">
            Apply for this role <ArrowDown size={19} />
          </a>
        </div>
        <Art name={job.image} eager />
      </header>
      <section className="wrap section rule-top job-info">
        <div>
          <h2 className="subhead">What you'll do</h2>
          <ul>
            {job.responsibilities.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="subhead">What you'll bring</h2>
          <ul>
            {job.experience.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      </section>
      <section id="apply" className="lilac" tabIndex={-1}>
        <div className="section wrap split-block">
          <div>
            <Label>{job.title}</Label>
            <Title as="h2">Apply here</Title>
            <p className="demo-note max-w-sm">{culture.demo}</p>
          </div>
          <ApplicationForm job={job} />
        </div>
      </section>
    </Page>
  )
}
