import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { experience } from '../data.js'
import { SectionHead, Reveal } from './bits.jsx'

function Item({ job, i }) {
  return (
    <motion.article
      className="job"
      initial={{ opacity: 0, x: 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-80px 0px -80px 0px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={`job-node ${job.current ? 'is-current' : ''}`} aria-hidden="true" />
      <div className="job-side">
        <span className="mono job-date">{job.date}</span>
        <span className="job-badges">
          {job.type && <span className={`job-type t-${job.type.split(' ')[0].toLowerCase()}`}>{job.type}</span>}
          {job.current && <span className="badge-now">Now</span>}
        </span>
      </div>
      <div className="job-body">
        <span className="job-num mono">{String(i + 1).padStart(2, '0')}</span>
        <h3>{job.role}</h3>
        <p className="job-org">{job.org}</p>
        <ul>
          {job.points.map((p, k) => <li key={k}>{p}</li>)}
        </ul>
        <div className="tags">
          {job.tags.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      </div>
    </motion.article>
  )
}

export default function Experience() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })

  return (
    <section className="section experience" id="experience" data-shape="2">
      <SectionHead
        index="02"
        label="Experience"
        title="Seven roles across healthtech, IoT security, 3D printing and student services."
        sub="Internships, part-time jobs and my own business, most recent first."
      />
      <div className="timeline" ref={ref}>
        <div className="timeline-rail" aria-hidden="true">
          <motion.div className="timeline-fill" style={{ scaleY: fill }} />
        </div>
        {experience.map((job, i) => <Item key={job.role + job.org} job={job} i={i} />)}
      </div>
      <Reveal className="exp-note mono">// full details in my Resume ↑</Reveal>
    </section>
  )
}
