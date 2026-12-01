import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi } from '../../api/services'
import { EmptyState, ErrorBanner, LoadingBlock } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import OffersMap from '../../components/maps/OffersMap'
import {
  RAIOS_KM,
  TERESINA_CENTER,
  TIPO_RESIDUO,
  TIPO_RESIDUO_LABEL,
} from '../../utils/constants'
import { formatDeadline, formatNumber } from '../../utils/format'

const TERESINA = { latitude: TERESINA_CENTER[0], longitude: TERESINA_CENTER[1] }

export default function Mapa() {
  const [offers, setOffers] = useState([])
  const [tipo, setTipo] = useState('')
  const [raio, setRaio] = useState('')
  const [center, setCenter] = useState(TERESINA)
  const [userLocation, setUserLocation] = useState(null)
  const [locating, setLocating] = useState(true)
  const [locationMessage, setLocationMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocating(false)
      setLocationMessage('Seu navegador não informa localização. Mapa centrado em Teresina.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        setUserLocation(location)
        setCenter(location)
        setLocating(false)
        setLocationMessage('Mapa centrado na sua localização.')
      },
      () => {
        setLocating(false)
        setLocationMessage('Sem acesso à sua localização. Mapa centrado em Teresina.')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }, [])

  useEffect(() => {
    let active = true
    const params = { lat: center.latitude, lng: center.longitude }
    if (tipo) params.tipo = tipo
    if (raio) params.raio_km = raio

    setLoading(true)
    setError('')
    ofertasApi
      .list(params)
      .then(({ data }) => {
        if (active) setOffers(Array.isArray(data) ? data : [])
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
  }, [tipo, raio, center.latitude, center.longitude, reloadKey])

  function locateMe() {
    if (!navigator.geolocation) {
      setLocationMessage('Seu navegador não oferece localização.')
      return
    }
    setLocating(true)
    setLocationMessage('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        setUserLocation(location)
        setCenter(location)
        setLocating(false)
        setLocationMessage('Mapa centrado na sua localização.')
      },
      () => {
        setLocating(false)
        setLocationMessage('Não foi possível acessar sua localização. Tente novamente.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  const hasFilters = Boolean(tipo || raio)

  return (
    <div className="page">
      <PageHeader
        eyebrow="Receptor"
        title="Ofertas próximas"
        description="Resíduo orgânico disponível em Teresina. Filtre por tipo e distância e agende a retirada."
      />

      <div className="filter-bar" role="search" aria-label="Filtros de ofertas">
        <div className="filter-types" role="group" aria-label="Filtrar por tipo de resíduo">
          <button
            type="button"
            className={`filter-chip ${!tipo ? 'is-active' : ''}`.trim()}
            onClick={() => setTipo('')}
            aria-pressed={!tipo}
          >
            Todos
          </button>
          {TIPO_RESIDUO.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`filter-chip ${tipo === item.value ? 'is-active' : ''}`.trim()}
              onClick={() => setTipo(item.value)}
              aria-pressed={tipo === item.value}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="filter-controls">
          <label className="filter-select">
            <Icon name="target" size={16} />
            <span className="sr-only">Distância máxima</span>
            <select value={raio} onChange={(event) => setRaio(event.target.value)}>
              <option value="">Qualquer distância</option>
              {RAIOS_KM.map((km) => (
                <option key={km} value={km}>
                  Até {km} km
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn btn-secondary btn-sm" onClick={locateMe} disabled={locating}>
            <Icon name="compass" size={16} />
            {locating ? 'Localizando…' : 'Perto de mim'}
          </button>
        </div>
      </div>

      <div className="map-layout">
        <div className="map-column">
          <OffersMap
            center={center}
            offers={offers}
            userLocation={userLocation}
            radiusKm={raio}
          />
          <p className="map-location-note">
            <Icon name={userLocation ? 'compass' : 'pin'} size={14} />
            {locating
              ? 'Buscando sua localização para calcular as distâncias…'
              : locationMessage || 'Mapa centrado em Teresina.'}
          </p>
        </div>

        <div className="list-column">
          <div className="map-results-head">
            <h2>
              {loading
                ? 'Buscando ofertas'
                : `${offers.length} ${offers.length === 1 ? 'oferta encontrada' : 'ofertas encontradas'}`}
            </h2>
            <span>{raio ? `Até ${raio} km` : 'Teresina e região'}</span>
          </div>

          {error && (
            <ErrorBanner message={error}>
              <button type="button" className="link-button" onClick={() => setReloadKey((key) => key + 1)}>
                Tentar novamente
              </button>
            </ErrorBanner>
          )}

          {loading ? (
            <LoadingBlock label="Buscando ofertas próximas" />
          ) : offers.length === 0 ? (
            <EmptyState
              icon="map"
              title="Nenhuma oferta com esses filtros"
              description={
                hasFilters
                  ? 'Tente ampliar a distância ou escolher outro tipo de resíduo.'
                  : 'Novas sobras são publicadas ao longo do dia. Volte em alguns minutos.'
              }
              action={
                hasFilters ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setTipo('')
                      setRaio('')
                    }}
                  >
                    Limpar filtros
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setReloadKey((key) => key + 1)}
                  >
                    Atualizar ofertas
                  </button>
                )
              }
            />
          ) : (
            <div className="map-offers-list">
              {offers.map((offer) => (
                <Link className="map-offer-item" key={offer.id} to={`/oferta/${offer.id}`}>
                  <span className="map-offer-icon">
                    <Icon name="leaf" size={19} />
                  </span>
                  <div className="map-offer-copy">
                    <div className="map-offer-title">
                      <strong>{TIPO_RESIDUO_LABEL[offer.tipo_residuo] || offer.tipo_residuo}</strong>
                      {offer.distancia_km != null && (
                        <span className="distance-badge">
                          {formatNumber(offer.distancia_km)} km
                        </span>
                      )}
                    </div>
                    <p className="map-offer-weight">{formatNumber(offer.peso_estimado_kg)} kg</p>
                    <p>
                      <Icon name="pin" size={13} />
                      {offer.ponto.nome}
                    </p>
                    <p>
                      <Icon name="clock" size={13} />
                      Retirar até {formatDeadline(offer.disponivel_ate)}
                    </p>
                  </div>
                  <Icon name="chevron-right" size={18} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
