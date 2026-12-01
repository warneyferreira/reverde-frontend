import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { solicitacoesApi } from '../../api/services'
import { useAuth } from '../../auth/context'
import ConfirmColetaSheet from '../../components/ConfirmColetaSheet'
import Icon from '../../components/Icon'
import { ResidueBadge } from '../../components/ResidueIcon'
import Screen from '../../components/Screen'
import Segmented from '../../components/Segmented'
import { EmptyState, ErrorNote, LoadingList, StatusPill } from '../../components/ui'
import { PERFIL, TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatNumber, formatWhen } from '../../utils/format'
import { splitSolicitacoes, whatsappLink } from '../../utils/oferta'

function ColetaCard({ coleta, onConfirm, admin }) {
  const { oferta } = coleta
  const contato = coleta.contato_gerador
  const aceita = coleta.status === 'ACEITA' && !coleta.coleta
  const rota = `https://www.google.com/maps/dir/?api=1&destination=${oferta.ponto.latitude},${oferta.ponto.longitude}`
  const whatsapp = contato && whatsappLink(contato.telefone)

  return (
    <motion.article
      layout
      className={aceita ? 'request-card is-highlight' : 'request-card'}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
    >
      <header className="request-head">
        <ResidueBadge tipo={oferta.tipo_residuo} size={44} />
        <div className="request-who">
          <strong>
            {TIPO_RESIDUO_LABEL[oferta.tipo_residuo]}, {formatNumber(oferta.peso_estimado_kg)} kg
          </strong>
          <span>{admin ? `${oferta.ponto.nome} para ${coleta.receptor.nome}` : oferta.ponto.nome}</span>
        </div>
        {coleta.coleta ? <StatusPill status="CONCLUIDA">Concluída</StatusPill> : <StatusPill status={coleta.status} kind="solicitacao" />}
      </header>

      <p className="request-when">
        <Icon name="calendar" size={16} />
        {coleta.coleta
          ? `${formatNumber(coleta.coleta.peso_real_kg)} kg retirados em ${formatWhen(coleta.coleta.confirmada_em).toLowerCase()}`
          : coleta.status === 'PENDENTE'
            ? `Aguardando o feirante, ${formatWhen(coleta.data_retirada).toLowerCase()}`
            : `Retirada ${formatWhen(coleta.data_retirada).toLowerCase()}`}
      </p>

      {aceita && contato && (
        <div className="contact">
          <span className="contact-name">
            Combine com <strong>{contato.nome}</strong>
          </span>
          <div className="contact-actions">
            <a className="contact-btn" href={`tel:${contato.telefone.replace(/[^\d+]/g, '')}`}>
              <Icon name="phone" size={20} />
              Ligar
            </a>
            {whatsapp && (
              <a className="contact-btn" href={whatsapp} target="_blank" rel="noreferrer">
                <Icon name="message" size={20} />
                WhatsApp
              </a>
            )}
            <a className="contact-btn" href={rota} target="_blank" rel="noreferrer">
              <Icon name="route" size={20} />
              Rota
            </a>
          </div>
        </div>
      )}

      {aceita && !admin && (
        <button type="button" className="btn btn--primary btn--block" onClick={() => onConfirm(coleta)}>
          <Icon name="scale" size={20} />
          Já busquei, confirmar
        </button>
      )}
    </motion.article>
  )
}

export default function Coletas() {
  const { user } = useAuth()
  const admin = user.perfil === PERFIL.ADMIN
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('andamento')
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

  const groups = splitSolicitacoes(items)
  const andamento = [...groups.aceitas, ...groups.pendentes]
  const historico = [...groups.concluidas, ...groups.encerradas]
  const list = tab === 'andamento' ? andamento : historico

  return (
    <Screen title={admin ? 'Coletas da rede' : 'Coletas'} tabbed>
      <Segmented
        label="Situação das coletas"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'andamento', label: 'Em andamento', count: andamento.length },
          { value: 'historico', label: 'Histórico' },
        ]}
      />

      {loading ? (
        <LoadingList count={3} height={140} label="Carregando coletas" />
      ) : error ? (
        <ErrorNote message={error} onRetry={load} />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} className="stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {list.length === 0 ? (
              tab === 'andamento' && !admin ? (
                <EmptyState
                  icon="truck"
                  title="Nenhuma coleta marcada"
                  text="Escolha uma oferta no mapa e peça a coleta."
                  action={
                    <Link to="/mapa" className="btn btn--primary btn--lg">
                      Abrir mapa
                    </Link>
                  }
                />
              ) : (
                <EmptyState
                  icon={tab === 'andamento' ? 'truck' : 'clock'}
                  title={tab === 'andamento' ? 'Nenhuma coleta em andamento' : 'Sem histórico ainda'}
                  text={admin ? 'Pedidos e retiradas de toda a rede aparecem aqui.' : 'Suas coletas concluídas aparecem aqui.'}
                />
              )
            ) : (
              list.map((coleta) => <ColetaCard key={coleta.id} coleta={coleta} onConfirm={setConfirming} admin={admin} />)
            )}
          </motion.div>
        </AnimatePresence>
      )}

      <ConfirmColetaSheet
        solicitacao={confirming}
        onClose={() => setConfirming(null)}
        onDone={() => {
          setConfirming(null)
          setTab('historico')
          load()
        }}
      />
    </Screen>
  )
}
