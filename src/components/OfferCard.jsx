import { Link } from 'react-router-dom'
import Icon from './Icon'
import { ResidueBadge } from './ResidueIcon'
import { StatusPill } from './ui'
import { TIPO_RESIDUO_LABEL } from '../utils/constants'
import { formatNumber, formatWhen } from '../utils/format'

// Linha de oferta usada nas listas do gerador e do receptor.
export default function OfferCard({ offer, to, onClick, showStatus = false, showPonto = false, selected = false }) {
  const content = (
    <>
      <ResidueBadge tipo={offer.tipo_residuo} size={52} />
      <span className="offer-card-main">
        <span className="offer-card-title">{TIPO_RESIDUO_LABEL[offer.tipo_residuo] || 'Resíduo orgânico'}</span>
        {showPonto && <span className="offer-card-line">{offer.ponto?.nome}</span>}
        <span className="offer-card-line offer-card-line--muted">
          <Icon name="clock" size={14} />
          até {formatWhen(offer.disponivel_ate).toLowerCase()}
        </span>
      </span>
      <span className="offer-card-side">
        <span className="kg">
          {formatNumber(offer.peso_estimado_kg)}
          <small>kg</small>
        </span>
        {showStatus ? (
          <StatusPill status={offer.status} />
        ) : (
          offer.distancia_km != null && (
            <span className="offer-card-distance">{formatNumber(offer.distancia_km)} km</span>
          )
        )}
      </span>
    </>
  )

  const className = selected ? 'offer-card is-selected' : 'offer-card'
  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    )
  }
  return (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  )
}
