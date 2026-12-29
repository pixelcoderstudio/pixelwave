import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import { links } from '../data/navigation'
import { Button, Logo } from './UI'

function useCurrentGroup() {
  const { pathname } = useLocation()
  return links.find(([, path, group]) =>
    [path, ...(group || []).map((item) => item[1])].some(
      (item) => pathname === item || pathname.startsWith(item + '/'),
    ),
  )?.[0]
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState(null)
  const [mobile, setMobile] = useState(false)
  const nav = useRef(null)
  const viaHover = useRef(false)
  const current = useCurrentGroup()
  const { key, pathname } = useLocation()

  useLayoutEffect(() => {
    const page = document.querySelector('main.on-day')
    const surface = page?.querySelector(':scope > header.lilac') || page
    const color = surface && !scrolled && !mobile ? getComputedStyle(surface).backgroundColor : '#050509'
    document.querySelector('meta[name="theme-color"]').content = color
  }, [pathname, scrolled, mobile])

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 34)
    const close = (event) => {
      if (!nav.current?.contains(event.target)) setActive(null)
    }
    const wide = window.matchMedia('(min-width: 1061px)')
    const screen = () => {
      setMobile(false)
      setActive(null)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('pointerdown', close)
    wide.addEventListener('change', screen)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('pointerdown', close)
      wide.removeEventListener('change', screen)
    }
  }, [])
  useEffect(() => {
    setActive(null)
    setMobile(false)
  }, [key])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="bar wrap">
          <Logo />
          <nav
            className="desktop-nav"
            aria-label="Main"
            ref={nav}
            onClick={(e) => {
              if (e.target.closest('a')) setActive(null)
            }}
          >
            {links.map(([name, to, group]) => {
              const open = active === name
              return (
                <div
                  key={name}
                  className={`nav-group ${current === name ? 'current' : ''} ${open ? 'expanded' : ''}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && group && !open) {
                      viaHover.current = true
                      setActive(name)
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setActive(null)
                  }}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setActive(null)
                  }}
                  onKeyDown={(e) => {
                    if (!group) return
                    const el = e.currentTarget
                    if (e.key === 'Escape' && open) {
                      e.preventDefault()
                      setActive(null)
                      el.querySelector('button').focus()
                    }
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      e.preventDefault()
                      const entries = [...el.querySelectorAll('.dropdown a')]
                      const index = entries.indexOf(e.target)
                      const next =
                        e.key === 'ArrowDown' ? index + 1 : index > 0 ? index - 1 : entries.length - 1
                      setActive(name)
                      requestAnimationFrame(() => entries[next % entries.length]?.focus())
                    }
                  }}
                >
                  <NavLink to={to} className="nav-name">
                    {name}
                  </NavLink>
                  {group && (
                    <>
                      <button
                        className="nav-toggle"
                        aria-expanded={open}
                        aria-controls={`drop-${name}`}
                        aria-label={`${name} menu`}
                        onClick={(e) => {
                          setActive(open && !(viaHover.current && e.detail) ? null : name)
                          viaHover.current = false
                        }}
                      >
                        <ChevronDown size={13} strokeWidth={2} />
                      </button>
                      <div className="dropdown" id={`drop-${name}`} inert={!open}>
                        {group.map(([text, path]) => (
                          <NavLink key={text} end to={path}>
                            {text}
                            <ArrowUpRight size={16} />
                          </NavLink>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </nav>
          <div className="nav-actions flex items-center">
            <Button to="/start-a-project" variant="white" className="nav-project">
              Start a Project
            </Button>
            <button
              aria-label="Open menu"
              aria-expanded={mobile}
              aria-haspopup="dialog"
              className="open-menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={29} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={mobile} close={() => setMobile(false)} />
    </>
  )
}

export function MobileMenu({ open, close }) {
  const dialog = useRef(null)
  const [group, setGroup] = useState(null)
  useEffect(() => {
    const element = dialog.current
    if (open) {
      element.showModal()
      element.querySelector('.close-menu').focus()
    } else {
      element.close()
      setGroup(null)
    }
  }, [open])
  return (
    <dialog
      ref={dialog}
      className="drawer night"
      aria-label="Mobile navigation"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target.closest('a')) close()
      }}
    >
      <div className="wrap">
        <div className="bar">
          <Logo />
          <button className="close-menu" aria-label="Close menu" onClick={close}>
            <X size={29} />
          </button>
        </div>
        <nav aria-label="Mobile">
          {links.map(([name, to, children]) => (
            <div className="drawer-item" key={name}>
              <div className="flex items-center">
                <NavLink to={to}>{name}</NavLink>
                {children && (
                  <button
                    type="button"
                    aria-label={`${name} menu`}
                    aria-expanded={group === name}
                    onClick={() => setGroup(group === name ? null : name)}
                  >
                    <ChevronDown />
                  </button>
                )}
              </div>
              {children && group === name && (
                <div className="drawer-children">
                  {children.map(([label, path]) => (
                    <NavLink key={path} to={path} end>
                      {label}
                      <ArrowUpRight size={15} />
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <Button className="my-8" to="/start-a-project">
          Start a Project
        </Button>
      </div>
    </dialog>
  )
}
