import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi, solicitacoesApi } from '../../api/services'
import Icon from '../../components/Icon'
import MiniMap from '../../components/maps/MiniMap'
import { ResidueBadge } from '../../components/ResidueIcon'
import { RESIDUE_COLOR } from '../../utils/residue'
import Sheet from '../../components/Sheet'
import { useToast } from '../../components/toast/context'
import { ErrorNote, Skeleton, Spinner, StatusPill, TextField } from '../../components/ui'
import { useAuth } from '../../auth/context'
import { PERFIL, TIPO_PONTO_LABEL, TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatDayLabel, formatNumber, formatTime, formatWhen } from '../../utils/format'
import { haptic } from '../../utils/haptics'
import { goBackOr } from '../../utils/navigation'
import { retiradaSlots } from '../../utils/oferta'

function ScheduleSheet({ oferta, open, onClose, onDone }) {
  const toast = useToast()
  const days = useMemo(() => (open ? retiradaSlots(oferta.disponivel_ate) : []), [open, oferta.disponivel_ate])
  const [dayIndex, setDayIndex] = useState(0)
  const [slot, setSlot] = useState(null)
  const [observacao, setObservacao] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setDayIndex(0)
      setSlot(null)
      setError('')
    }
  }, [open])

  async function send() {
    if (!slot) return setError('Escolha um horário.')
    setSaving(true)
    try {
      await ofertasApi.solicitar(oferta.id, {
        data_retirada: slot.toISOString(),
        observacao: observacao.trim(),
      })
      toast('Pedido enviado ao feirante')
      onDone()
    } catch (requestError) {
      const normalized = normalizeApiError(requestError)
      setError(normalized.fields.data_retirada || normalized.message)
    } finally {
      setSaving(false)
    }
  }

  const day = days[dayIndex]

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Quando você busca?"
      description={`O feirante segura a oferta até ${formatWhen(oferta.disponivel_ate).toLowerCase()}.`}
      footer={
        <button type="button" className="btn btn--primary btn--block btn--lg" onClick={send} disabled={saving || !days.length}>
          {saving ? <Spinner /> : slot ? `Pedir para ${formatWhen(slot).toLowerCase()}` : 'Pedir coleta'}
        </button>
      }
    >
      {days.length === 0 ? (
        <p className="sheet-text">Não há mais horário disponível antes do prazo desta oferta.</p>
      ) : (
        <div className="stack">
          <div className="day-tabs" role="tablist" aria-label="Dia da retirada">
            {days.map((item, index) => (
              <button
                key={item.date.toISOString()}
                type="button"
                role="tab"
                aria-selected={index === dayIndex}
                className={index === dayIndex ? 'day-tab is-active' : 'day-tab'}
                onClick={() => {
                  setDayIndex(index)
                  setSlot(null)
                }}
              >
                {formatDayLabel(item.date)}
              </button>
            ))}
          </div>
          <div className="time-grid" role="radiogroup" aria-label="Horário">
            {day.times.map((time) => {
              const active = slot?.getTime() === time.getTime()
              return (
                <button
                  key={time.toISOString()}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={active ? 'time-slot is-active' : 'time-slot'}
                  onClick={() => {
                    haptic()
                    setSlot(time)
                    setError('')
                  }}
                >
                  {formatTime(time)}
                </button>
              )
            })}
          </div>
          {error && <p className="field-error">{error}</p>}
          <TextField
            label="Recado para o feirante (opcional)"
            value={observacao}
            onChange={(event) => setObservacao(event.target.value)}
            placeholder="Ex.: vou de moto com duas caixas"
          />
        </div>
      )}
    </Sheet>
  )
}

