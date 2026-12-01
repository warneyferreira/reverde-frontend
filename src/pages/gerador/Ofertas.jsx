import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi, pontosApi, solicitacoesApi } from '../../api/services'
import Icon from '../../components/Icon'
import OfferCard from '../../components/OfferCard'
import ResidueIcon, { ResidueBadge } from '../../components/ResidueIcon'
import Screen from '../../components/Screen'
import Segmented from '../../components/Segmented'
import Sheet from '../../components/Sheet'
import { useToast } from '../../components/toast/context'
import { EmptyState, ErrorNote, LoadingList, Spinner, StatusPill } from '../../components/ui'
import { TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatNumber, formatWhen } from '../../utils/format'
import { splitOfertas } from '../../utils/oferta'

const listMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.22, ease: [0.2, 0, 0, 1] },
}

export default function Ofertas() {
  const navigate = useNavigate()
  const toast = useToast()
  const [data, setData] = useState({ ponto: null, ofertas: [], pendentes: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('ativas')
  const [selected, setSelected] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  const load = useCallback(async () => {
    setError('')
    try {
      const [pontos, ofertas, pendentes] = await Promise.all([
        pontosApi.list(),
        ofertasApi.list({ minhas: true }),
        solicitacoesApi.list({ status: 'PENDENTE' }).catch(() => ({ data: [] })),
      ])
      setData({ ponto: pontos.data[0] || null, ofertas: ofertas.data, pendentes: pendentes.data.length })
    } catch (requestError) {
      setError(normalizeApiError(requestError).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function closeSheet() {
    setSelected(null)
    setConfirmCancel(false)
  }

  async function cancelOffer() {
    setCancelling(true)
    try {
      await ofertasApi.remove(selected.id)
      toast('Oferta cancelada')
      closeSheet()
      load()
    } catch (requestError) {
      toast(normalizeApiError(requestError).message, { tone: 'error' })
    } finally {
      setCancelling(false)
    }
  }

  const { ativas, encerradas } = splitOfertas(data.ofertas)
  const list = tab === 'ativas' ? ativas : encerradas

  return (
    <Screen title="Suas ofertas" tabbed>
      {loading ? (
        <LoadingList count={4} label="Carregando suas ofertas" />
      ) : error ? (
        <ErrorNote message={error} onRetry={load} />
      ) : !data.ponto ? (
        <EmptyState
          art={<ResidueIcon tipo="FRUTAS" size={56} />}
          title="Onde fica sua banca?"
          text="Marque no mapa o local de retirada. Você só faz isso uma vez."
          action={
            <Link to="/ponto" className="btn btn--primary btn--lg">
              Marcar no mapa
            </Link>
          }
        />
      ) : (
        <>
          <Link to="/ponto" className="ponto-chip">
            <span className="ponto-chip-icon">
              <Icon name="store" size={20} />
            </span>
            <span className="ponto-chip-copy">
              <strong>{data.ponto.nome}</strong>
              <span>{data.ponto.endereco}</span>
            </span>
            <Icon name="chevron-right" size={18} />
          </Link>

          {data.pendentes > 0 && (
            <Link to="/pedidos" className="callout">
              <span className="callout-count">{data.pendentes}</span>
              <span className="callout-text">
                {data.pendentes === 1 ? 'pedido de coleta esperando' : 'pedidos de coleta esperando'} sua resposta
              </span>
              <Icon name="chevron-right" size={18} />
            </Link>
          )}

          <Segmented
            label="Filtrar ofertas"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'ativas', label: 'Ativas', count: ativas.length },
              { value: 'encerradas', label: 'Encerradas' },
            ]}
          />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} className="stack" {...listMotion}>
              {list.length === 0 ? (
                tab === 'ativas' ? (
                  <EmptyState
                    art={<ResidueIcon tipo="VERDURAS_LEGUMES" size={52} />}
                    title="Nenhuma oferta aberta"
                    text="Sobrou alguma coisa hoje? Anuncie em menos de um minuto."
                    action={
                      <Link to="/ofertas/nova" className="btn btn--primary btn--lg">
                        <Icon name="plus" size={20} strokeWidth={2.4} />
                        Doar agora
                      </Link>
                    }
                  />
                ) : (
                  <EmptyState icon="clock" title="Nada por aqui ainda" text="Ofertas concluídas, expiradas ou canceladas aparecem aqui." />
                )
              ) : (
                list.map((oferta) => (
                  <OfferCard key={oferta.id} offer={oferta} showStatus onClick={() => setSelected(oferta)} />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}

      <Sheet open={Boolean(selected)} onClose={closeSheet}>
        {selected && (
          <div className="offer-sheet">
            <div className="offer-sheet-head">
              <ResidueBadge tipo={selected.tipo_residuo} size={56} />
              <div>
                <h2>{TIPO_RESIDUO_LABEL[selected.tipo_residuo]}</h2>
                <p>
                  {formatNumber(selected.peso_estimado_kg)} kg, retirada até {formatWhen(selected.disponivel_ate).toLowerCase()}
                </p>
              </div>
              <StatusPill status={selected.status} />
            </div>
            {selected.descricao && <p className="offer-sheet-desc">{selected.descricao}</p>}

            {confirmCancel ? (
              <div className="confirm-block">
                <p>A oferta sai do mapa e os pedidos pendentes são encerrados.</p>
                <button type="button" className="btn btn--danger btn--block btn--lg" onClick={cancelOffer} disabled={cancelling}>
                  {cancelling ? <Spinner /> : 'Cancelar oferta'}
                </button>
                <button type="button" className="btn btn--plain btn--block" onClick={() => setConfirmCancel(false)}>
                  Manter oferta
                </button>
              </div>
            ) : (
              <div className="action-list">
                {selected.status === 'ABERTA' && (
                  <button type="button" className="action-row" onClick={() => navigate(`/ofertas/${selected.id}/editar`)}>
                    <Icon name="edit" />
                    Editar oferta
                  </button>
                )}
                <button type="button" className="action-row" onClick={() => navigate('/pedidos')}>
                  <Icon name="inbox" />
                  Ver pedidos de coleta
                </button>
                {selected.status === 'ABERTA' && (
                  <button type="button" className="action-row action-row--danger" onClick={() => setConfirmCancel(true)}>
                    <Icon name="trash" />
                    Cancelar oferta
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </Sheet>
    </Screen>
  )
}
