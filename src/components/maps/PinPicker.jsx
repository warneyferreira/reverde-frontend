import { useEffect, useState } from 'react'
import { AttributionControl, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { TILE_ATTRIBUTION, TILE_URL } from './tiles'

function Watcher({ onMoving, onChange, flyTo }) {
  const map = useMap()
  useMapEvents({
    movestart: () => onMoving(true),
    moveend: () => {
      onMoving(false)
      const center = map.getCenter()
      onChange({ latitude: center.lat, longitude: center.lng })
    },
  })

  useEffect(() => {
    if (flyTo) map.flyTo([flyTo.latitude, flyTo.longitude], 17, { duration: 0.8 })
  }, [flyTo, map])

  return null
}

// O mapa se move por baixo de um pino fixo no centro, como nos apps de transporte.
export default function PinPicker({ initial, onChange, flyTo }) {
  const [moving, setMoving] = useState(false)

  return (
    <div className="pin-picker">
      <MapContainer
        center={[initial.latitude, initial.longitude]}
        zoom={initial.zoom ?? 15}
        zoomControl={false}
        attributionControl={false}
        className="leaflet-map"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <AttributionControl position="topright" prefix={false} />
        <Watcher onMoving={setMoving} onChange={onChange} flyTo={flyTo} />
      </MapContainer>
      <div className={moving ? 'center-pin is-lifted' : 'center-pin'} aria-hidden="true">
        <svg width="40" height="52" viewBox="0 0 34 44">
          <path d="M17 43s14-13.2 14-25A14 14 0 0 0 3 18c0 11.8 14 25 14 25Z" fill="var(--brand)" stroke="#fff" strokeWidth="2.5" />
          <circle cx="17" cy="17.5" r="5.5" fill="#fff" />
        </svg>
        <span className="center-pin-shadow" />
      </div>
    </div>
  )
}
