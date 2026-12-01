import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import Icon from '../Icon'
import { TERESINA_CENTER } from '../../utils/constants'
import '../../utils/leafletIcon'

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function Recenter({ latitude, longitude, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (typeof latitude === 'number' && typeof longitude === 'number') {
      map.setView([latitude, longitude], zoom ?? map.getZoom())
    }
  }, [latitude, longitude, zoom, map])
  return null
}

function ClickPicker({ onPick }) {
  useMapEvents({
    click(event) {
      onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng })
    },
  })
  return null
}

function DraggablePoint({ latitude, longitude, onChange }) {
  return (
    <Marker
      position={[latitude, longitude]}
      draggable
      eventHandlers={{
        dragend(event) {
          const point = event.target.getLatLng()
          onChange({ latitude: point.lat, longitude: point.lng })
        },
      }}
    />
  )
}

export function LocationPickerMap({ value, onChange, height = 340 }) {
  const hasPoint = typeof value?.latitude === 'number' && typeof value?.longitude === 'number'
  const center = hasPoint ? [value.latitude, value.longitude] : TERESINA_CENTER

  return (
    <div className="map-frame map-frame-picker" style={{ height }}>
      <MapContainer
        center={center}
        zoom={hasPoint ? 16 : 13}
        scrollWheelZoom={false}
        className="leaflet-map"
      >
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <Recenter
          latitude={hasPoint ? value.latitude : undefined}
          longitude={hasPoint ? value.longitude : undefined}
          zoom={hasPoint ? 16 : undefined}
        />
        <ClickPicker onPick={onChange} />
        {hasPoint && (
          <DraggablePoint
            latitude={value.latitude}
            longitude={value.longitude}
            onChange={onChange}
          />
        )}
      </MapContainer>
      <div className="map-hint">
        <Icon name="pin" size={16} />
        {hasPoint
          ? 'Arraste o marcador ou toque no mapa para ajustar.'
          : 'Toque no mapa para marcar o ponto de retirada.'}
      </div>
    </div>
  )
}

export function StaticPointMap({ point, height = 240 }) {
  if (!point) return null
  const center = [point.latitude, point.longitude]

  return (
    <div className="map-frame" style={{ height }}>
      <MapContainer
        center={center}
        zoom={16}
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        zoomControl={false}
        className="leaflet-map"
      >
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <Marker position={center} />
      </MapContainer>
      <a
        className="map-open-link"
        href={`https://www.openstreetmap.org/?mlat=${point.latitude}&mlon=${point.longitude}#map=17/${point.latitude}/${point.longitude}`}
        target="_blank"
        rel="noreferrer"
      >
        Abrir no mapa
        <Icon name="arrow-right" size={14} />
      </a>
    </div>
  )
}
