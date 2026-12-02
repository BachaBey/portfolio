import { motion } from 'framer-motion'
import { useState } from 'react'
import { profile } from '../data.js'
import { SectionHead, Reveal, SplitText, Magnetic, Arrow, scrollToId } from './bits.jsx'

const Icon = {
  linkedin: <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z" fill="currentColor" />,
  mail: <path d="M3 5.5h18v13H3v-13Zm0 .5 9 7 9-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />,
  github: <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.1-1.47-1.1-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" fill="currentColor" />,
  phone: <path d="M6.6 3h3l1.5 4.5-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2L21 14.4v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />,
}

// words slide up on reveal; each letter hops when the cursor touches it
function BouncyText({ text, className }) {
  const words = text.split(' ')
  return (
    <motion.p className={className} initial="hidden" whileInView="show" viewport={{ once: true }}
      transition={{ staggerChildren: 0.06 }} aria-label={text}>
      {words.map((w, i) => (
        <span className="mask" key={i} aria-hidden="true">
          <motion.span className="mask-inner" variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            {[...w].map((c, k) => <span className="bchar" key={k}>{c}</span>)}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </motion.p>
  )
}

// lets long values (the email) wrap only before '@' or '/' instead of mid-word
const breakAt = (v) => v.split(/(?=[@/])/).map((part, i) => <span key={i} className="nobr">{part}{'​'}</span>)



export default function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch {}
  }

  const cards = [
    { k: 'linkedin', label: 'LinkedIn', value: 'in/mohamed-amine-bacha', href: profile.linkedin },
    { k: 'mail', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { k: 'github', label: 'GitHub', value: '@BachaBey', href: profile.github },
    { k: 'phone', label: 'Phone', value: profile.phone, href: profile.phoneHref },
  ]

  return (
    <section className="section contact" id="contact" data-shape="5">
      <SectionHead index="06" label="Contact" title="Have a project, an internship, a job opportunity or an event in mind?" />

      <div className="contact-big">
        <BouncyText className="contact-shout" text="Let's build something real." />
        <Reveal className="contact-mail">
          <a href={`mailto:${profile.email}`} data-cursor="hover" data-cursor-label="Write">{profile.email}</a>
          <button className="copy" onClick={copy} data-cursor="hover">{copied ? 'Copied ✓' : 'Copy'}</button>
        </Reveal>
      </div>

      <div className="contact-grid">
        {cards.map((c, i) => (
          <Reveal key={c.k} delay={i * 0.07}>
            <a className="contact-card" href={c.href} target={c.k === 'linkedin' || c.k === 'github' ? '_blank' : undefined} rel="noreferrer" data-cursor="hover">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{Icon[c.k]}</svg>
              <span className="cc-label mono">{c.label}</span>
              <span className="cc-value">{breakAt(c.value)}</span>
              <Arrow />
            </a>
          </Reveal>
        ))}
      </div>

      <Reveal className="contact-cv">
        <Magnetic>
          <a className="btn btn-solid btn-lg" href={profile.resume} download={profile.resumeName} data-cursor="hover">
            Download my Resume (PDF)
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 1v10M3.5 6.5 8 11l4.5-4.5M2 14.5h12" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
          </a>
        </Magnetic>
      </Reveal>

      <footer className="footer">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span className="mono">Built from scratch · React + Three.js</span>
        <button onClick={() => scrollToId('top')} data-cursor="hover">Back to top ↑</button>
      </footer>
    </section>
  )
}
