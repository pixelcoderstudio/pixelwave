import { useRef, useState } from 'react'
import { MoveDown } from 'lucide-react'
import { hero, intro, studio } from '../data/site'
import {
  Art,
  Availability,
  Button,
  FinalCTA,
  Label,
  Page,
  SliderControls,
  TextLink,
  Title,
} from '../components/UI'
import { SelectedWork } from '../components/Portfolio'
import { Capabilities, ServicesIndex } from '../components/Services'
import { StatsCounter, TestimonialSlider } from '../components/Studio'
import { FeaturedExperiment } from './Experiments'
import { JournalPreview } from '../components/Journal'
import { Waveform } from '../components/Waveform'
import { HeroArt, useArtMotion } from '../components/HeroArt'
import { ReelTrigger } from '../components/Showreel'

export function HomeHero() {
  const [slide, setSlide] = useState(0)
  const touch = useRef(null)
  const { slides, lines, tones } = hero
  const art = useArtMotion()
  const tone = tones[slides[slide]] || tones.shift
  return (
    <section
      className="home-hero night"
      aria-label={`${studio.name} studio`}
      style={{
        '--tint': tone.tint,
        '--highlight': tone.highlight,
        '--button-color': tone.button,
        '--light-trails': hero.lightTrails ? `url("${hero.lightTrails}")` : 'none',
      }}
      onPointerMove={art.move}
      onPointerLeave={art.clear}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          setSlide((slide + slides.length + (event.key === 'ArrowRight' ? 1 : -1)) % slides.length)
        }
      }}
      onTouchStart={(e) => (touch.current = e.touches[0])}
      onTouchEnd={(e) => {
        const point = e.changedTouches[0]
        if (!touch.current) return
        const dx = point.clientX - touch.current.clientX
        if (Math.abs(dx) > 70 && Math.abs(point.clientY - touch.current.clientY) < 48)
          setSlide((slide + slides.length - Math.sign(dx)) % slides.length)
        touch.current = null
      }}
    >
      <HeroArt slide={slide} frame={art.frame} artwork={slides[slide]} />
      <div className="hero-content wrap">
        <Availability />
        <h1 aria-label={`${lines.join(' ').toUpperCase()}.`} className="hero-heading">
          <span>
            {lines[0]} <Waveform />
          </span>{' '}
          <span>{lines[1]}</span>{' '}
          <span className="hero-emphasis">
            {lines[2]}
            <b>.</b>
          </span>
        </h1>
        <p className="hero-copy">{studio.description}</p>
        <div className="actions">
          <Button to="/work">Explore Our Work</Button>
          <Button variant="outline" to="/start-a-project">
            Start a Project
          </Button>
        </div>
      </div>
      <div className="wrap hero-foot">
        <ReelTrigger />
        <a className="scroll-hint mono" href="#studio" aria-label="Scroll to explore">
          <MoveDown strokeWidth={1.5} size={21} />
          <span>Scroll to explore</span>
        </a>
        <SliderControls label="artwork" index={slide} count={slides.length} onChange={setSlide} />
      </div>
    </section>
  )
}

function StudioIntro() {
  return (
    <section id="studio" className="wrap home-intro section" tabIndex={-1}>
      <div>
        <Label>About PixelWave</Label>
        <Title as="h2">{intro.title}</Title>
        <p className="lead">{intro.statement}</p>
        <TextLink to="/about">About the Studio</TextLink>
      </div>
      <Art name="studio" />
    </section>
  )
}

export default function Home() {
  return (
    <Page dark>
      <HomeHero />
      <StudioIntro />
      <SelectedWork />
      <ServicesIndex />
      <Capabilities />
      <FeaturedExperiment />
      <StatsCounter />
      <TestimonialSlider />
      <JournalPreview />
      <FinalCTA />
    </Page>
  )
}
