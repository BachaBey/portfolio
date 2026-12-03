import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { achievements, wins } from '../data.js'
import { SectionHead, Reveal, ease } from './bits.jsx'
import { HoverPreview } from './Projects.jsx'

const rankLabel = (p) =>
  p === 1 ? '1st' : p === 2 ? '2nd' : p === 3 ? '3rd' : typeof p === 'number' ? `Top ${p}` : p === 'R' ? '★' : 'Cpt'

// the section pins while you scroll and the photos slide sideways
function WinsReel() {
  const wrap = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const x = useTransform(p, (v) => -v * dist)
  const imgX = useTransform(p, [0, 1], ['-8%', '8%'])
  const bar = useTransform(p, [0, 1], [0, 1])

  useLayoutEffect(() => {
    const measure = () => {
      const el = track.current
      if (el) setDist(Math.max(0, el.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  return (
    <div className="reel" ref={wrap} style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="reel-sticky">
        <div className="reel-head">
          <span className="mono kicker">Wins, in pictures</span>
          <span className="mono reel-count">{String(wins.length).padStart(2, '0')} moments · scroll →</span>
        </div>
        <motion.div className="reel-track" ref={track} style={{ x }}>
          <div className="reel-intro">
            <p>From hackathon<br />stages to <em>Project Day</em> podiums.</p>
          </div>
          {wins.map((w, i) => (
            <motion.figure
              key={w.photo}
              className={`win-card ${i % 2 ? 'is-low' : ''}`}
              initial={{ opacity: 0, y: 60, rotate: i % 2 ? 3 : -3 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1, ease }}
              data-cursor="hover"
            >
              <div className="win-img">
                <motion.img src={w.photo} alt={`${w.title}, ${w.sub}`} loading="lazy" style={{ x: imgX }} />
                <span className={`win-rank ${w.rank.startsWith('1') ? 'gold' : 'silver'}`}>{w.rank}</span>
              </div>
              <figcaption>
                <span className="win-title">{w.title}</span>
                <span className="win-sub">{w.sub}</span>
                <span className="mono win-date">{w.date}</span>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
        <div className="reel-progress"><motion.span style={{ scaleX: bar }} /></div>
      </div>
    </div>
  )
}

export default function Achievements() {
  const golds = achievements.filter((a) => a.place === 1).length
  const silvers = achievements.filter((a) => a.place === 2).length
  const [preview, setPreview] = useState(null)

  return (
    <section className="section awards" id="awards" data-shape="3">
      <SectionHead index="04" label="Achievements" title="Prizes from hackathons, robotics challenges and Project Days." />

      <div className="awards-summary">
        <Reveal className="medal-count">
          <span className="medal gold" aria-hidden="true">1</span>
          <span><b>{golds}×</b> first place</span>
        </Reveal>
        <Reveal delay={0.08} className="medal-count">
          <span className="medal silver" aria-hidden="true">2</span>
          <span><b>{silvers}×</b> second place</span>
        </Reveal>
        <Reveal delay={0.16} className="medal-count">
          <span className="medal plain" aria-hidden="true">✦</span>
          <span><b>Full</b> excellence scholarship</span>
        </Reveal>
        <Reveal delay={0.24} className="medal-count">
          <span className="medal plain" aria-hidden="true">HKN</span>
          <span><b>Life</b> member, IEEE-HKN</span>
        </Reveal>
      </div>

      <WinsReel />

      <ol className="board">
        {achievements.map((a, i) => (
          <motion.li
            key={a.title}
            className={`board-row place-${a.place} ${a.photo ? 'has-photo' : ''}`}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px 0px -40px 0px' }}
            transition={{ duration: 0.8, ease, delay: (i % 4) * 0.05 }}
            onPointerEnter={() => a.photo && setPreview(a.photo)}
            onPointerLeave={() => setPreview(null)}
            data-cursor="hover"
            data-cursor-label={a.photo ? 'Photo' : undefined}
          >
            <span className="board-rank">{rankLabel(a.place)}</span>
            <span className="board-title">{a.title}</span>
            <span className="board-detail">{a.detail}</span>
            <span className="board-date mono">{a.date}</span>
          </motion.li>
        ))}
      </ol>
      <HoverPreview src={preview} wide />
    </section>
  )
}
