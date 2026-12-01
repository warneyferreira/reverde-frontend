import { Link } from 'react-router-dom'
import ResidueIcon from '../components/ResidueIcon'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <div className="center-screen">
      <EmptyState
        art={<ResidueIcon tipo="CASCAS_FOLHAS" size={56} />}
        title="Essa página não existe"
        text="O endereço pode estar incompleto ou a página saiu do ar."
        action={
          <Link to="/" replace className="btn btn--primary btn--lg">
            Ir para o início
          </Link>
        }
      />
    </div>
  )
}
