import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Icon from '../Icon'
import { haptic } from '../../utils/haptics'
import { ToastContext } from './context'

const DURATION_MS = 2800

function ToastItem({ toast, onDismiss }) {
  const timer = useRef(null)

  useEffect(() => {
    timer.current = setTimeout(() => onDismiss(toast.id), toast.duration ?? DURATION_MS)
    return () => clearTimeout(timer.current)
  }, [toast, onDismiss])

  return (
    <motion.div
      layout
      role={toast.tone === 'error' ? 'alert' : 'status'}
      className={`toast toast--${toast.tone}`}
      initial={{ opacity: 0, y: -24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.6, bottom: 0.05 }}
      onDragEnd={(_, info) => {
        if (info.offset.y < -24 || info.velocity.y < -300) onDismiss(toast.id)
      }}
      onClick={() => onDismiss(toast.id)}
    >
      <span className="toast-icon">
        <Icon name={toast.tone === 'error' ? 'alert' : 'check'} size={16} strokeWidth={2.4} />
      </span>
      <span className="toast-text">{toast.message}</span>
    </motion.div>
  )
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const seq = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback((message, options = {}) => {
    const tone = options.tone || 'success'
    haptic(tone === 'error' ? 'warning' : 'success')
    seq.current += 1
    const id = seq.current
    setToasts((current) => [...current.slice(-2), { id, message, tone, duration: options.duration }])
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-stack" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((item) => (
            <ToastItem key={item.id} toast={item} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
