import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { profile, heroWords } from '../data.js'
import { scrollToId, Magnetic, Arrow, ease } from './bits.jsx'

// each letter gets heavier and wider as the cursor approaches
function FluidWord({ text, ready, delay = 0, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    const letters = [...root.querySelectorAll('.fl')]
    const touch = matchMedia('(hover: none)').matches
    let mx = -9999, my = -9999, raf, t0 = performance.now()
    const cur = letters.map(() => 0)
    const move = (e) => { mx = e.clientX; my = e.clientY }
    addEventListener('pointermove', move)
    const loop = (now) => {
      const r0 = root.getBoundingClientRect()
      if (r0.bottom > 0 && r0.top < innerHeight) {
        letters.forEach((el, i) => {
          let target
          if (touch) {
            target = (Math.sin((now - t0) / 700 - i * 0.5) + 1) / 2 * 0.8
          } else {
            const r = el.getBoundingClientRect()
            const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2))
            target = Math.max(0, 1 - d / 380)
            target = target * target * (3 - 2 * target)
          }
          cur[i] += (target - cur[i]) * 0.12
          const w = 340 + cur[i] * 460
          const s = 78 + cur[i] * 22
          el.style.fontVariationSettings = `"wght" ${w.toFixed(0)}, "wdth" ${s.toFixed(1)}`
        })
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move) }
  }, [])

  return (
    <span ref={ref} className={`fluid ${className || ''}`} aria-label={text}>
      {[...text].map((c, i) => (
        <span className="mask" key={i} aria-hidden="true">
          <motion.span
            className="fl"
            initial={{ y: '115%' }}
            animate={ready ? { y: '0%' } : {}}
            transition={{ duration: 1.1, ease, delay: delay + i * 0.035 }}
          >
            {c === ' ' ? ' ' : c}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

// types a word, waits, deletes it, moves to the next
function Typewriter({ words, ready }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const [del, setDel] = useState(false)
  useEffect(() => {
    if (!ready) return
    const word = words[i]
    let t
    if (!del && n < word.length) t = setTimeout(() => setN(n + 1), 55 + Math.random() * 50)
    else if (!del) t = setTimeout(() => setDel(true), 1700)
    else if (n > 0) t = setTimeout(() => setN(n - 1), 28)
    else { setDel(false); setI((i + 1) % words.length) }
    return () => clearTimeout(t)
  }, [n, del, i, ready, words])
  return (
    <span className="typer" aria-label={`I build ${words.join(', ')}`}>
      <span aria-hidden="true">{words[i].slice(0, n)}</span><i className="caret" aria-hidden="true" />
    </span>
  )
}

function Clock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Tunis' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setT(fmt()), 15000); return () => clearInterval(id) }, [])
  return <span>{t} in Tunis</span>
}

export default function Hero({ ready }) {
  const fade = (d) => ({
    initial: { opacity: 0, y: 16 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.9, ease, delay: d },
  })

  return (
    <section className="hero" id="top" data-shape="0">
      <div className="hud hud-tl" /><div className="hud hud-tr" /><div className="hud hud-bl" /><div className="hud hud-br" />

      <motion.div className="hero-meta" {...fade(0.5)}>
        <span />
        <span className="mono"><Clock /></span>
      </motion.div>

      <h1 className="hero-title">
        <FluidWord text={profile.first} ready={ready} delay={0.1} className="hero-first" />
        <FluidWord text={profile.last} ready={ready} delay={0.35} className="hero-last" />
      </h1>

      <motion.p className="hero-typer" {...fade(0.75)}>
        I build <Typewriter words={heroWords} ready={ready} />
      </motion.p>

      <div className="hero-bottom">
        <motion.p className="hero-lede" {...fade(0.9)}>
          Computer Systems Engineering student at <b>MedTech</b>, focused on <b>robotics</b> and
          autonomous systems. I design the hardware, write its firmware and build the software around it.
          I also chair <b>IEEE SMU SB</b> for 2026 and 2027.
        </motion.p>

        <motion.div className="hero-cta" {...fade(1.05)}>
          <Magnetic>
            <button className="btn btn-solid" onClick={() => scrollToId('projects')} data-cursor="hover">
              See the work <Arrow dir="down" />
            </button>
          </Magnetic>
          <Magnetic>
            <button className="btn btn-ghost" onClick={() => scrollToId('contact')} data-cursor="hover">
              Get in touch
            </button>
          </Magnetic>
        </motion.div>
      </div>

      <motion.div className="hero-foot" {...fade(1.2)}>
        <span className="mono hero-hint">
          <span className="hint-mouse">Click a glowing cube to grab it · drag &amp; release to throw</span>
          <span className="hint-touch">Tap a cube to grab it · tap again to drop</span>
        </span>
        <span className="scroll-hint mono"><span className="scroll-line" />scroll</span>
        <span className="mono hide-sm hero-tagline">{profile.tagline}</span>
      </motion.div>
    </section>
  )
}
