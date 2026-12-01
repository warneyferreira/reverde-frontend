import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'

export default function PlaceholderPage({ title, description = 'Esta etapa está em construção.' }) {
  return (
    <div className="page">
      <PageHeader eyebrow="Em construção" title={title} description={description} />
      <div className="card placeholder-card">
        <span className="empty-icon">
          <Icon name="leaf" size={28} />
        </span>
        <h2>Em breve</h2>
        <p>Esta tela faz parte da próxima etapa do MVP.</p>
        <Link className="btn btn-secondary" to="/">
          Ir para o início
        </Link>
      </div>
    </div>
  )
}
