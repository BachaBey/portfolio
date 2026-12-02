import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { profile } from '../data.js'
import { scrollToId, Magnetic, ease } from './bits.jsx'
import { sound } from '../sound.js'

function useSound() {
  const [on, setOn] = useState(sound.on)
  useEffect(() => sound.subscribe(setOn), [])
  return on
}

// speaker with little equalizer bars that dance while sound is on
function SoundToggle({ className = '' }) {
  const on = useSound()
  return (
    <button className={`tool-btn sound-btn ${on ? 'is-on' : ''} ${className}`} onClick={() => sound.toggle()} aria-label={on ? 'Turn sound off' : 'Turn sound on'} aria-pressed={on} data-cursor="hover" title="Sound">
      <svg className="spk" viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M1 4.5h3L8 1v12L4 9.5H1z" fill="currentColor" /></svg>
      <span className="eq" aria-hidden="true"><i /><i /><i /></span>
    </button>
  )
}

const openTerminal = () => window.dispatchEvent(new Event('terminal:toggle'))


const LINKS = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['clubs', 'Clubs'],
  ['awards', 'Awards'],
  ['projects', 'Projects'],
  ['contact', 'Contact'],
]

function ThemeToggle({ theme, onToggle }) {
  return (
    <button className="theme-toggle" onClick={onToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} data-cursor="hover">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <mask id="moon-mask">
          <rect width="24" height="24" fill="#fff" />
          <circle className="moon-bite" cx={theme === 'dark' ? 17 : 30} cy="7" r="6" fill="#000" />
        </mask>
        <circle className="sun-core" cx="12" cy="12" r={theme === 'dark' ? 8 : 5} fill="currentColor" mask="url(#moon-mask)" />
        <g className="sun-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ opacity: theme === 'dark' ? 0 : 1 }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  )
}

export default function Nav({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' }
    )
    LINKS.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [])

  // solid, blurred bar once the page has scrolled, so content never shows through the nav
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start()
  }, [open])

  const go = (id) => { setOpen(false); setTimeout(() => scrollToId(id), open ? 350 : 0) }

  return (
    <>
      <motion.div className="progress" style={{ scaleX: progress }} />
      <header className={`nav ${scrolled && !open ? 'is-scrolled' : ''}`}>
        <button className="logo" onClick={() => go('top')} data-cursor="hover" aria-label="Back to top">
          <span className="wordmark">
            {profile.first} <span className="wordmark-last">{profile.last}</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Sections">
          {LINKS.map(([id, label]) => (
            <button key={id} className={active === id ? 'is-active' : ''} onClick={() => go(id)} data-cursor="hover">
              {label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button className="tool-btn term-btn hide-xs" onClick={openTerminal} aria-label="Open terminal" title="Terminal ( ` )" data-cursor="hover">
            <span className="mono" aria-hidden="true">&gt;_</span>
          </button>
          <SoundToggle className="hide-xs" />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <Magnetic strength={0.25}>
            <a className="btn btn-resume" href={profile.resume} download={profile.resumeName} data-cursor="hover">
              <span className="btn-resume-icon" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 1v10M3.5 6.5 8 11l4.5-4.5M2 14.5h12" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
              </span>
              <span className="btn-resume-label">Download Resume</span>
            </a>
          </Magnetic>
          <button className={`burger ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            <span /><span />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 36px) 36px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav>
              {LINKS.map(([id, label], i) => (
                <motion.button
                  key={id}
                  onClick={() => go(id)}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease }}
                >
                  <span className="mm-index">0{i + 1}</span>{label}
                </motion.button>
              ))}
            </nav>
            <div className="mm-foot">
              <div className="mm-tools">
                <button className="btn" onClick={() => { setOpen(false); setTimeout(openTerminal, 400) }}><span className="mono">&gt;_</span> Terminal</button>
                <SoundToggle />
                <span className="mono mm-tools-label">sound</span>
              </div>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.resume} download={profile.resumeName} className="btn">Download Resume</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
