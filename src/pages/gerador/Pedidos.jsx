import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { solicitacoesApi } from '../../api/services'
import ConfirmColetaSheet from '../../components/ConfirmColetaSheet'
import Icon from '../../components/Icon'
import { ResidueBadge } from '../../components/ResidueIcon'
import Screen from '../../components/Screen'
import Segmented from '../../components/Segmented'
import { useToast } from '../../components/toast/context'
import { Avatar, EmptyState, ErrorNote, LoadingList, Spinner } from '../../components/ui'
import { TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatNumber, formatWhen } from '../../utils/format'
import { splitSolicitacoes } from '../../utils/oferta'

const EMPTY = {
  pendentes: { icon: 'inbox', title: 'Nenhum pedido novo', text: 'Quando um produtor pedir sua oferta, ele aparece aqui.' },
  aceitas: { icon: 'truck', title: 'Nenhuma retirada marcada', text: 'Pedidos que você aceitar ficam aqui até a coleta.' },
  concluidas: { icon: 'check', title: 'Nenhuma coleta concluída', text: 'As retiradas confirmadas entram no histórico.' },
}

function PedidoCard({ pedido, children }) {
  const { oferta } = pedido
  return (
    <motion.article
      layout
      className="request-card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
    >
      <header className="request-head">
        <Avatar name={pedido.receptor.nome} size={42} />
        <div className="request-who">
          <strong>{pedido.receptor.nome}</strong>
          <span>
            <Icon name="calendar" size={14} />
            {formatWhen(pedido.data_retirada)}
          </span>
        </div>
      </header>
      <div className="request-offer">
        <ResidueBadge tipo={oferta.tipo_residuo} size={36} />
        <span>
          {TIPO_RESIDUO_LABEL[oferta.tipo_residuo]}, {formatNumber(oferta.peso_estimado_kg)} kg
        </span>
      </div>
      {pedido.observacao && <p className="request-note">“{pedido.observacao}”</p>}
      {children}
    </motion.article>
  )
}

export default function Pedidos() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('pendentes')
  const [busy, setBusy] = useState(null)
  const [confirming, setConfirming] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { data } = await solicitacoesApi.list()
      setItems(data)
    } catch (requestError) {
      setError(normalizeApiError(requestError).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function respond(pedido, action) {
    setBusy(`${pedido.id}-${action}`)
    try {
      await solicitacoesApi[action](pedido.id)
      toast(action === 'aceitar' ? `Retirada marcada com ${pedido.receptor.nome.split(' ')[0]}` : 'Pedido recusado')
      await load()
    } catch (requestError) {
      toast(normalizeApiError(requestError).message, { tone: 'error' })
    } finally {
      setBusy(null)
    }
  }

  const groups = splitSolicitacoes(items)
  const list = groups[tab]

  return (
    <Screen title="Pedidos" tabbed>
      <Segmented
        label="Situação dos pedidos"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'pendentes', label: 'Novos', count: groups.pendentes.length },
          { value: 'aceitas', label: 'Aceitos', count: groups.aceitas.length },
          { value: 'concluidas', label: 'Concluídos' },
        ]}
      />

      {loading ? (
        <LoadingList count={3} height={150} label="Carregando pedidos" />
      ) : error ? (
        <ErrorNote message={error} onRetry={load} />
      ) : (
        <div className="stack">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.length === 0 ? (
              <motion.div key={`empty-${tab}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EmptyState {...EMPTY[tab]} />
              </motion.div>
            ) : (
              list.map((pedido) => (
                <PedidoCard key={pedido.id} pedido={pedido}>
                  {tab === 'pendentes' && (
                    <div className="request-actions">
                      <button
                        type="button"
                        className="btn btn--secondary"
                        disabled={Boolean(busy)}
                        onClick={() => respond(pedido, 'recusar')}
                      >
                        {busy === `${pedido.id}-recusar` ? <Spinner /> : 'Recusar'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={Boolean(busy)}
                        onClick={() => respond(pedido, 'aceitar')}
                      >
                        {busy === `${pedido.id}-aceitar` ? <Spinner /> : 'Aceitar'}
                      </button>
                    </div>
                  )}
                  {tab === 'aceitas' && (
                    <button type="button" className="btn btn--primary btn--block" onClick={() => setConfirming(pedido)}>
                      <Icon name="scale" size={20} />
                      Confirmar retirada
                    </button>
                  )}
                  {tab === 'concluidas' && pedido.coleta && (
                    <p className="request-done">
                      <Icon name="check" size={16} strokeWidth={2.4} />
                      {formatNumber(pedido.coleta.peso_real_kg)} kg retirados em {formatWhen(pedido.coleta.confirmada_em).toLowerCase()}
                    </p>
                  )}
                </PedidoCard>
              ))
            )}
          </AnimatePresence>
        </div>
      )}

      <ConfirmColetaSheet
        solicitacao={confirming}
        onClose={() => setConfirming(null)}
        onDone={() => {
          setConfirming(null)
          setTab('concluidas')
          load()
        }}
      />
    </Screen>
  )
}
