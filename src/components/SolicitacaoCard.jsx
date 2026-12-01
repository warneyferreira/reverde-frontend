import { Link } from 'react-router-dom'
import Icon from './Icon'
import StatusBadge from './StatusBadge'
import { TIPO_RESIDUO_LABEL } from '../utils/constants'
import { formatDateTime, formatKg } from '../utils/format'

function phoneHref(phone = '') {
  const digits = phone.replace(/\D/g, '')
  return digits ? `tel:${digits}` : undefined
}

export default function SolicitacaoCard({ solicitacao, view = 'receptor', actions, footer }) {
  const offer = solicitacao.oferta || {}
  const point = offer.ponto || {}
  const contact = solicitacao.contato_gerador
  const coleta = solicitacao.coleta
  const showContact = view === 'receptor' && solicitacao.status === 'ACEITA' && contact

  return (
    <article className="solicitacao-card">
      <div className="solicitacao-top">
        <div className="offer-identity">
          <span className="offer-type-icon">
            <Icon name="leaf" size={19} />
          </span>
          <div>
            <p className="offer-type-name">
              {TIPO_RESIDUO_LABEL[offer.tipo_residuo] || offer.tipo_residuo || 'Resíduo'}
            </p>
            <p className="offer-point-line">
              <Icon name="pin" size={13} />
              {point.nome || 'Ponto de geração'}
            </p>
          </div>
        </div>
        <div className="solicitacao-badges">
          <StatusBadge status={solicitacao.status} kind="solicitacao" />
          {coleta && (
            <span className="badge badge-blue">
              <Icon name="check" size={12} />
              Coleta confirmada
            </span>
          )}
        </div>
      </div>

      <div className="solicitacao-meta-grid">
        <div>
          <span>Peso estimado</span>
          <strong>{formatKg(offer.peso_estimado_kg)}</strong>
        </div>
        <div>
          <span>Retirada solicitada</span>
          <strong>{formatDateTime(solicitacao.data_retirada)}</strong>
        </div>
        {view === 'gerador' && (
          <div>
            <span>Receptor</span>
            <strong>{solicitacao.receptor?.nome || 'Receptor'}</strong>
          </div>
        )}
        {coleta && (
          <div>
            <span>Peso real</span>
            <strong>{formatKg(coleta.peso_real_kg)}</strong>
          </div>
        )}
        {coleta && (
          <div>
            <span>Confirmada em</span>
            <strong>{formatDateTime(coleta.confirmada_em)}</strong>
          </div>
        )}
      </div>

      {point.endereco && <p className="solicitacao-address">{point.endereco}</p>}

      {solicitacao.observacao && (
        <p className="solicitacao-observation">
          <Icon name="info" size={15} />
          {solicitacao.observacao}
        </p>
      )}

      {showContact && (
        <div className="contact-card">
          <div className="contact-copy">
            <span>Contato do gerador liberado</span>
            <strong>{contact.nome}</strong>
          </div>
          <a className="contact-phone" href={phoneHref(contact.telefone)}>
            <Icon name="phone" size={16} />
            {contact.telefone}
          </a>
        </div>
      )}

      {solicitacao.status === 'PENDENTE' && view === 'receptor' && (
        <p className="solicitacao-note">
          <Icon name="clock" size={14} />
          Aguardando o gerador aceitar sua solicitação.
        </p>
      )}

      {solicitacao.status === 'RECUSADA' && (
        <p className="solicitacao-note">
          <Icon name="info" size={14} />
          Esta solicitação não foi aceita. Você pode procurar outra oferta no mapa.
        </p>
      )}

      {footer && <div className="solicitacao-extra">{footer}</div>}

      {actions && <div className="solicitacao-actions">{actions}</div>}

      <div className="solicitacao-links">
        <Link to={`/oferta/${offer.id}`} className="link-button">
          Ver oferta
        </Link>
      </div>
    </article>
  )
}
