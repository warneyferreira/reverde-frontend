import { useEffect } from 'react'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import L from '../../utils/leafletIcon'
import { TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatDeadline, formatNumber } from '../../utils/format'
import Icon from '../Icon'

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function RecenterMap({ latitude, longitude }) {
  const map = useMap()
  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom(), { animate: true })
  }, [latitude, longitude, map])
  return null
}

function offerIcon(offer) {
  return L.divIcon({
    className: 'offer-marker-shell',
    html: `<span class="offer-marker"><strong>${formatNumber(offer.peso_estimado_kg)}</strong><small>kg</small></span>`,
    iconSize: [64, 38],
    iconAnchor: [32, 36],
    popupAnchor: [0, -34],
  })
}

export default function OffersMap({ center, offers, userLocation, radiusKm, height = null }) {
  const centerPosition = [center.latitude, center.longitude]

  return (
    <div className="map-frame offers-map" style={height ? { height } : undefined}>
      <MapContainer
        center={centerPosition}
        zoom={12}
        scrollWheelZoom
        className="leaflet-map"
        zoomControl
      >
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <RecenterMap latitude={center.latitude} longitude={center.longitude} />

        {radiusKm ? (
          <Circle
            center={centerPosition}
            radius={Number(radiusKm) * 1000}
            pathOptions={{
              color: '#2a6243',
              weight: 1.5,
              fillColor: '#78936b',
              fillOpacity: 0.07,
              dashArray: '4 6',
            }}
          />
        ) : null}

        {userLocation && (
          <CircleMarker
            center={[userLocation.latitude, userLocation.longitude]}
            radius={7}
            pathOptions={{ color: '#fffdf7', weight: 3, fillColor: '#2a6243', fillOpacity: 1 }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              Sua localização
            </Tooltip>
          </CircleMarker>
        )}

        {offers.map((offer) => (
          <Marker
            key={offer.id}
            position={[offer.ponto.latitude, offer.ponto.longitude]}
            icon={offerIcon(offer)}
            keyboard
            title={`${TIPO_RESIDUO_LABEL[offer.tipo_residuo] || offer.tipo_residuo} em ${offer.ponto.nome}`}
          >
            <Popup className="offer-popup" maxWidth={270} minWidth={230}>
              <div className="map-popup">
                <span className="map-popup-type">
                  {TIPO_RESIDUO_LABEL[offer.tipo_residuo] || offer.tipo_residuo}
                </span>
                <h3>{formatNumber(offer.peso_estimado_kg)} kg disponíveis</h3>
                <p>
                  <Icon name="pin" size={14} />
                  {offer.ponto.nome}
                </p>
                <p>
                  <Icon name="clock" size={14} />
                  Retirada até {formatDeadline(offer.disponivel_ate)}
                </p>
                {offer.distancia_km != null && (
                  <p>
                    <Icon name="target" size={14} />
                    {formatNumber(offer.distancia_km)} km de você
                  </p>
                )}
                <Link to={`/oferta/${offer.id}`} className="btn btn-primary btn-sm btn-block">
                  Ver oferta
                  <Icon name="arrow-right" size={15} />
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
