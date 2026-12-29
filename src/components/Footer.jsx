import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, Check } from 'lucide-react'
import { Logo, SocialLinks } from './UI'
import { studio } from '../data/site'
import { footerLinks } from '../data/navigation'
import { useCollection } from '../context/LocalData'
import { reduced } from '../utils/format'
import { Waveform } from './Waveform'

export function NewsletterForm() {
  const { add, records } = useCollection('subscriptions')
  const [success, setSuccess] = useState('')
  function subscribe(e) {
    e.preventDefault()
    const email = e.target.elements.email.value.trim().toLowerCase()
    if (records.some((item) => item.email === email)) setSuccess('Already subscribed on this device.')
    else if (add({ email })) setSuccess('Subscription saved on this device.')
  }
  return (
    <form className="newsletter" onSubmit={subscribe}>
      <h3>Studio newsletter</h3>
      {success ? (
        <div className="newsletter-success" role="status">
          <Check size={18} />
          {success}
        </div>
      ) : (
        <div className="newsletter-entry">
          <input
            required
            type="email"
            aria-label="Newsletter email"
            autoComplete="email"
            name="email"
            maxLength={160}
            placeholder="Your email address"
            pattern=".+@.+\..+"
          />
          <button aria-label="Subscribe to newsletter">
            <ArrowRight />
          </button>
        </div>
      )}
      <p>Local demo only. No emails are sent.</p>
    </form>
  )
}

export function Footer() {
  return (
    <footer className="night footer">
      <div className="wrap">
        <h2 className="sr-only">PixelWave studio directory</h2>
        <div className="footer-main">
          <div className="footer-about">
            <Logo />
            <p>{studio.description}</p>
            <a href={`mailto:${studio.email}`}>{studio.email}</a>
          </div>
          {footerLinks.map(([label, links]) => (
            <nav aria-label={`Footer ${label}`} key={label}>
              <h3 className="mono">{label === 'Services' ? <Link to="/services">Services</Link> : label}</h3>
              {links.map(([text, to]) => (
                <Link key={to} to={to}>
                  {text}
                </Link>
              ))}
            </nav>
          ))}
          <div className="footer-contact">
            <NewsletterForm />
            <SocialLinks />
          </div>
        </div>
        <div className="footer-signature" aria-hidden="true">
          <span>{studio.name}</span>
          <Waveform />
        </div>
        <div className="footer-base">
          <span>
            &copy; {new Date().getFullYear()} {studio.name} Studio
          </span>
          <span>{studio.credit}</span>
          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' })
              document.getElementById('main').focus({ preventScroll: true })
            }}
          >
            Back to top <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  )
}
