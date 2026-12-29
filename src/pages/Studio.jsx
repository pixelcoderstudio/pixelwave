import { pages } from '../data/pages'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { about, process, team, testimonials, demoStories } from '../data/studio'
import { projectBySlug, selected } from '../data/projects'
import { services } from '../data/services'
import { rotate, two } from '../utils/format'
import {
  Art,
  Breadcrumbs,
  Button,
  CopyButton,
  FinalCTA,
  Label,
  NotFound,
  Page,
  PageHeader,
  SectionHeader,
  Select,
  SocialLinks,
  TextLink,
  Title,
} from '../components/UI'
import { StatsCounter, StoryByline, TeamGrid, TestimonialSlider } from '../components/Studio'
import { ServicesIndex } from '../components/Services'
import { ReelTrigger } from '../components/Showreel'

export function About() {
  return (
    <Page title="About the Studio" description={about.intro} image="studio" dark>
      <header className="studio-cover night">
        <Art name="studio" eager />
        <div className="wrap relative enter">
          <Label>About PixelWave</Label>
          <Title>{about.title}</Title>
        </div>
      </header>
      <section className="wrap section split-block">
        <div>
          <Label>Who we are</Label>
          <ReelTrigger />
        </div>
        <div>
          <h2 className="statement">{about.intro}</h2>
          <p className="lead mt-8">{about.story}</p>
        </div>
      </section>
      <section className="lilac">
        <div className="wrap section studio-philosophy">
          <div>
            <Label>Philosophy</Label>
            <h2 className="statement">{about.philosophy}</h2>
          </div>
          <Art name="swirl" />
        </div>
      </section>
      <section className="wrap section thinking">
        <Art name="serein-case" />
        <div>
          <h2 className="subhead">How we think</h2>
          <p className="copy">{about.thinking}</p>
          <TextLink to="/process">Our Process</TextLink>
          <h2 className="subhead">Creative disciplines</h2>
          <p className="copy">{about.disciplines}</p>
        </div>
      </section>
      <ServicesIndex />
      <section className="wrap section">
        <SectionHeader label="What matters" title="Studio values" />
        <div className="three-steps">
          {about.values.map(([title, copy], i) => (
            <div key={title}>
              <span className="mono">{two(i + 1)}</span>
              <h3 className="subhead">{title}</h3>
              <p className="copy muted">{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="night">
        <StatsCounter />
      </div>
      <section className="wrap section split-block">
        <div>
          <Label>Selected clients</Label>
          <h2 className="subhead">Concept collaborations</h2>
          <TextLink to="/client-stories" className="mt-7">
            Client Stories
          </TextLink>
        </div>
        <div className="client-marks">
          {selected.map((p) => (
            <Link to={`/work/${p.slug}`} key={p.slug} aria-label={`View ${p.client}`}>
              {p.word}
            </Link>
          ))}
        </div>
      </section>
      <TeamGrid preview />
      <FinalCTA />
    </Page>
  )
}

export function Process() {
  return (
    <Page {...pages.process.meta}>
      <PageHeader {...pages.process.heading} className="lilac" />
      <div className="wrap timeline section">
        {process.map(({ name, description, detail, image, deliverables }, i) => (
          <section key={name}>
            <div className="step-index" aria-hidden="true">
              {two(i + 1)}
            </div>
            <div>
              <Title as="h2">{name}</Title>
              <p className="lead">{description}</p>
              <p className="copy muted">{detail}</p>
              <h3 className="mono">Deliverables</h3>
              <ul>
                {deliverables.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
            <Art name={image} />
          </section>
        ))}
      </div>
      <FinalCTA />
    </Page>
  )
}

export function Team() {
  return (
    <Page {...pages.team.meta}>
      <PageHeader {...pages.team.heading} />
      <TeamGrid />
      <FinalCTA />
    </Page>
  )
}

export function TeamMember() {
  const { slug } = useParams()
  const member = team.find((p) => p.slug === slug)
  if (!member) return <NotFound />
  const next = rotate(team, team.indexOf(member), 1)
  const project = projectBySlug(member.project)
  const profile = encodeURIComponent(window.location.href)
  return (
    <Page title={`${member.name}, ${member.role}`} image={member.image} description={member.bio}>
      <header className="wrap profile">
        <div>
          <Breadcrumbs label="Studio Team" to="/team" title={member.base} />
          <Title>{member.name}</Title>
          <p className="subhead">{member.role}</p>
          <p className="lead">{member.bio}</p>
          <h2 className="mono">Expertise</h2>
          <p>{member.expertise}</p>
          <h2 className="mono">Skills</h2>
          <p>{member.skills.join(' / ')}</p>
          <h2 className="mono">{member.socials ? 'Social links' : 'Share profile'}</h2>
          <div className="flex flex-wrap gap-6">
            <SocialLinks
              items={
                member.socials || [
                  ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${profile}`],
                  ['X', `https://twitter.com/intent/tweet?url=${profile}`],
                ]
              }
            />
            <CopyButton text={window.location.href}>Copy link</CopyButton>
          </div>
        </div>
        <Art name={member.image} alt={`Portrait of ${member.name}`} eager />
      </header>
      <section className="lilac">
        <div className="wrap profile-work section">
          <Art name={project.cover} />
          <div>
            <Label>Selected project</Label>
            <Title as="h2">{project.title}</Title>
            <p className="lead my-6">{project.description}</p>
            <Button to={`/work/${project.slug}`} variant="dark">
              View Project
            </Button>
          </div>
        </div>
      </section>
      <div className="wrap section">
        <Label>Next profile</Label>
        <TextLink className="profile-next" to={`/team/${next.slug}`}>
          {next.name}
        </TextLink>
      </div>
    </Page>
  )
}

export function ClientStories() {
  const [filter, setFilter] = useState('All services')
  const items = testimonials.filter((t) => filter === 'All services' || t.service === filter)
  return (
    <Page {...pages.clients.meta}>
      <PageHeader {...pages.clients.heading} />
      <TestimonialSlider featured />
      <section className="wrap section">
        <SectionHeader label="Story index" title="All stories">
          <Select
            label="Filter testimonials"
            value={filter}
            onChange={setFilter}
            options={['All services', ...services.map((item) => item.name)]}
          />
        </SectionHeader>
        <p className="demo-note mb-12" role="status">
          {items.length} / {testimonials.length} &middot; {demoStories}
        </p>
        <div className="stories-index">
          {items.map((story) => {
            const p = projectBySlug(story.project)
            return (
              <article key={story.project}>
                <div>
                  <StoryByline story={story} />
                  <h3 className="mono muted">{story.service}</h3>
                </div>
                <div>
                  <blockquote>&ldquo;{story.quote}&rdquo;</blockquote>
                  <TextLink to={`/work/${p.slug}`}>View {p.title}</TextLink>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <FinalCTA />
    </Page>
  )
}
