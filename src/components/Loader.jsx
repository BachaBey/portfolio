import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const LINES = [
  'G28 ; home all axes',
  'M104 S215 ; heat nozzle',
  'M140 S60 ; heat bed',
  'G1 Z0.2 F3000',
  '; slicing mohamed_amine_bacha.gcode',
]

// a short "printer boot" intro. It counts layers instead of percent.
export default function Loader({ onDone }) {
  const [layer, setLayer] = useState(0)
  const [show, setShow] = useState(true)
  const total = 280

  useEffect(() => {
    let raf, start
    const dur = 1900
    const tick = (t) => {
      start ??= t
      const p = Math.min(1, (t - start) / dur)
      const e = 1 - Math.pow(1 - p, 3)
      setLayer(Math.round(e * total))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setTimeout(() => setShow(false), 250)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="loader"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="loader-gcode">
            {LINES.map((l, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.18, duration: 0.4 }}
              >
                {l}
              </motion.div>
            ))}
          </div>
          <div className="loader-count">
            <span className="loader-num">{String(layer).padStart(3, '0')}</span>
            <span className="loader-total">/ {total} layers</span>
          </div>
          <div className="loader-bar"><span style={{ transform: `scaleX(${layer / total})` }} /></div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
