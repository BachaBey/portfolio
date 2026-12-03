import { useRef, useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { projects, moreProjects, profile, closeups } from '../data.js'
import { SectionHead, Reveal, Arrow, ease } from './bits.jsx'

// generative cover per project: concentric "print layers" in the project colour
function Cover({ seed, accent }) {
  const rings = Array.from({ length: 14 }, (_, i) => i)
  const shapes = ['circle', 'square', 'hex', 'tri']
  const kind = shapes[seed % shapes.length]
  const path = (r) => {
    if (kind === 'circle') return `M ${100 - r} 100 a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`
    const n = kind === 'square' ? 4 : kind === 'hex' ? 6 : 3
    const off = kind === 'square' ? Math.PI / 4 : -Math.PI / 2
    return Array.from({ length: n }, (_, k) => {
      const a = off + (k / n) * Math.PI * 2
      return `${k ? 'L' : 'M'} ${100 + Math.cos(a) * r} ${100 + Math.sin(a) * r}`
    }).join(' ') + ' Z'
  }
  return (
    <svg className="cover" viewBox="0 0 200 200" aria-hidden="true">
      {rings.map((i) => (
        <path
          key={i}
          d={path(8 + i * 6.5)}
          fill="none"
          stroke={i % 4 === 0 ? accent : 'currentColor'}
          strokeOpacity={i % 4 === 0 ? 0.9 : 0.18}
          strokeWidth={i % 4 === 0 ? 1.4 : 0.8}
          style={{ '--i': i }}
          className="cover-ring"
        />
      ))}
      <circle cx="100" cy="100" r="3" fill={accent} />
    </svg>
  )
}

function Media({ media, title }) {
  const imgs = media.images
  if (media.kind === 'phones') {
    return (
      <div className={`media-phones n-${imgs.length}`}>
        {imgs.map((src, k) => (
          <div className="phone" key={src} style={{ '--k': k - (imgs.length - 1) / 2, '--ak': Math.abs(k - (imgs.length - 1) / 2), zIndex: 10 - Math.abs(k - (imgs.length - 1) / 2) * 2 }}>
            <img src={src} alt={`${title} screen ${k + 1}`} loading="lazy" />
          </div>
        ))}
      </div>
    )
  }
  if (media.kind === 'browser') {
    return (
      <div className="media-browser">
        <div className="browser-bar"><i /><i /><i /></div>
        <div className="browser-view">
          {imgs.map((src, k) => <img key={src} src={src} alt={`${title} screen ${k + 1}`} loading="lazy" className={k ? 'alt' : ''} />)}
        </div>
      </div>
    )
  }
  return (
    <div className="media-wide">
      {imgs.map((src, k) => <img key={src} src={src} alt={`${title} screenshot ${k + 1}`} loading="lazy" className={k ? 'alt' : ''} />)}
    </div>
  )
}

const isTouch = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches

function ProjectCard({ p, i, onOpen }) {
  const ref = useRef(null)
  // on touch screens there is no hover, so the card "wakes up" when it sits in the middle of the screen
  const [touch] = useState(isTouch)
  const centered = useInView(ref, { margin: '-40% 0px -40% 0px' })
  const live = touch && centered
  const onMove = (e) => {
    if (matchMedia('(hover: none)').matches) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    ref.current.style.setProperty('--mx', `${x * 100}%`)
    ref.current.style.setProperty('--my', `${y * 100}%`)
    ref.current.style.setProperty('--rx', `${(0.5 - y) * 6}deg`)
    ref.current.style.setProperty('--ry', `${(x - 0.5) * 8}deg`)
  }
  const onLeave = () => {
    ref.current.style.setProperty('--rx', '0deg')
    ref.current.style.setProperty('--ry', '0deg')
  }

  return (
    <motion.article
      className={`project ${live ? 'is-live' : ''}`}
      ref={ref}
      style={{ '--accent-p': p.accent }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={(e) => { if (!e.target.closest('a')) onOpen(i) }}
      data-cursor="hover"
      data-cursor-label="Close-up"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px 0px -60px 0px' }}
      variants={{ hidden: { opacity: 0, y: 60 }, show: { opacity: 1, y: 0 } }}
      transition={{ duration: 1, ease, delay: (i % 2) * 0.1 }}
    >
      <div className="project-inner">
        <motion.div
          className={`project-cover ${p.media ? 'has-media kind-' + p.media.kind : ''}`}
          variants={{ hidden: { clipPath: 'inset(100% 0 0 0)' }, show: { clipPath: 'inset(0% 0 0 0)' } }}
          transition={{ duration: 1.2, ease, delay: 0.15 + (i % 2) * 0.1 }}
        >
          {p.media ? <Media media={p.media} title={p.title} /> : <Cover seed={i} accent={p.accent} />}
          {!p.media && p.note && <span className="cover-note mono">{p.note}</span>}
          <span className="project-idx mono">P/{String(i + 1).padStart(2, '0')}</span>
        </motion.div>
        <div className="project-body">
          <span className="mono kicker">{p.kicker}</span>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
          <div className="tags">{p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
          <div className="project-links">
            <button className="closeup-btn" onClick={(e) => { e.stopPropagation(); onOpen(i) }} data-cursor="hover">
              Close-up <span aria-hidden="true">+</span>
            </button>
            {p.links.length ? p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" data-cursor="hover" data-cursor-label="Open">
                {l.label} <Arrow />
              </a>
            )) : <span className="mono muted">{p.note || 'Code private'}</span>}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

// full-screen close-up of one project: gallery + problem / what I built / result
function Closeup({ i, onClose, onGo }) {
  const p = projects[i]
  const c = closeups[p.title] || { gallery: [], built: [] }
  const gallery = c.gallery || []
  const [k, setK] = useState(0)
  const [dir, setDir] = useState(1)
  const n = gallery.length
  const step = (d) => { if (n > 1) { setDir(d); setK((x) => (x + d + n) % n) } }

  useEffect(() => { setK(0) }, [i])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const prev = (i - 1 + projects.length) % projects.length
  const next = (i + 1) % projects.length
  const g = gallery[k]

  return (
    <motion.div className="cu-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <div className="cu-backdrop" onClick={onClose} />
      <motion.div
        className="cu"
        role="dialog"
        aria-modal="true"
        aria-label={`${p.title} close-up`}
        style={{ '--accent-p': p.accent }}
        data-lenis-prevent
        key={p.title}
        initial={{ y: 80, opacity: 0, clipPath: 'inset(12% 6% 0% 6% round 28px)' }}
        animate={{ y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.75, ease }}
      >
        <header className="cu-head">
          <div>
            <motion.span className="mono kicker" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25, duration: 0.6, ease }}>
              P/{String(i + 1).padStart(2, '0')} · {p.kicker}
            </motion.span>
            <h2 className="cu-title">
              {p.title.split(' ').map((w, j) => (
                <span className="mask" key={j}>
                  <motion.span className="mask-inner" initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ delay: 0.2 + j * 0.06, duration: 0.8, ease }}>{w}</motion.span>{' '}
                </span>
              ))}
            </h2>
          </div>
          <button className="cu-close" onClick={onClose} aria-label="Close" data-cursor="hover">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.6" /></svg>
          </button>
        </header>

        <div className="cu-grid">
          <div className="cu-gallery">
            <div className={`cu-stage ${g?.tall ? 'is-tall' : ''}`}>
              {n ? (
                <AnimatePresence initial={false} custom={dir} mode="popLayout">
                  <motion.img
                    key={g.src}
                    src={g.src}
                    alt={g.caption}
                    custom={dir}
                    initial={{ x: dir * 80, opacity: 0, scale: 0.96 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    exit={{ x: dir * -80, opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, ease }}
                    drag={n > 1 ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.4}
                    onDragEnd={(e, info) => { if (info.offset.x < -60) step(1); else if (info.offset.x > 60) step(-1) }}
                  />
                </AnimatePresence>
              ) : (
                <div className="cu-cover"><Cover seed={i} accent={p.accent} /><span className="mono">{p.note || 'No screenshots yet'}</span></div>
              )}
              {n > 1 && (
                <>
                  <button className="cu-arrow is-l" onClick={() => step(-1)} aria-label="Previous image" data-cursor="hover">←</button>
                  <button className="cu-arrow is-r" onClick={() => step(1)} aria-label="Next image" data-cursor="hover">→</button>
                </>
              )}
            </div>
            {n > 0 && (
              <div className="cu-caption mono">
                <span>{g.caption}</span>
                <span>{String(k + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
              </div>
            )}
            {n > 1 && (
              <div className="cu-thumbs">
                {gallery.map((x, j) => (
                  <button key={x.src} className={j === k ? 'is-on' : ''} onClick={() => { setDir(j > k ? 1 : -1); setK(j) }} aria-label={x.caption} data-cursor="hover">
                    <img src={x.src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="cu-story">
            {[
              ['The problem', <p key="p">{c.problem}</p>],
              ['What I built', <ul key="b">{c.built.map((b) => <li key={b}>{b}</li>)}</ul>],
              ['Result', <p key="r" className="cu-result">{c.result}</p>],
            ].map(([h, body], j) => (
              <motion.section key={h} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + j * 0.1, duration: 0.7, ease }}>
                <h4 className="mono"><span>0{j + 1}</span>{h}</h4>
                {body}
              </motion.section>
            ))}
            <motion.div className="cu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              <div className="tags">{p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
              {p.links.length > 0 && (
                <div className="cu-links">
                  {p.links.map((l) => <a key={l.href} className="btn btn-ghost" href={l.href} target="_blank" rel="noreferrer" data-cursor="hover">{l.label} <Arrow /></a>)}
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <nav className="cu-nav">
          <button onClick={() => onGo(prev)} data-cursor="hover"><span className="mono">← Previous</span>{projects[prev].title}</button>
          <button onClick={() => onGo(next)} data-cursor="hover" className="is-next"><span className="mono">Next →</span>{projects[next].title}</button>
        </nav>
      </motion.div>
    </motion.div>
  )
}

// small image that follows the cursor over the "more" list
export function HoverPreview({ src, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const move = (e) => { if (ref.current) ref.current.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 90}px)` }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <div className={`hover-preview ${wide ? "is-wide" : ""} ${src ? "is-on" : ""}`} ref={ref} aria-hidden="true">
      {src && <img src={src} alt="" />}
    </div>
  )
}

export default function Projects() {
  const [preview, setPreview] = useState(null)
  const [open, setOpen] = useState(-1)

  // lock the page while a close-up is open
  useEffect(() => {
    const on = open >= 0
    document.documentElement.classList.toggle('modal-open', on)
    if (window.__lenis) on ? window.__lenis.stop() : window.__lenis.start()
  }, [open])
  // the terminal's `project <n>` opens a close-up too
  useEffect(() => {
    const on = (e) => { const k = projects.findIndex((p) => p.title === e.detail); if (k >= 0) setOpen(k) }
    window.addEventListener('project:open', on)
    return () => window.removeEventListener('project:open', on)
  }, [])
  return (
    <section className="section projects" id="projects" data-shape="4">
      <SectionHead
        index="05"
        label="Projects"
        title="Selected work. Most of it runs on real hardware."
        sub="All my repositories are public on GitHub."
      />
      <div className="project-grid">
        {projects.map((p, i) => <ProjectCard key={p.title} p={p} i={i} onOpen={setOpen} />)}
      </div>
      {createPortal(
        <AnimatePresence>
          {open >= 0 && <Closeup key="cu" i={open} onClose={() => setOpen(-1)} onGo={setOpen} />}
        </AnimatePresence>,
        document.body
      )}

      <Reveal className="more">
        <h3 className="more-title">More from the workbench</h3>
        <ul>
          {moreProjects.map((m) => (
            <li key={m.title}>
              <a href={m.href} target="_blank" rel="noreferrer" data-cursor="hover"
                onPointerEnter={() => m.preview && setPreview(m.preview)} onPointerLeave={() => setPreview(null)}>
                <span className="more-name">{m.title}</span>
                <span className="more-meta">{m.meta}</span>
                <span className="more-tags mono">{m.tags}</span>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
        <HoverPreview src={preview} />
        <a className="btn btn-ghost more-gh" href={profile.github} target="_blank" rel="noreferrer" data-cursor="hover">
          All repositories on GitHub <Arrow />
        </a>
      </Reveal>
    </section>
  )
}
