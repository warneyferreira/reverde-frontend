import { STATUS_OFERTA_LABEL, STATUS_OFERTA_TONE, STATUS_SOLICITACAO_LABEL, STATUS_SOLICITACAO_TONE } from '../utils/constants'

export default function StatusBadge({ status, kind = 'oferta', label, tone }) {
  const labels = kind === 'solicitacao' ? STATUS_SOLICITACAO_LABEL : STATUS_OFERTA_LABEL
  const tones = kind === 'solicitacao' ? STATUS_SOLICITACAO_TONE : STATUS_OFERTA_TONE
  const resolvedTone = tone || tones[status] || 'grey'

  return (
    <span className={`badge badge-${resolvedTone}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label || labels[status] || status}
    </span>
  )
}
