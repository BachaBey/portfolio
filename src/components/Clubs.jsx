import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { clubs } from '../data.js'
import { SectionHead, Reveal, Counter, ease } from './bits.jsx'

function GrowthBars({ from, to }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px 0px -60px 0px' })
  const pct = Math.round(((to - from) / from) * 100)
  return (
    <div className="growth" ref={ref}>
      <div className="growth-row">
        <span className="mono">Before</span>
        <div className="growth-bar">
          <motion.span initial={{ scaleX: 0 }} animate={inView ? { scaleX: from / to } : {}} transition={{ duration: 1.2, ease }} />
        </div>
        <span className="growth-val">{from}</span>
      </div>
      <div className="growth-row">
        <span className="mono">Today</span>
        <div className="growth-bar is-accent">
          <motion.span initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}} transition={{ duration: 1.6, ease, delay: 0.2 }} />
        </div>
        <span className="growth-val">{inView ? <Counter to={to} /> : 0}</span>
      </div>
      <p className="growth-caption"><b>+{pct}%</b> members</p>
    </div>
  )
}

export default function Clubs() {
  const f = clubs.featured
  return (
    <section className="section clubs" id="clubs" data-shape="2">
      <SectionHead
        index="03"
        label="Clubs & Leadership"
        title="I run events, train people, and help clubs grow."
      />

      <Reveal className="club-feature card">
        <div className="club-feature-head">
          <div>
            <span className="mono kicker">{f.date}</span>
            <h3><span className="accent">{f.role}</span> · {f.org}</h3>
          </div>
          <span className="ieee-mark" aria-hidden="true">IEEE</span>
        </div>
        <div className="club-feature-body">
          <GrowthBars from={f.from} to={f.to} />
          <ul className="club-points">
            {f.points.map((p, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease, delay: 0.1 + i * 0.08 }}
              >
                {p}
              </motion.li>
            ))}
          </ul>
        </div>
      </Reveal>

      <div className="club-grid">
        {clubs.roles.map((r, i) => (
          <Reveal key={r.org} delay={(i % 3) * 0.08} className={`club card spot ${r.photo ? 'has-photo' : ''}`}>
            {r.photo && (
              <div className="club-photo">
                <img src={r.photo} alt={`${r.org} team`} loading="lazy" />
              </div>
            )}
            <span className="mono kicker">{r.date}</span>
            <h4>{r.role}</h4>
            <p className="club-org">{r.org}</p>
            <p>{r.text}</p>
          </Reveal>
        ))}
        <Reveal delay={0.16} className="club card club-members">
          <span className="mono kicker">Member of</span>
          <div className="tags">
            {clubs.memberships.map((m) => <span className="tag" key={m}>{m}</span>)}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
