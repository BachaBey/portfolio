import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useVelocity, useSpring, useMotionValue, useAnimationFrame } from 'framer-motion'
import { profile, about, education, marquee, gallery, stats } from '../data.js'
import { SectionHead, Reveal, Counter, SplitText } from './bits.jsx'

function Portrait() {
  const [failed, setFailed] = useState(false)
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  const tilt = (e) => {
    if (matchMedia('(hover: none)').matches) return
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.setProperty('--rx', `${-py * 10}deg`)
    ref.current.style.setProperty('--ry', `${px * 12}deg`)
    ref.current.style.setProperty('--gx', `${(px + 0.5) * 100}%`)
    ref.current.style.setProperty('--gy', `${(py + 0.5) * 100}%`)
  }
  const reset = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg') }

  return (
    <Reveal className="portrait-wrap">
      <div className="portrait" ref={ref} onPointerMove={tilt} onPointerLeave={reset} data-cursor="hover" data-cursor-label="Hi!">
        <motion.div className="portrait-img">
          {!failed ? (
            <img src={profile.photo} alt={profile.name} onError={() => setFailed(true)} loading="lazy" />
          ) : (
            <div className="portrait-fallback" aria-label={profile.name}><span>MAB</span></div>
          )}
        </motion.div>
        <div className="portrait-scan" aria-hidden="true" />
        <div className="portrait-glare" aria-hidden="true" />
      </div>
      <div className="portrait-tag mono">
        <span>MedTech · CSE '28</span>
        <span>{profile.location}</span>
      </div>
    </Reveal>
  )
}

// a row of big words that drifts on its own and speeds up / skews with scroll velocity
function VelocityRow({ items, dir = 1, outline = false }) {
  const track = useRef(null)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smooth = useSpring(velocity, { damping: 50, stiffness: 300 })
  const x = useRef(0)
  const skew = useMotionValue(0)
  useAnimationFrame((_, delta) => {
    const el = track.current
    if (!el) return
    const v = smooth.get()
    const boost = 1 + Math.min(6, Math.abs(v) / 300)
    const sign = v < -5 ? -1 : 1
    x.current -= dir * sign * 0.035 * boost * (delta / 16)
    const w = el.scrollWidth / 2
    if (x.current <= -w) x.current += w
    if (x.current > 0) x.current -= w
    el.style.transform = `translate3d(${x.current}px,0,0)`
    skew.set(Math.max(-8, Math.min(8, v / 180)) * dir)
  })
  const row = [...items, ...items, ...items, ...items]
  return (
    <motion.div className={`vrow ${outline ? 'is-outline' : ''}`} style={{ skewX: skew }}>
      <div className="vrow-track" ref={track}>
        {row.map((s, i) => (
          <span key={i} className="vrow-item" aria-hidden={i >= items.length}>
            {s}<i className="vrow-star">✦</i>
          </span>
        ))}
      </div>
    </motion.div>
  )
}

function Gallery({ photos }) {
  if (!photos.length) return null
  const row = [...photos, ...photos]
  return (
    <div className="gallery" aria-label="Moments">
      <div className="gallery-track">
        {row.map((p, i) => (
          <figure key={i} className="gallery-item" aria-hidden={i >= photos.length}>
            <img src={p.src} alt={p.caption || ''} loading="lazy" />
            {p.caption && <figcaption className="mono">{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </div>
  )
}

export default function About() {
  return (
    <section className="section about" id="about" data-shape="1">
      <SectionHead index="01" label="About" title="Hardware, firmware, software, and the people who use it." />

      <div className="about-grid">
        <Portrait />

        <div className="about-text">
          <SplitText as="p" className="about-lead" text={about.lead} />
          {about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.05 * i}><p>{p}</p></Reveal>
          ))}

          <Reveal className="edu">
            {education.map((e) => (
              <div className="edu-row" key={e.school}>
                <div>
                  <strong>{e.school}</strong>
                  <span>{e.degree}</span>
                  {e.note && <em>{e.note}</em>}
                </div>
                <span className="mono">{e.date}</span>
              </div>
            ))}
          </Reveal>

          <Reveal className="langs">
            {about.languages.map((l) => <span key={l} className="chip">{l}</span>)}
          </Reveal>
        </div>
      </div>

      <div className="stats">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="stat">
            <span className="stat-num"><Counter to={s.value} suffix={s.suffix} /></span>
            <span className="stat-label">{s.label}</span>
          </Reveal>
        ))}
      </div>

      <div className="slider" aria-hidden="true">
        <VelocityRow items={marquee.top} dir={1} />
        <VelocityRow items={marquee.bottom} dir={-1} outline />
      </div>
      <Gallery photos={gallery} />
    </section>
  )
}
