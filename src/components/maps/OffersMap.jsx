import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { AttributionControl, Circle, CircleMarker, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { RESIDUE_COLOR } from '../../utils/residue'
import { TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatNumber } from '../../utils/format'
import { TILE_ATTRIBUTION, TILE_URL } from './tiles'

function kgIcon(offer, selected) {
  const color = RESIDUE_COLOR[offer.tipo_residuo] || RESIDUE_COLOR.OUTROS
  return L.divIcon({
    className: 'kg-marker-shell',
    html: `<span class="kg-marker${selected ? ' is-selected' : ''}" style="--residue:${color}"><b>${formatNumber(
      offer.peso_estimado_kg,
    )}</b><i>kg</i></span>`,
    iconSize: [64, 44],
    iconAnchor: [32, 44],
  })
}

// Move a câmera quando o centro ou a oferta escolhida mudam.
// `bottomInset` compensa o painel que cobre a parte de baixo do mapa.
function Camera({ center, selected, bottomInset }) {
  const map = useMap()

  useEffect(() => {
    map.flyTo([center.latitude, center.longitude], Math.max(map.getZoom(), 13), { duration: 0.6 })
  }, [center.latitude, center.longitude, map])

  useEffect(() => {
    if (!selected) return
    const target = map.project([selected.ponto.latitude, selected.ponto.longitude], map.getZoom())
    map.panTo(map.unproject(target.add([0, bottomInset / 2]), map.getZoom()), { duration: 0.45 })
  }, [selected, bottomInset, map])

  return null
}

export default function OffersMap({ center, offers, userLocation, radiusKm, selectedId, onSelect, bottomInset = 0 }) {
  const selected = useMemo(() => offers.find((offer) => offer.id === selectedId) || null, [offers, selectedId])

  return (
    <MapContainer
      center={[center.latitude, center.longitude]}
      zoom={13}
      zoomControl={false}
      attributionControl={false}
      className="leaflet-map"
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <AttributionControl position="topright" prefix={false} />
      <Camera center={center} selected={selected} bottomInset={bottomInset} />

      {radiusKm ? (
        <Circle
          center={[center.latitude, center.longitude]}
          radius={Number(radiusKm) * 1000}
          pathOptions={{ color: '#17784A', weight: 1.5, fillColor: '#17784A', fillOpacity: 0.06, dashArray: '5 7' }}
        />
      ) : null}

      {userLocation && (
        <CircleMarker
          center={[userLocation.latitude, userLocation.longitude]}
          radius={8}
          pathOptions={{ color: '#fff', weight: 3, fillColor: '#2D7FF9', fillOpacity: 1 }}
        />
      )}

      {offers.map((offer) => (
        <Marker
          key={offer.id}
          position={[offer.ponto.latitude, offer.ponto.longitude]}
          icon={kgIcon(offer, offer.id === selectedId)}
          zIndexOffset={offer.id === selectedId ? 1000 : 0}
          title={`${TIPO_RESIDUO_LABEL[offer.tipo_residuo] || 'Resíduo'}, ${formatNumber(offer.peso_estimado_kg)} kg em ${offer.ponto.nome}`}
          keyboard
          eventHandlers={{ click: () => onSelect(offer.id) }}
        />
      ))}
    </MapContainer>
  )
}
