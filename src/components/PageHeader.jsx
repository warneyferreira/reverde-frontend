import { Link } from 'react-router-dom'
import Icon from './Icon'

export default function PageHeader({ eyebrow, title, description, actions, backTo, backLabel = 'Voltar' }) {
  return (
    <header className="page-header">
      {backTo && (
        <Link to={backTo} className="back-link">
          <Icon name="arrow-left" size={18} />
          {backLabel}
        </Link>
      )}
      <div className="page-header-row">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {description && <p className="page-description">{description}</p>}
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </div>
    </header>
  )
}
