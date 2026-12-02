/*
  All sounds are synthesized with the Web Audio API: no audio files to load.
  Sound is off by default; the choice is remembered in localStorage.
*/

let ctx = null
let master = null
let space = null // small echo send, gives notes some room
let servo = null
let enabled = false
try { enabled = localStorage.getItem('sound') === 'on' } catch {}
const subs = new Set()

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)
    // echo: delay with feedback, filtered so it stays soft
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.19
    const fb = ctx.createGain(); fb.gain.value = 0.32
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200
    space = ctx.createGain(); space.gain.value = 0.35
    space.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(master)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

let noiseBuf = null
function noise() {
  const c = ac()
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const s = c.createBufferSource()
  s.buffer = noiseBuf
  return s
}

function tone({ freq = 880, type = 'sine', dur = 0.08, vol = 0.12, slide = 0, attack = 0.003, when = 0, wet = 0, force = false }) {
  if (!enabled && !force) return
  const c = ac(); if (!c) return
  const t = c.currentTime + when
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(master)
  if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(space) }
  o.start(t); o.stop(t + dur + 0.05)
}

function hiss({ dur = 0.05, vol = 0.1, type = 'highpass', freq = 3000, q = 0.7, sweep = 0, when = 0 }) {
  if (!enabled) return
  const c = ac(); if (!c) return
  const t = c.currentTime + when
  const s = noise()
  const f = c.createBiquadFilter()
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f); f.connect(g); g.connect(master)
  s.start(t); s.stop(t + dur + 0.02)
}

export const sound = {
  get on() { return enabled },
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn) },
  set(v) {
    enabled = v
    try { localStorage.setItem('sound', v ? 'on' : 'off') } catch {}
    if (v) { ac(); this.chime() } else if (servo) servo.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
    subs.forEach((f) => f(v))
  },
  toggle() { this.set(!enabled) },

  hover() { tone({ freq: 2100, dur: 0.035, vol: 0.025 }) },
  click() { hiss({ dur: 0.03, vol: 0.12, freq: 2500 }); tone({ freq: 520, type: 'triangle', dur: 0.06, vol: 0.06, slide: 0.7 }) },
  key() { hiss({ dur: 0.018, vol: 0.05, freq: 3800 }) },
  chime() { [659, 988, 1319].forEach((f, i) => tone({ freq: f, dur: 0.35, vol: 0.06, when: i * 0.07, wet: 0.5 })) },
  whoosh() { hiss({ dur: 0.6, vol: 0.18, type: 'bandpass', freq: 300, sweep: 4000, q: 1.2 }) },
  grip() {
    hiss({ dur: 0.025, vol: 0.2, freq: 1800 })
    tone({ freq: 240, type: 'square', dur: 0.05, vol: 0.04, slide: 0.5 })
    hiss({ dur: 0.02, vol: 0.12, freq: 2600, when: 0.045 })
  },
  release() { tone({ freq: 180, type: 'square', dur: 0.05, vol: 0.03, slide: 1.6 }); hiss({ dur: 0.02, vol: 0.1, freq: 2200 }) },
  thud(i = 1) {
    const v = Math.min(1, i)
    tone({ freq: 110, dur: 0.18, vol: 0.22 * v, slide: 0.45 })
    hiss({ dur: 0.08, vol: 0.12 * v, type: 'lowpass', freq: 700 })
  },
  success() { [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.4, vol: 0.07, when: i * 0.09, wet: 0.6 })) },
  error() { tone({ freq: 180, type: 'sawtooth', dur: 0.14, vol: 0.04, slide: 0.7 }) },

  // continuous motor whine that follows the arm's speed
  servo(speed) {
    if (!enabled || !ctx) return
    if (!servo) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'
      const o2 = ctx.createOscillator(); o2.type = 'square'
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3
      const g = ctx.createGain(); g.gain.value = 0
      o.connect(bp); o2.connect(bp); bp.connect(g); g.connect(master)
      o.start(); o2.start()
      servo = { o, o2, g, bp }
    }
    const s = Math.min(speed, 3)
    const t = ctx.currentTime
    servo.o.frequency.setTargetAtTime(90 + s * 70, t, 0.05)
    servo.o2.frequency.setTargetAtTime(181 + s * 140, t, 0.05)
    servo.bp.frequency.setTargetAtTime(700 + s * 500, t, 0.08)
    servo.g.gain.setTargetAtTime(s > 0.08 ? Math.min(0.045, s * 0.022) : 0, t, 0.06)
  },

  // a bowed-string voice: two detuned saws, a body filter, delayed vibrato
  violin(notes, onNote) {
    const c = ac(); if (!c) return
    let at = c.currentTime + 0.05
    notes.forEach(([freq, beats], i) => {
      const dur = beats * 0.36
      const t = at
      const g = c.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.16, t + 0.07)
      g.gain.setValueAtTime(0.13, t + dur * 0.6)
      g.gain.linearRampToValueAtTime(0, t + dur + 0.12)
      const body = c.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 2600; body.Q.value = 1.5
      const peak = c.createBiquadFilter(); peak.type = 'peaking'; peak.frequency.value = 1100; peak.gain.value = 6
      const lfo = c.createOscillator(); lfo.frequency.value = 5.6
      const depth = c.createGain(); depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(freq * 0.007, t + 0.25)
      lfo.connect(depth)
      ;[1, 1.004].forEach((k) => {
        const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq * k
        depth.connect(o.frequency)
        o.connect(body); o.start(t); o.stop(t + dur + 0.2)
      })
      lfo.start(t); lfo.stop(t + dur + 0.2)
      body.connect(peak); peak.connect(g); g.connect(master)
      const w = c.createGain(); w.gain.value = 0.7; g.connect(w); w.connect(space)
      if (onNote) setTimeout(() => onNote(i), (t - c.currentTime) * 1000)
      at += dur
    })
    return (at - c.currentTime) * 1000
  },
}

// hover and click ticks on anything interactive
if (typeof window !== 'undefined') {
  let last = null, lastT = 0
  window.addEventListener('pointerover', (e) => {
    if (!enabled || e.pointerType !== 'mouse') return
    const el = e.target.closest?.('a, button, [data-cursor]')
    if (!el || el === last) return
    last = el
    const now = performance.now()
    if (now - lastT > 45) { lastT = now; sound.hover() }
  })
  window.addEventListener('pointerout', (e) => { if (!e.relatedTarget?.closest?.('a, button, [data-cursor]')) last = null })
  window.addEventListener('click', (e) => { if (enabled && e.target.closest?.('a, button')) sound.click() }, true)
}
