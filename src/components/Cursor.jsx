import { useEffect, useRef } from 'react'

// dot + trailing ring. The ring grows on links and can show a short label.
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (matchMedia('(hover: none), (pointer: coarse)').matches) return
    document.documentElement.classList.add('has-cursor')
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf
    const move = (e) => {
      x = e.clientX; y = e.clientY
      dot.current.style.transform = `translate(${x}px, ${y}px)`
      const t = e.target.closest?.('a, button, [data-cursor]')
      const text = t?.dataset?.cursorLabel || ''
      ring.current.classList.toggle('is-hover', !!t)
      ring.current.classList.toggle('has-label', !!text)
      label.current.textContent = text
    }
    const down = () => ring.current.classList.add('is-down')
    const up = () => ring.current.classList.remove('is-down')
    const hide = () => { ring.current.style.opacity = 0; dot.current.style.opacity = 0 }
    const show = () => { ring.current.style.opacity = ''; dot.current.style.opacity = '' }
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16
      ring.current.style.transform = `translate(${rx}px, ${ry}px)`
      raf = requestAnimationFrame(loop)
    }
    loop()
    addEventListener('pointermove', move)
    addEventListener('pointerdown', down)
    addEventListener('pointerup', up)
    document.addEventListener('pointerleave', hide)
    document.addEventListener('pointerenter', show)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', down)
      removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', hide)
      document.removeEventListener('pointerenter', show)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
      <div className="cursor-ring" ref={ring} aria-hidden="true"><span ref={label} /></div>
    </>
  )
}
