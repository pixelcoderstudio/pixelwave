import { studio } from '../data/site'
import { contactIntro } from '../data/forms'
import { quickQuestions } from '../data/faq'
import { Art, Availability, Button, Label, Page, SocialLinks, TextLink, Title } from '../components/UI'
import { ContactForm } from '../components/Forms'
import { FAQAccordion } from '../components/FAQAccordion'

export function Contact() {
  return (
    <Page title="Contact the Studio" image="groove" description={contactIntro}>
      <header className="lilac contact-hero">
        <div className="wrap enter">
          <div>
            <Label>Contact the studio</Label>
            <Title dot={false}>
              Let's talk<span>.</span>
            </Title>
            <p className="lead">{contactIntro}</p>
            <a className="contact-mail subhead" href={`mailto:${studio.email}`}>
              {studio.email}
            </a>
            <SocialLinks />
          </div>
          <Art name="groove" eager />
        </div>
      </header>
      <section id="inquiry" className="wrap section split-block">
        <div>
          <Label>General inquiry</Label>
          <Title as="h2">Say hello</Title>
        </div>
        <ContactForm />
      </section>
      <section className="night">
        <div className="section wrap split-block">
          <Availability />
          <div>
            <Title as="h2" dot={false}>
              Have a brief?
            </Title>
            <p className="lead my-8">Choose a service, timeline and budget in our guided project planner.</p>
            <Button to="/start-a-project">Start a Project</Button>
          </div>
        </div>
      </section>
      <section className="wrap split-block section">
        <div>
          <Title as="h2">FAQs</Title>
          <TextLink className="mt-7" to="/faq">
            All Questions
          </TextLink>
        </div>
        <FAQAccordion items={quickQuestions} />
      </section>
    </Page>
  )
}