export default function Oferta() {
  const { user } = useAuth()
  const admin = user.perfil === PERFIL.ADMIN
  const { id } = useParams()
  const navigate = useNavigate()
  const [oferta, setOferta] = useState(null)
  const [pedido, setPedido] = useState(null)
  const [error, setError] = useState('')
  const [scheduling, setScheduling] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([ofertasApi.get(id), solicitacoesApi.list().catch(() => ({ data: [] }))])
      .then(([ofertaRes, pedidosRes]) => {
        if (!active) return
        setOferta(ofertaRes.data)
        const meu = pedidosRes.data.find(
          (item) => item.oferta.id === Number(id) && ['PENDENTE', 'ACEITA'].includes(item.status),
        )
        setPedido(meu || null)
      })
      .catch((requestError) => active && setError(normalizeApiError(requestError).message))
    return () => {
      active = false
    }
  }, [id])

  const back = (
    <button type="button" className="float-back" onClick={() => goBackOr(navigate, '/mapa')} aria-label="Voltar">
      <Icon name="chevron-left" size={26} strokeWidth={2.2} />
    </button>
  )

  if (error) {
    return (
      <div className="detail">
        {back}
        <div className="detail-body detail-body--plain">
          <ErrorNote message={error} />
        </div>
      </div>
    )
  }

  if (!oferta) {
    return (
      <div className="detail" aria-busy="true">
        {back}
        <Skeleton height={260} radius={0} />
        <div className="detail-body">
          <Skeleton height={28} />
          <Skeleton height={90} />
          <Skeleton height={140} />
        </div>
      </div>
    )
  }

  const color = RESIDUE_COLOR[oferta.tipo_residuo]
  const aberta = oferta.status === 'ABERTA'

  return (
    <div className="detail">
      {back}
      <MiniMap latitude={oferta.ponto.latitude} longitude={oferta.ponto.longitude} color={color} className="detail-map" />

      <div className="detail-body">
        <div className="detail-head">
          <ResidueBadge tipo={oferta.tipo_residuo} size={60} />
          <div>
            <p className="detail-kind">{TIPO_RESIDUO_LABEL[oferta.tipo_residuo]}</p>
            <p className="detail-kg">
              {formatNumber(oferta.peso_estimado_kg)}
              <small>kg</small>
            </p>
          </div>
          {!aberta && <StatusPill status={oferta.status} />}
        </div>

        {oferta.descricao && <p className="detail-desc">{oferta.descricao}</p>}

        <dl className="facts">
          <div>
            <dt>
              <Icon name="store" size={20} />
              <span className="sr-only">Local</span>
            </dt>
            <dd>
              <strong>{oferta.ponto.nome}</strong>
              <span>
                {TIPO_PONTO_LABEL[oferta.ponto.tipo]}, {oferta.ponto.endereco}
              </span>
            </dd>
          </div>
          <div>
            <dt>
              <Icon name="clock" size={20} />
              <span className="sr-only">Prazo</span>
            </dt>
            <dd>
              <strong>Buscar até {formatWhen(oferta.disponivel_ate).toLowerCase()}</strong>
              {oferta.distancia_km != null && <span>{formatNumber(oferta.distancia_km)} km de você</span>}
            </dd>
          </div>
          <div>
            <dt>
              <Icon name="shield" size={20} />
              <span className="sr-only">Separação</span>
            </dt>
            <dd>
              <strong>Separado de plástico</strong>
              <span>O feirante declarou que o resíduo está limpo de materiais não orgânicos.</span>
            </dd>
          </div>
        </dl>
      </div>

      {!admin && (
      <div className="detail-footer">
        {pedido ? (
          <Link to="/coletas" className="pedido-status">
            <StatusPill status={pedido.status} kind="solicitacao" />
            <span>
              {pedido.status === 'ACEITA' ? 'Retirada combinada para ' : 'Pedido enviado para '}
              {formatWhen(pedido.data_retirada).toLowerCase()}
            </span>
            <Icon name="chevron-right" size={18} />
          </Link>
        ) : (
          <button type="button" className="btn btn--primary btn--block btn--lg" disabled={!aberta} onClick={() => setScheduling(true)}>
            {aberta ? 'Pedir coleta' : 'Oferta indisponível'}
          </button>
        )}
      </div>
      )}

      <ScheduleSheet
        oferta={oferta}
        open={scheduling}
        onClose={() => setScheduling(false)}
        onDone={() => {
          setScheduling(false)
          navigate('/coletas', { replace: true })
        }}
      />
    </div>
  )
}
