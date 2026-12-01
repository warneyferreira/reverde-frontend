import { useId } from 'react'
import { motion } from 'motion/react'

// Controle segmentado estilo iOS; a pílula desliza entre as opções.
export default function Segmented({ value, onChange, options, label }) {
  const pillId = useId()
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={active ? 'segmented-item is-active' : 'segmented-item'}
            onClick={() => onChange(option.value)}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                className="segmented-pill"
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
              />
            )}
            <span className="segmented-label">
              {option.label}
              {option.count > 0 && <span className="segmented-count">{option.count}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
