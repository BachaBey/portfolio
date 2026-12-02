import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile, about, experience, achievements, projects, moreProjects, clubs, education } from '../data.js'
import { scrollToId } from './bits.jsx'
import { sound } from '../sound.js'
import { playViolin } from '../eggs.js'

/*
  A small fake shell. Open with ` (backtick) or the >_ button in the nav.
  `help` lists the public commands; a few more are hidden.
*/

const SECTIONS = { about: 'about', experience: 'experience', clubs: 'clubs', awards: 'awards', projects: 'projects', contact: 'contact', top: 'top', home: 'top' }
const COMMANDS = ['help', 'whoami', 'about', 'ls', 'cd', 'cat', 'projects', 'project', 'experience', 'awards', 'clubs', 'skills', 'contact', 'resume', 'github', 'linkedin', 'email', 'theme', 'sound', 'robot', 'neofetch', 'date', 'echo', 'history', 'clear', 'exit', 'sudo', 'violin', 'coffee', 'konami', 'stack']
const FILES = ['about.txt', 'experience/', 'clubs/', 'awards/', 'projects/', 'contact.txt', 'resume.pdf']

const A = ({ href, children }) => (
  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{children}</a>
)

const LOGO = [
  '   ▄▄▄▄▄▄▄   ',
  '  █ ▄▄▄▄▄ █  ',
  '  █ █ ● █ █  ',
  '  █ ▀▀▀▀▀ █  ',
  '   ▀▀█▀█▀▀   ',
  '   ▄█▀ ▀█▄   ',
]

function neofetch() {
  const rows = [
    ['', <b key="n" className="t-acc">amine@portfolio</b>],
    ['', '───────────────'],
    ['OS', 'Computer Systems Engineering, MedTech (Year 2)'],
    ['Host', 'South Mediterranean University, Tunis'],
    ['Role', 'Chair, IEEE SMU Student Branch'],
    ['Focus', 'Robotics · Embedded · AI · Fabrication'],
    ['Awards', `${achievements.length} awards & honors, ${achievements.filter((a) => a.place === 1).length}× first place`],
    ['Projects', `${projects.length + moreProjects.length}+ built`],
    ['Langs', about.languages.join(', ')],
    ['Shell', 'violin since 2010'],
  ]
  return (
    <div className="t-neo">
      <pre className="t-acc">{LOGO.join('\n')}</pre>
      <div>{rows.map(([k, v], i) => <div key={i}>{k && <span className="t-acc">{k}: </span>}{v}</div>)}</div>
    </div>
  )
}

