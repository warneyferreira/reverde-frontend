import { useId, useState } from 'react'
import Icon from './Icon'
import { STATUS_OFERTA_LABEL, STATUS_SOLICITACAO_LABEL } from '../utils/constants'

const TONE = {
  ABERTA: 'green',
  RESERVADA: 'amber',
  CONCLUIDA: 'blue',
  EXPIRADA: 'grey',
  CANCELADA: 'grey',
  PENDENTE: 'amber',
  ACEITA: 'green',
  RECUSADA: 'red',
}

export function StatusPill({ status, kind = 'oferta', children }) {
  const label =
    children || (kind === 'oferta' ? STATUS_OFERTA_LABEL[status] : STATUS_SOLICITACAO_LABEL[status]) || status
  return <span className={`pill pill--${TONE[status] || 'grey'}`}>{label}</span>
}

export function Skeleton({ height = 72, radius, count = 1 }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="skeleton" style={{ height, borderRadius: radius }} aria-hidden="true" />
  ))
}

export function LoadingList({ count = 3, height = 84, label = 'Carregando' }) {
  return (
    <div className="stack" role="status" aria-label={label}>
      <Skeleton count={count} height={height} />
    </div>
  )
}

export function Spinner({ size = 18 }) {
  return <span className="spinner" style={{ width: size, height: size }} aria-hidden="true" />
}

export function EmptyState({ art, icon, title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-art">{art || <Icon name={icon || 'info'} size={30} />}</div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  )
}

export function ErrorNote({ message, onRetry }) {
  if (!message) return null
  return (
    <div className="note note--error" role="alert">
      <Icon name="alert" size={18} />
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="note-action" onClick={onRetry}>
          Tentar de novo
        </button>
      )}
    </div>
  )
}

export function TextField({ label, error, hint, suffix, id: givenId, className = '', ...input }) {
  const autoId = useId()
  const id = givenId || autoId
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const Tag = input.rows ? 'textarea' : 'input'
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label htmlFor={id}>{label}</label>
      <div className="field-control">
        <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...input} />
        {suffix && <span className="field-suffix">{suffix}</span>}
      </div>
      {error ? (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="field-hint" id={`${id}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function PasswordField(props) {
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      suffix={
        <button
          type="button"
          className="field-toggle"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={20} />
        </button>
      }
    />
  )
}

export function Switch({ checked, onChange, label, error, id: givenId }) {
  const autoId = useId()
  const id = givenId || autoId
  return (
    <div className={`switch-row ${error ? 'has-error' : ''}`.trim()}>
      <label htmlFor={id} className="switch-label">
        {label}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export function Avatar({ name = '', size = 40 }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'RV'
  let hue = 0
  for (const char of name) hue = (hue * 31 + char.charCodeAt(0)) % 360
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), '--avatar-hue': hue }}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}
