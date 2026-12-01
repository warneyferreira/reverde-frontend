import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi, solicitacoesApi } from '../../api/services'
import { ErrorBanner, LoadingBlock } from '../../components/Feedback'
import FormField from '../../components/FormField'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { StaticPointMap } from '../../components/maps/PointMaps'
import { TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatDateTime, formatDeadline, formatKg, formatNumber, toApiDateTime, toDateInput } from '../../utils/format'

function twoDigits(value) {
  return String(value).padStart(2, '0')
}

function suggestPickup(deadlineIso) {
  const deadline = new Date(deadlineIso)
  const now = new Date()
  const candidate = new Date(now.getTime() + 60 * 60 * 1000)
  candidate.setSeconds(0, 0)
  const remainder = candidate.getMinutes() % 30
  if (remainder !== 0) candidate.setMinutes(candidate.getMinutes() + (30 - remainder))

  let chosen = candidate
  if (chosen > deadline) chosen = new Date(deadline.getTime() - 30 * 60 * 1000)
  if (chosen < now) chosen = now

  return {
    date: toDateInput(chosen),
    time: `${twoDigits(chosen.getHours())}:${twoDigits(chosen.getMinutes())}`,
  }
}

export default function OfertaDetalhe() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [offer, setOffer] = useState(null)
  const [solicitation, setSolicitation] = useState(null)
  const [pickup, setPickup] = useState({ date: '', time: '' })
  const [observacao, setObservacao] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setGeneralError('')

    Promise.allSettled([ofertasApi.get(id), solicitacoesApi.list()])
      .then(([offerResult, solicitationsResult]) => {
        if (!active) return

        if (offerResult.status === 'rejected') {
          setError(normalizeApiError(offerResult.reason).message)
          return
        }

        const offerData = offerResult.value.data
        setOffer(offerData)
        setPickup(suggestPickup(offerData.disponivel_ate))

        if (solicitationsResult.status === 'fulfilled') {
          const related = solicitationsResult.value.data
            .filter((item) => item.oferta?.id === Number(id))
            .find((item) => item.status === 'ACEITA' || item.status === 'PENDENTE')
          setSolicitation(related || null)
        }
      })
      .catch((requestError) => {
        if (active) setError(normalizeApiError(requestError).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, reloadKey])

  function updatePickup(field, value) {
    setPickup((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined, data_retirada: undefined }))
    setGeneralError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!offer) return

    const errors = {}
    if (!pickup.date) errors.date = 'Informe a data da retirada.'
    if (!pickup.time) errors.time = 'Informe o horário da retirada.'

    let pickupDate = null
    if (pickup.date && pickup.time) {
      pickupDate = new Date(`${pickup.date}T${pickup.time}:00`)
      if (Number.isNaN(pickupDate.getTime())) {
        errors.time = 'Informe uma data e um horário válidos.'
      }
    }

    const deadline = new Date(offer.disponivel_ate)
    if (pickupDate) {
      if (pickupDate <= new Date()) {
        errors.time = 'A retirada precisa ser agendada para o futuro.'
      } else if (pickupDate > deadline) {
        errors.time = `A retirada deve ocorrer até ${formatDateTime(offer.disponivel_ate)}.`
      }
    }

    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setGeneralError('')
    try {
      await ofertasApi.solicitar(offer.id, {
        data_retirada: toApiDateTime(`${pickup.date}T${pickup.time}:00`),
        observacao: observacao.trim(),
      })
      navigate('/coletas', {
        replace: true,
        state: { flash: 'Solicitação enviada. Aguarde o aceite do gerador.' },
      })
    } catch (requestError) {
      const normalized = normalizeApiError(requestError)
      setGeneralError(normalized.message)
      setFieldErrors(normalized.fields)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <PageHeader eyebrow="Receptor" title="Detalhe da oferta" backTo="/mapa" />
        <LoadingBlock label="Carregando a oferta" />
      </div>
    )
  }

  if (error || !offer) {
    return (
      <div className="page">
        <PageHeader eyebrow="Receptor" title="Detalhe da oferta" backTo="/mapa" />
        <ErrorBanner message={error || 'Oferta não encontrada.'}>
          <button type="button" className="link-button" onClick={() => setReloadKey((key) => key + 1)}>
            Tentar novamente
          </button>
        </ErrorBanner>
        <Link className="btn btn-secondary" to="/mapa">
          Voltar ao mapa
        </Link>
      </div>
    )
  }

  const deadline = new Date(offer.disponivel_ate)
  const canRequest = offer.status === 'ABERTA' && !solicitation

  return (
    <div className="page">
      <PageHeader
        eyebrow="Receptor"
        title="Detalhe da oferta"
        description="Confira o resíduo, o ponto de retirada e agende sua coleta."
        backTo="/mapa"
        actions={<StatusBadge status={offer.status} />}
      />

      <div className="offer-detail-layout">
        <div className="offer-detail-main">
          <section className="card detail-card">
            <div className="detail-hero">
              <div>
                <span className="badge badge-lime">
                  {TIPO_RESIDUO_LABEL[offer.tipo_residuo] || offer.tipo_residuo}
                </span>
                <h2>{formatKg(offer.peso_estimado_kg)}</h2>
                <p>peso estimado disponível</p>
              </div>
              {offer.distancia_km != null && (
                <span className="distance-badge distance-badge-lg">
                  <Icon name="target" size={14} />
                  {formatNumber(offer.distancia_km)} km de você
                </span>
              )}
            </div>

            <div className="detail-point">
              <span className="point-pin">
                <Icon name="pin" size={20} />
              </span>
              <div>
                <p className="eyebrow">Ponto de retirada</p>
                <h3>{offer.ponto.nome}</h3>
                <p>{offer.ponto.endereco}</p>
              </div>
            </div>

            <div className="detail-meta-grid">
              <div>
                <Icon name="clock" size={18} />
                <span>Retirada até</span>
                <strong>{formatDeadline(offer.disponivel_ate)}</strong>
              </div>
              <div>
                <Icon name="shield" size={18} />
                <span>Separação do resíduo</span>
                <strong>{offer.declaracao_separacao ? 'Declarada pelo gerador' : 'Não declarada'}</strong>
              </div>
              <div>
                <Icon name="calendar" size={18} />
                <span>Prazo completo</span>
                <strong>{formatDateTime(offer.disponivel_ate)}</strong>
              </div>
            </div>

            {offer.descricao && (
              <div className="detail-description">
                <p className="eyebrow">Observações do gerador</p>
                <p>{offer.descricao}</p>
              </div>
            )}
          </section>

          <section className="card detail-map-card">
            <div className="card-head">
              <div>
                <h2>Como chegar</h2>
                <p>{offer.ponto.endereco}</p>
              </div>
            </div>
            <StaticPointMap point={offer.ponto} height={280} />
          </section>
        </div>

        <aside className="offer-detail-side">
          {solicitation ? (
            <section className="card request-card request-state-card">
              <span className={`request-state-icon ${solicitation.status === 'ACEITA' ? 'is-accepted' : ''}`.trim()}>
                <Icon name={solicitation.status === 'ACEITA' ? 'check' : 'clock'} size={24} />
              </span>
              <h2>
                {solicitation.status === 'ACEITA' ? 'Solicitação aceita' : 'Solicitação enviada'}
              </h2>
              <p>
                {solicitation.status === 'ACEITA'
                  ? 'O gerador aceitou sua retirada. Veja o contato e confirme a coleta em Minhas coletas.'
                  : 'Agora é só aguardar o gerador responder. Você será avisado por e-mail.'}
              </p>
              <Link className="btn btn-primary btn-block" to="/coletas">
                Ir para minhas coletas
                <Icon name="arrow-right" size={17} />
              </Link>
            </section>
          ) : canRequest ? (
            <section className="card request-card">
              <div className="card-head">
                <div>
                  <p className="eyebrow">Agendar</p>
                  <h2>Solicitar coleta</h2>
                  <p>A data precisa estar dentro do prazo da oferta.</p>
                </div>
              </div>

              <ErrorBanner message={generalError} />

              <form className="form-grid" onSubmit={handleSubmit} noValidate>
                <div className="form-row cols-2">
                  <FormField label="Data" htmlFor="data_retirada" error={fieldErrors.date} required>
                    <input
                      id="data_retirada"
                      type="date"
                      className="input"
                      value={pickup.date}
                      min={toDateInput(new Date())}
                      max={toDateInput(deadline)}
                      onChange={(event) => updatePickup('date', event.target.value)}
                      aria-invalid={Boolean(fieldErrors.date) || undefined}
                      aria-describedby={fieldErrors.date ? 'data_retirada-error' : undefined}
                    />
                  </FormField>
                  <FormField
                    label="Horário"
                    htmlFor="hora_retirada"
                    error={fieldErrors.time || fieldErrors.data_retirada}
                    required
                  >
                    <input
                      id="hora_retirada"
                      type="time"
                      className="input"
                      value={pickup.time}
                      onChange={(event) => updatePickup('time', event.target.value)}
                      aria-invalid={
                        Boolean(fieldErrors.time || fieldErrors.data_retirada) || undefined
                      }
                      aria-describedby={
                        fieldErrors.time || fieldErrors.data_retirada
                          ? 'hora_retirada-error'
                          : undefined
                      }
                    />
                  </FormField>
                </div>

                <FormField
                  label="Observação (opcional)"
                  htmlFor="observacao"
                  error={fieldErrors.observacao}
                  hint="Ex.: vou de moto com caixas."
                >
                  <textarea
                    id="observacao"
                    className="textarea"
                    value={observacao}
                    onChange={(event) => {
                      setObservacao(event.target.value)
                      setFieldErrors((current) => ({ ...current, observacao: undefined }))
                    }}
                    placeholder="Como você planeja retirar?"
                    rows={3}
                    aria-invalid={Boolean(fieldErrors.observacao) || undefined}
                    aria-describedby={fieldErrors.observacao ? 'observacao-error' : undefined}
                  />
                </FormField>

                <p className="request-deadline">
                  <Icon name="clock" size={15} />
                  Oferta válida até {formatDateTime(offer.disponivel_ate)}.
                </p>

                <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                  {submitting ? 'Enviando…' : 'Solicitar coleta'}
                  {!submitting && <Icon name="arrow-right" size={17} />}
                </button>
              </form>
            </section>
          ) : (
            <section className="card request-card request-state-card">
              <span className="request-state-icon">
                <Icon name="info" size={24} />
              </span>
              <h2>Oferta indisponível</h2>
              <p>Esta oferta não está mais aberta para novas solicitações.</p>
              <Link className="btn btn-secondary btn-block" to="/mapa">
                Ver outras ofertas
              </Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
