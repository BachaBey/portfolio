import { sound } from './sound.js'

// Beethoven's "Ode to Joy" (public domain), in G major: [frequency, beats]
const ODE = [
  [494, 1], [494, 1], [523, 1], [587, 1], [587, 1], [523, 1], [494, 1], [440, 1],
  [392, 1], [392, 1], [440, 1], [494, 1], [494, 1.5], [440, 0.5], [440, 2],
]

let playing = false

// particles become a violin and play a few bars. I have played the violin since 2010.
export function playViolin() {
  if (playing) return
  playing = true
  const ms = (sound.violin(ODE, () => window.dispatchEvent(new Event('egg:beat'))) || 6500) + 1500
  window.dispatchEvent(new CustomEvent('egg:violin', { detail: { ms } }))
  window.dispatchEvent(new CustomEvent('toast', { detail: 'Easter egg: I have played the violin since 2010.' }))
  setTimeout(() => { playing = false }, ms)
}

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

export function installEggs() {
  let i = 0
  const onKey = (e) => {
    const k = e.key.toLowerCase()
    i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0
    if (i === KONAMI.length) { i = 0; playViolin() }
  }
  window.addEventListener('keydown', onKey)

  // a note for whoever opens the dev tools
  console.log(
    '%cHey, fellow developer 👋%c\nThis site was built from scratch: React, three.js and a lot of particles.\nPress ` (backtick) to open the terminal. There are a few hidden commands in there.\n— Mohamed Amine',
    'font: 700 16px system-ui; color: #ff5a1f',
    'font: 13px ui-monospace, monospace; color: inherit'
  )
  return () => window.removeEventListener('keydown', onKey)
}
