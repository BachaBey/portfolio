import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// small message pill at the bottom of the screen: window.dispatchEvent(new CustomEvent('toast', { detail: 'text' }))
export default function Toast() {
  const [msg, setMsg] = useState(null)
  useEffect(() => {
    let timer
    const on = (e) => {
      setMsg({ text: e.detail, id: Date.now() })
      clearTimeout(timer)
      timer = setTimeout(() => setMsg(null), 3600)
    }
    window.addEventListener('toast', on)
    return () => { window.removeEventListener('toast', on); clearTimeout(timer) }
  }, [])
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg.id}
            className="toast"
            initial={{ y: 30, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <span className="toast-dot" />{msg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
