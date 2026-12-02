import { useEffect, useRef } from 'react'

// every click / tap throws a small burst of sparks and a ring, like a solder joint
export default function Sparks() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    let parts = [], rings = [], raf = 0, running = false
    const dpr = Math.min(devicePixelRatio, 2)
    const resize = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr }
    resize()
    addEventListener('resize', resize)
    const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff5a1f'

    const loop = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      parts = parts.filter((p) => p.life > 0)
      rings = rings.filter((r) => r.life > 0)
      for (const r of rings) {
        r.life -= 0.035; r.rad += (r.max - r.rad) * 0.16
        ctx.strokeStyle = r.color; ctx.globalAlpha = Math.max(0, r.life); ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.arc(r.x, r.y, r.rad, 0, Math.PI * 2); ctx.stroke()
      }
      for (const p of parts) {
        p.life -= p.decay; p.vy += 0.22; p.vx *= 0.97; p.vy *= 0.97
        const nx = p.x + p.vx, ny = p.y + p.vy
        ctx.strokeStyle = p.color; ctx.globalAlpha = Math.max(0, p.life); ctx.lineWidth = p.w
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke()
        p.x = nx; p.y = ny
      }
      ctx.globalAlpha = 1
      if (parts.length || rings.length) raf = requestAnimationFrame(loop)
      else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight) }
    }

    const burst = (e, big = false) => {
      const c = accent()
      const n = big ? 60 : 16
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.4
        const sp = (3 + Math.random() * 5) * (big ? 1.6 : 1)
        parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, life: 1, decay: 0.025 + Math.random() * 0.02, w: 1 + Math.random() * 1.5, color: i % 3 ? c : '#ffd27a' })
      }
      rings.push({ x: e.clientX, y: e.clientY, rad: 2, max: big ? 120 : 46, life: 1, color: c })
      if (!running) { running = true; raf = requestAnimationFrame(loop) }
    }
    const onDown = (e) => burst(e)
    const onEvent = (e) => burst({ clientX: e.detail.x, clientY: e.detail.y }, e.detail.big)
    addEventListener('pointerdown', onDown)
    addEventListener('sparks:burst', onEvent)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointerdown', onDown); removeEventListener('sparks:burst', onEvent); removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="sparks" aria-hidden="true" />
}