export default function Terminal({ theme, onTheme }) {
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState([])
  const [input, setInput] = useState('')
  const [hist, setHist] = useState([])
  const [hIdx, setHIdx] = useState(-1)
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)
  const bodyRef = useRef(null)
  const idRef = useRef(0)
  const runRef = useRef(null)

  const print = (...nodes) => setLines((l) => [...l, ...nodes.map((n) => ({ id: idRef.current++, n }))])

  // open / close: ` key anywhere (not while typing in a field), or the nav button
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea/i.test(document.activeElement?.tagName || '') && document.activeElement !== inputRef.current
      if ((e.key === '`' || e.key === '~') && !typing) { e.preventDefault(); setOpen((o) => !o) }
      if (e.key === 'Escape') setOpen(false)
    }
    const onToggle = () => setOpen((o) => !o)
    const onRun = (e) => { setOpen(true); setTimeout(() => runRef.current?.(e.detail), 200) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('terminal:toggle', onToggle)
    window.addEventListener('terminal:run', onRun)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('terminal:toggle', onToggle); window.removeEventListener('terminal:run', onRun) }
  }, [])

  useEffect(() => {
    if (open) {
      sound.click()
      if (!lines.length) print(neofetch(), <span>Type <b className="t-acc">help</b> to see what I can do. Tab completes, ↑ ↓ browse history, Esc closes.</span>)
      setTimeout(() => inputRef.current?.focus(), 80)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => { bodyRef.current && (bodyRef.current.scrollTop = bodyRef.current.scrollHeight) }, [lines, open])

  const go = (id) => {
    if (matchMedia('(max-width: 700px)').matches) setOpen(false)
    setTimeout(() => scrollToId(id), 150)
  }

  const run = async (raw) => {
    const line = raw.trim()
    print(<span><span className="t-prompt">amine@portfolio:~$</span> {line}</span>)
    if (!line) return
    setHist((h) => [...h, line])
    const [cmd0, ...args] = line.split(/\s+/)
    const cmd = cmd0.toLowerCase()
    const arg = args.join(' ').toLowerCase()

    switch (cmd) {
      case 'help':
        print(
          <div className="t-grid">
            {[
              ['whoami', 'who I am, in one line'],
              ['about', 'the longer version'],
              ['ls / cd <section>', 'list sections / jump to one'],
              ['projects, project <n>', 'what I built'],
              ['experience', 'where I worked'],
              ['awards', 'podiums and honors'],
              ['clubs', 'leadership'],
              ['skills', 'tools I use'],
              ['contact', 'how to reach me'],
              ['resume', 'download my Resume'],
              ['github / linkedin / email', 'open a link'],
              ['theme [dark|light]', 'switch the theme'],
              ['sound [on|off]', 'toggle sound design'],
              ['robot', 'how to play with the arm'],
              ['neofetch, date, echo, history, clear, exit', ''],
            ].map(([c, d]) => <div key={c}><span className="t-acc">{c}</span><span className="t-dim">{d}</span></div>)}
          </div>,
          <span className="t-dim">Secret commands (try them and see what happens):</span>,
          <div className="t-ls">
            {['sudo hire amine', 'violin', 'coffee', 'rm -rf /', 'hi', 'konami', 'stack'].map((c) => <span key={c} className="t-acc">{c}</span>)}
          </div>
        )
        break
      case 'whoami':
        print(<span><b>{profile.name}</b>, {profile.role.toLowerCase()} at MedTech. Robotics first, then embedded systems and AI. Chair of IEEE SMU SB for 2026 and 2027.</span>)
        break
      case 'about':
        print(<span className="t-acc">{about.lead}</span>, ...about.paragraphs.map((p) => <span>{p}</span>))
        break
      case 'ls':
        print(<div className="t-ls">{FILES.map((f) => <span key={f} className={f.endsWith('/') ? 't-acc' : ''}>{f}</span>)}</div>)
        break
      case 'cd': case 'goto': case 'open': {
        const key = arg.replace(/[/~.]/g, '') || 'top'
        if (SECTIONS[key]) { print(<span className="t-dim">→ {key}</span>); go(SECTIONS[key]) }
        else { print(<span className="t-err">cd: no such section: {arg}</span>); sound.error() }
        break
      }
      case 'cat':
        if (arg === 'about.txt') print(...about.paragraphs.map((p) => <span>{p}</span>))
        else if (arg === 'contact.txt') run('contact')
        else if (arg === 'resume.pdf') print(<span className="t-dim">binary file. Try <b className="t-acc">resume</b> to download it.</span>)
        else if (FILES.includes(arg + '/') || FILES.includes(arg)) print(<span className="t-err">cat: {arg}: is a directory. Try <b>cd {arg.replace('/', '')}</b></span>)
        else { print(<span className="t-err">cat: {arg || '(nothing)'}: no such file</span>); sound.error() }
        break
      case 'projects':
        print(
          ...projects.map((p, i) => <span key={p.title}><span className="t-acc">[{i + 1}]</span> <b>{p.title}</b> <span className="t-dim">· {p.kicker}</span></span>),
          ...moreProjects.map((p) => <span key={p.title}><span className="t-dim"> + </span>{p.title} <span className="t-dim">· {p.meta}</span></span>),
          <span className="t-dim">Type <b className="t-acc">project 1</b> for details.</span>
        )
        break
      case 'project': {
        const p = projects[parseInt(arg, 10) - 1]
        if (!p) { print(<span className="t-err">project: pick a number from 1 to {projects.length}</span>); sound.error(); break }
        print(
          <b className="t-acc">{p.title}</b>,
          <span>{p.text}</span>,
          <span className="t-dim">{p.tags.join(' · ')}</span>,
          p.links.length ? <span>{p.links.map((l) => <span key={l.href}><A href={l.href}>{l.label} ↗</A>{'  '}</span>)}</span> : <span className="t-dim">{p.note}</span>,
          <span className="t-dim">Opening the close-up…</span>
        )
        setTimeout(() => window.dispatchEvent(new CustomEvent('project:open', { detail: p.title })), 500)
        break
      }
      case 'experience':
        print(...experience.map((x) => <span key={x.role + x.org}><span className="t-dim">{x.date.padEnd(20, ' ')}</span> <b>{x.role}</b>, {x.org} <span className="t-acc">[{x.type}]</span></span>))
        break
      case 'awards':
        print(...achievements.map((a) => (
          <span key={a.title}><span className="t-acc">{a.place === 1 ? '1st ' : a.place === 2 ? '2nd ' : typeof a.place === 'number' ? 'Top' + a.place : a.place === 'R' ? ' ★  ' : 'Cpt '}</span> {a.title} <span className="t-dim">· {a.date}</span></span>
        )))
        break
      case 'clubs':
        print(
          <span><b className="t-acc">{clubs.featured.role}</b>, {clubs.featured.org} <span className="t-dim">· {clubs.featured.date}</span></span>,
          ...clubs.roles.map((r) => <span key={r.org}><b>{r.role}</b>, {r.org} <span className="t-dim">· {r.date}</span></span>)
        )
        break
      case 'skills': {
        const all = [...new Set([...projects.flatMap((p) => p.tags), ...experience.flatMap((x) => x.tags)])]
        print(<div className="t-ls">{all.map((t) => <span key={t}>{t}</span>)}</div>)
        break
      }
      case 'education':
        print(...education.map((e) => <span key={e.school || e.title}>{Object.values(e).filter((v) => typeof v === 'string').join(' · ')}</span>))
        break
      case 'contact':
        print(
          <span><span className="t-acc">email   </span> <A href={`mailto:${profile.email}`}>{profile.email}</A></span>,
          <span><span className="t-acc">phone   </span> <A href={profile.phoneHref}>{profile.phone}</A></span>,
          <span><span className="t-acc">linkedin</span> <A href={profile.linkedin}>{profile.linkedin.replace('https://www.', '')}</A></span>,
          <span><span className="t-acc">github  </span> <A href={profile.github}>{profile.github.replace('https://', '')}</A></span>
        )
        break
      case 'resume': case 'cv': {
        if (cmd === 'cv') print(<span className="t-dim">It is called a Resume here 😉</span>)
        const a = document.createElement('a'); a.href = profile.resume; a.download = profile.resumeName; a.click()
        print(<span>Downloading <span className="t-acc">{profile.resumeName}</span>…</span>)
        break
      }
      case 'github': window.open(profile.github, '_blank'); print(<span className="t-dim">opening GitHub…</span>); break
      case 'linkedin': window.open(profile.linkedin, '_blank'); print(<span className="t-dim">opening LinkedIn…</span>); break
      case 'email': case 'mail': window.location.href = `mailto:${profile.email}`; print(<span className="t-dim">opening your mail app…</span>); break
      case 'theme': {
        const want = arg === 'dark' || arg === 'light' ? arg : theme === 'dark' ? 'light' : 'dark'
        if (want !== theme) onTheme()
        print(<span className="t-dim">theme → {want}</span>)
        break
      }
      case 'sound': {
        const v = arg === 'on' ? true : arg === 'off' ? false : !sound.on
        sound.set(v)
        print(<span className="t-dim">sound {v ? 'on 🔊' : 'off'}</span>)
        break
      }
      case 'robot':
        print(<span>Scroll to the top. Click near a glowing cube to grab it with the arm, drag, and let go to throw it. Stack all three for a surprise. On a phone: tap a cube, then tap where to drop it.</span>)
        go('top')
        break
      case 'neofetch': print(neofetch()); break
      case 'date': print(<span>{new Date().toString()}</span>); break
      case 'echo': print(<span>{args.join(' ')}</span>); break
      case 'history': print(...hist.map((h, i) => <span key={i}><span className="t-dim">{String(i + 1).padStart(3)}</span>  {h}</span>)); break
      case 'clear': setLines([]); break
      case 'exit': case 'quit': setOpen(false); break

      // ── not in `help` ──
      case 'violin': case 'music':
        print(<span className="t-acc">♪ ♫ ♪</span>); playViolin(); break
      case 'sudo':
        if (/hire/.test(arg)) {
          setBusy(true)
          print(<span className="t-dim">[sudo] checking credentials…</span>)
          const steps = ['scanning projects', 'counting podiums', 'verifying leadership', 'measuring coffee intake']
          for (let i = 0; i < steps.length; i++) {
            await new Promise((r) => setTimeout(r, 420))
            sound.key()
            print(<span><span className="t-acc">{'█'.repeat((i + 1) * 5).padEnd(20, '░')}</span> {steps[i]}…</span>)
          }
          await new Promise((r) => setTimeout(r, 400))
          sound.success()
          print(<span className="t-ok">Access granted. Excellent choice. Opening an email to me…</span>)
          setBusy(false)
          setTimeout(() => { window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Let's work together")}` }, 900)
        } else { print(<span className="t-err">Nice try. This incident will be reported to the IEEE SMU SB Chair (that is me).</span>); sound.error() }
        break
      case 'rm':
        print(<span className="t-err">rm: permission denied. This portfolio is protected by 3D-printed firewalls.</span>); sound.error(); break
      case 'hello': case 'hi': case 'hey': case 'salam': case 'bonjour':
        print(<span>Hi! 👋 Thanks for stopping by. Try <b className="t-acc">sudo hire amine</b>.</span>); break
      case 'coffee':
        print(<pre className="t-acc">{'   ( (\n    ) )\n  ........\n  |      |]\n  \\      /\n   `----\''}</pre>, <span className="t-dim">Fuel for late-night firmware debugging.</span>); break
      case 'konami':
        print(<span className="t-dim">↑ ↑ ↓ ↓ ← → ← → B A … try it outside the terminal.</span>); break
      case 'stack':
        print(<span className="t-dim">Stack all three cubes in the hero. Gently.</span>); break
      default:
        print(<span className="t-err">command not found: {cmd}. Type <b>help</b>.</span>)
        sound.error()
    }
  }

  runRef.current = run

  const onKeyDown = (e) => {
    if (busy) { e.preventDefault(); return }
    if (e.key === 'Enter') { run(input); setInput(''); setHIdx(-1) }
    else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!hist.length) return
      const i = hIdx < 0 ? hist.length - 1 : Math.max(0, hIdx - 1)
      setHIdx(i); setInput(hist[i])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (hIdx < 0) return
      const i = hIdx + 1
      if (i >= hist.length) { setHIdx(-1); setInput('') } else { setHIdx(i); setInput(hist[i]) }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const [c, ...rest] = input.split(' ')
      if (!rest.length) {
        const m = COMMANDS.filter((x) => x.startsWith(c.toLowerCase()))
        if (m.length === 1) setInput(m[0] + ' ')
        else if (m.length > 1) print(<div className="t-ls">{m.map((x) => <span key={x}>{x}</span>)}</div>)
      } else if (c === 'cd') {
        const m = Object.keys(SECTIONS).filter((x) => x.startsWith(rest.join(' ')))
        if (m.length === 1) setInput('cd ' + m[0])
      }
    } else if (e.key === '`') { e.preventDefault(); setOpen(false) }
    else if (e.key.length === 1) sound.key()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="term"
          role="dialog"
          aria-label="Terminal"
          data-lenis-prevent
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          onClick={() => inputRef.current?.focus()}
        >
          <div className="term-bar">
            <span className="term-dots"><button aria-label="Close terminal" onClick={() => setOpen(false)} /><i /><i /></span>
            <span className="term-title mono">amine@portfolio: ~</span>
            <button className="term-x mono" onClick={() => setOpen(false)} aria-label="Close terminal">esc</button>
          </div>
          <div className="term-body mono" ref={bodyRef}>
            {lines.map((l) => <div key={l.id} className="term-line">{l.n}</div>)}
            <div className="term-input">
              <span className="t-prompt">amine@portfolio:~$</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Terminal input"
                enterKeyHint="send"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
