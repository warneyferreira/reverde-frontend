import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { solicitacoesApi } from '../../api/services'
import ConfirmarColetaForm from '../../components/ConfirmarColetaForm'
import { EmptyState, ErrorBanner, LoadingBlock, SuccessBanner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import SolicitacaoCard from '../../components/SolicitacaoCard'

function statusRank(solicitation) {
  if (solicitation.status === 'ACEITA' && !solicitation.coleta) return 0
  if (solicitation.status === 'PENDENTE') return 1
  if (solicitation.status === 'ACEITA' && solicitation.coleta) return 2
  return 3
}

export default function MinhasColetas() {
  const location = useLocation()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState(location.state?.flash || '')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (location.state?.flash) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    solicitacoesApi
      .list()
      .then(({ data }) => {
        if (active) setItems(Array.isArray(data) ? data : [])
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
  }, [reloadKey])

  function handleConfirmed(solicitationId, coleta) {
    setItems((current) =>
      current.map((item) => (item.id === solicitationId ? { ...item, coleta } : item)),
    )
    setFlash('Coleta confirmada! O peso real já compõe os indicadores.')
  }

  const sorted = [...items].sort((a, b) => {
    const rankDiff = statusRank(a) - statusRank(b)
    if (rankDiff !== 0) return rankDiff
    return b.id - a.id
  })

  const pendingCount = items.filter((item) => item.status === 'PENDENTE').length
  const acceptedCount = items.filter(
    (item) => item.status === 'ACEITA' && !item.coleta,
  ).length
  const doneCount = items.filter((item) => item.status === 'ACEITA' && item.coleta).length

  return (
    <div className="page">
      <PageHeader
        eyebrow="Receptor"
        title="Minhas coletas"
        description="Acompanhe suas solicitações e confirme a retirada com o peso real."
        actions={
          <Link className="btn btn-secondary" to="/mapa">
            <Icon name="map" size={17} />
            Ver ofertas
          </Link>
        }
      />

      {flash && <SuccessBanner message={flash} />}
      {error && (
        <ErrorBanner message={error}>
          <button type="button" className="link-button" onClick={() => setReloadKey((key) => key + 1)}>
            Tentar novamente
          </button>
        </ErrorBanner>
      )}

      {!loading && items.length > 0 && (
        <div className="inline-stats">
          <div>
            <strong>{pendingCount}</strong>
            <span>aguardando</span>
          </div>
          <div>
            <strong>{acceptedCount}</strong>
            <span>{acceptedCount === 1 ? 'aceita' : 'aceitas'}</span>
          </div>
          <div>
            <strong>{doneCount}</strong>
            <span>{doneCount === 1 ? 'concluída' : 'concluídas'}</span>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Carregando suas coletas" />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon="truck"
          title="Nenhuma coleta por aqui"
          description="Encontre uma oferta no mapa, escolha o melhor horário e solicite a retirada."
          action={
            <Link className="btn btn-primary" to="/mapa">
              Encontrar ofertas
              <Icon name="arrow-right" size={17} />
            </Link>
          }
        />
      ) : (
        <div className="solicitacoes-list">
          {sorted.map((solicitation) => (
            <SolicitacaoCard
              key={solicitation.id}
              solicitacao={solicitation}
              view="receptor"
              footer={
                solicitation.status === 'ACEITA' && !solicitation.coleta ? (
                  <ConfirmarColetaForm
                    solicitacao={solicitation}
                    onConfirmed={(coleta) => handleConfirmed(solicitation.id, coleta)}
                  />
                ) : null
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
