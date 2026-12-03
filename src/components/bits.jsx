import { useEffect, useRef, useState } from 'react'
import { motion, useInView, animate, useScroll, useTransform } from 'framer-motion'

export const ease = [0.22, 1, 0.36, 1]

export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px 0px -60px 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </M>
  )
}

// words slide up from behind a mask
export function SplitText({ text, className, delay = 0, as = 'span' }) {
  const M = motion[as]
  const words = text.split(' ')
  return (
    <M
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px 0px -40px 0px' }}
      transition={{ staggerChildren: 0.045, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span className="mask" key={i} aria-hidden="true">
          <motion.span
            className="mask-inner"
            variants={{ hidden: { y: '110%', rotate: 4 }, show: { y: '0%', rotate: 0 } }}
            transition={{ duration: 0.9, ease }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </M>
  )
}

export function SectionHead({ index, label, title, sub }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['40%', '-60%'])
  const rot = useTransform(scrollYProgress, [0, 1], [-4, 4])
  return (
    <header className="section-head" ref={ref}>
      <motion.span className="ghost-num" style={{ y, rotate: rot }} aria-hidden="true">{index}</motion.span>
      <Reveal className="eyebrow">
        <span className="eyebrow-index">{index}</span>
        <span className="eyebrow-line" />
        <Scramble text={label} />
      </Reveal>
      <SplitText as="h2" className="section-title" text={title} />
      {sub && <Reveal delay={0.15}><p className="section-sub">{sub}</p></Reveal>}
    </header>
  )
}

export function Counter({ to, suffix = '', duration = 1.8 }) {
  const ref = useRef(null)
  // shrink the trigger area only vertically: on phones, numbers near the screen's side edge must still count
  const inView = useInView(ref, { once: true, margin: '-40px 0px -40px 0px' })
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setVal(Math.round(v)) })
    return () => c.stop()
  }, [inView, to, duration])
  return <span ref={ref}>{val}{suffix}</span>
}

// element drifts toward the cursor when it gets close
export function Magnetic({ children, strength = 0.35, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(hover: none)').matches) return
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width / 2)
      const y = e.clientY - (r.top + r.height / 2)
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
    }
    const leave = () => { el.style.transform = '' }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [strength])
  return <span ref={ref} className={`magnetic ${className || ''}`}>{children}</span>
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -10, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export const Arrow = ({ dir = 'ne' }) => (
  <svg className={`arrow arrow-${dir}`} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    {dir === 'ne' && <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />}
    {dir === 'down' && <path d="M8 2v12M3 9l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />}
  </svg>
)

const GLYPHS = '01<>/_#*+=ABCDEFGHKMNRSTXZ'

// decodes text from random glyphs; runs when it enters the view, or when `play` changes
export function Scramble({ text, play, className, speed = 1 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-30px 0px -30px 0px' })
  const [out, setOut] = useState(text)
  const go = play === undefined ? inView : play
  useEffect(() => {
    if (!go && play === undefined) return
    let frame = 0, raf
    const total = Math.round(text.length * 2.2 / speed) + 8
    const tick = () => {
      frame++
      const done = Math.floor((frame / total) * text.length)
      setOut(text.split('').map((c, i) => (i < done || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(''))
      if (frame < total) raf = requestAnimationFrame(tick)
      else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [go, text, speed, play])
  return <span ref={ref} className={className} aria-label={text}><span aria-hidden="true">{out}</span></span>
}
