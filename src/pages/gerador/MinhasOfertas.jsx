import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi, pontosApi } from '../../api/services'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EmptyState, ErrorBanner, LoadingBlock, SuccessBanner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatDeadline, formatNumber } from '../../utils/format'

export default function MinhasOfertas() {
  const location = useLocation()
  const navigate = useNavigate()
  const [offers, setOffers] = useState([])
  const [point, setPoint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [flash, setFlash] = useState(location.state?.flash || '')
  const [actionError, setActionError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  function loadOffers() {
    setLoading(true)
    setLoadError('')
    Promise.all([
      ofertasApi.list({ minhas: true }),
      pontosApi.list().catch(() => ({ data: [] })),
    ])
      .then(([offersResponse, pointsResponse]) => {
        setOffers(Array.isArray(offersResponse.data) ? offersResponse.data : [])
        setPoint(pointsResponse.data[0] || null)
      })
      .catch((error) => setLoadError(normalizeApiError(error).message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadOffers()
  }, [])

  useEffect(() => {
    if (location.state?.flash) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.state, location.pathname, navigate])

  async function handleCancel() {
    if (!cancelTarget) return
    setCancelling(true)
    setActionError('')
    try {
      await ofertasApi.remove(cancelTarget.id)
      setOffers((current) =>
        current.map((offer) =>
          offer.id === cancelTarget.id ? { ...offer, status: 'CANCELADA' } : offer,
        ),
      )
      setFlash('Oferta cancelada. Ela não aparece mais no mapa dos receptores.')
      setCancelTarget(null)
    } catch (error) {
      setActionError(normalizeApiError(error).message)
      setCancelTarget(null)
    } finally {
      setCancelling(false)
    }
  }

  const sortedOffers = [...offers].sort((a, b) => b.id - a.id)
  const openCount = offers.filter((offer) => offer.status === 'ABERTA').length
  const reservedCount = offers.filter((offer) => offer.status === 'RESERVADA').length

  return (
    <div className="page">
      <PageHeader
        eyebrow="Gerador"
        title="Minhas ofertas"
        description="Publique as sobras do dia e acompanhe o que já encontrou destino."
        actions={
          <Link className="btn btn-primary" to="/ofertas/nova">
            <Icon name="plus" size={18} />
            Nova oferta
          </Link>
        }
      />

      {flash && <SuccessBanner message={flash} />}
      {actionError && <ErrorBanner message={actionError} />}

      {!loading && !point && (
        <div className="alert alert-warning">
          <Icon name="pin" size={19} />
          <div className="alert-copy">
            <strong>Você ainda não tem um ponto de geração.</strong>
            <span>Cadastre o local de retirada antes de publicar ofertas.</span>
          </div>
          <Link className="btn btn-sm btn-secondary" to="/ponto">
            Cadastrar
          </Link>
        </div>
      )}

      {loadError && (
        <ErrorBanner message={loadError}>
          <button type="button" className="link-button" onClick={loadOffers}>
            Tentar novamente
          </button>
        </ErrorBanner>
      )}

      {!loading && offers.length > 0 && (
        <div className="inline-stats">
          <div>
            <strong>{openCount}</strong>
            <span>{openCount === 1 ? 'aberta' : 'abertas'}</span>
          </div>
          <div>
            <strong>{reservedCount}</strong>
            <span>{reservedCount === 1 ? 'reservada' : 'reservadas'}</span>
          </div>
          <div>
            <strong>{offers.length}</strong>
            <span>no total</span>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingBlock label="Carregando suas ofertas" />
      ) : sortedOffers.length === 0 ? (
        <EmptyState
          icon="package"
          title="Nenhuma oferta publicada"
          description="Quando você publicar as sobras do dia, elas aparecem aqui e no mapa dos receptores."
          action={
            point ? (
              <Link className="btn btn-primary" to="/ofertas/nova">
                Publicar primeira oferta
                <Icon name="arrow-right" size={17} />
              </Link>
            ) : (
              <Link className="btn btn-primary" to="/ponto">
                Cadastrar meu ponto
              </Link>
            )
          }
        />
      ) : (
        <div className="offers-list">
          {sortedOffers.map((offer) => {
            const canManage = offer.status === 'ABERTA'
            return (
              <article className="offer-card" key={offer.id}>
                <div className="offer-card-top">
                  <div className="offer-identity">
                    <span className="offer-type-icon">
                      <Icon name="leaf" size={19} />
                    </span>
                    <div>
                      <p className="offer-type-name">
                        {TIPO_RESIDUO_LABEL[offer.tipo_residuo] || offer.tipo_residuo}
                      </p>
                      <p className="offer-point-line">
                        <Icon name="pin" size={13} />
                        {offer.ponto?.nome || point?.nome || 'Ponto de geração'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={offer.status} />
                </div>

                <div className="offer-card-body">
                  <div className="offer-weight">
                    <strong>{formatNumber(offer.peso_estimado_kg)}</strong>
                    <span>kg estimados</span>
                  </div>
                  <div className="offer-details">
                    <p>
                      <Icon name="clock" size={15} />
                      Retirada até <strong>{formatDeadline(offer.disponivel_ate)}</strong>
                    </p>
                    {offer.descricao && <p className="offer-description">{offer.descricao}</p>}
                    {offer.distancia_km != null && (
                      <p>
                        <Icon name="target" size={15} />
                        {formatNumber(offer.distancia_km)} km do receptor
                      </p>
                    )}
                  </div>
                </div>

                <div className="offer-card-footer">
                  <span className="offer-number">Oferta #{offer.id}</span>
                  <div className="offer-actions">
                    {canManage && (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setCancelTarget(offer)}
                        >
                          <Icon name="trash" size={15} />
                          Cancelar
                        </button>
                        <Link className="btn btn-secondary btn-sm" to={`/ofertas/${offer.id}/editar`}>
                          <Icon name="edit" size={15} />
                          Editar
                        </Link>
                      </>
                    )}
                    {(canManage || offer.status === 'RESERVADA') && (
                      <Link className="btn btn-lime btn-sm" to="/solicitacoes">
                        <Icon name="truck" size={15} />
                        Solicitações
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancelar esta oferta?"
        description={
          cancelTarget
            ? `A oferta de ${TIPO_RESIDUO_LABEL[cancelTarget.tipo_residuo] || 'resíduo'} (${formatNumber(cancelTarget.peso_estimado_kg)} kg) deixará de aparecer no mapa. Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Cancelar oferta"
        cancelLabel="Manter oferta"
        busy={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  )
}
