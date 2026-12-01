import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'

const SPRING = { type: 'spring', duration: 0.45, bounce: 0 }

// Bottom sheet modal: arraste pela alça para fechar, toque fora ou Esc.
export default function Sheet({ open, onClose, title, description, children, footer }) {
  const controls = useDragControls()
  const titleId = useId()
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    const frame = requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [open, onClose])

  const startDrag = (event) => controls.start(event)

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="sheet-root" key="sheet">
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%', transition: { type: 'spring', duration: 0.32, bounce: 0 } }}
            transition={SPRING}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.9 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 450) onClose()
            }}
          >
            <div className="sheet-handle" onPointerDown={startDrag}>
              <span />
            </div>
            {title && (
              <div className="sheet-head" onPointerDown={startDrag}>
                <h2 id={titleId}>{title}</h2>
                {description && <p>{description}</p>}
              </div>
            )}
            <div className="sheet-body">{children}</div>
            {footer && <div className="sheet-footer">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
