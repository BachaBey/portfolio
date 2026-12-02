import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import Lenis from 'lenis'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Cursor from './components/Cursor.jsx'
import Sparks from './components/Sparks.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Experience from './components/Experience.jsx'
import Clubs from './components/Clubs.jsx'
import Achievements from './components/Achievements.jsx'
import Projects from './components/Projects.jsx'
import Contact from './components/Contact.jsx'
import Terminal from './components/Terminal.jsx'
import Toast from './components/Toast.jsx'
import { installEggs } from './eggs.js'
import { sound } from './sound.js'

const Sculpture = lazy(() => import('./components/Sculpture.jsx'))

function webglOK() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export default function App() {
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [loaded, setLoaded] = useState(reduced)
  const shapeRef = useRef(0)
  const [gl] = useState(webglOK)

  // smooth scrolling
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
    window.__lenis = lenis
    let id
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [reduced])

  useEffect(() => installEggs(), [])

  // lock scroll while loading
  useEffect(() => {
    document.documentElement.classList.toggle('is-loading', !loaded)
    if (window.__lenis) loaded ? window.__lenis.start() : window.__lenis.stop()
  }, [loaded])

  // which section is on screen -> which shape the sculpture becomes
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-shape]')]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) shapeRef.current = Number(e.target.dataset.shape)
        })
      },
      { rootMargin: '-45% 0px -45% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const toggleTheme = (e) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0b0b0c' : '#efebe3')
      try { localStorage.setItem('theme', next) } catch {}
      setTheme(next)
    }
    sound.whoosh()
    if (!document.startViewTransition || reduced) return apply()
    const x = e?.clientX ?? window.innerWidth - 40
    const y = e?.clientY ?? 40
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const t = document.startViewTransition(() => { apply() })
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
  }

  return (
    <>
      {!reduced && <Loader onDone={() => setLoaded(true)} />}
      <Cursor />
      {!reduced && <Sparks />}
      <div className="grain" aria-hidden="true" />
      {gl && (
        <Suspense fallback={null}>
          <Sculpture theme={theme} shapeRef={shapeRef} ready={loaded} reduced={reduced} />
        </Suspense>
      )}
      <Nav theme={theme} onToggleTheme={toggleTheme} />
      <Terminal theme={theme} onTheme={toggleTheme} />
      <Toast />
      <main>
        <Hero ready={loaded} />
        <About />
        <Experience />
        <Clubs />
        <Achievements />
        <Projects />
        <Contact />
      </main>
    </>
  )
}
