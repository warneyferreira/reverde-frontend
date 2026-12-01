import Icon from './Icon'

export function Spinner({ size = 22, label = 'Carregando' }) {
  return (
    <span className="spinner" style={{ width: size, height: size }} role="status" aria-label={label} />
  )
}

export function LoadingScreen({ label = 'Carregando' }) {
  return (
    <div className="loading-screen">
      <span className="loading-leaf" aria-hidden="true">
        <Icon name="leaf" size={30} />
      </span>
      <Spinner size={26} label={label} />
      <p>{label}</p>
    </div>
  )
}

export function LoadingBlock({ label = 'Carregando dados' }) {
  return (
    <div className="loading-block" role="status">
      <Spinner size={22} label={label} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorBanner({ message, fields = {}, onDismiss, children }) {
  if (!message && !children) return null
  return (
    <div className="alert alert-error" role="alert">
      <Icon name="alert" size={19} />
      <div className="alert-copy">
        <strong>{message || 'Não foi possível concluir a ação.'}</strong>
        {children}
        {Object.keys(fields).length > 0 && (
          <ul className="alert-fields">
            {Object.entries(fields).map(([field, text]) => (
              <li key={field}>{text}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button type="button" className="alert-close" onClick={onDismiss} aria-label="Fechar aviso">
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  )
}

export function SuccessBanner({ message, children }) {
  return (
    <div className="alert alert-success" role="status">
      <Icon name="check" size={19} />
      <div className="alert-copy">
        {message && <strong>{message}</strong>}
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon = 'leaf', title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={28} />
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}
