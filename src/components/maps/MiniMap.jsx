import { AttributionControl, MapContainer, Marker, TileLayer } from 'react-leaflet'
import { pinIcon, TILE_ATTRIBUTION, TILE_URL } from './tiles'

// Mapa estático de um ponto, sem gestos: serve de contexto visual.
export default function MiniMap({ latitude, longitude, color, zoom = 16, className = '' }) {
  return (
    <div className={`mini-map ${className}`.trim()}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={zoom}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        boxZoom={false}
        keyboard={false}
        attributionControl={false}
        className="leaflet-map"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <AttributionControl position="bottomright" prefix={false} />
        <Marker position={[latitude, longitude]} icon={pinIcon(color)} interactive={false} />
      </MapContainer>
    </div>
  )
}
