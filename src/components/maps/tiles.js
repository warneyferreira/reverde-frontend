import L from 'leaflet'

// Tiles padrão do OpenStreetMap: gratuitos e sem chave (o CARTO passou a exigir chave).
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

const PIN_SVG = (color) =>
  `<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 43s14-13.2 14-25A14 14 0 0 0 3 18c0 11.8 14 25 14 25Z" fill="${color}" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="17.5" r="5.5" fill="#fff"/></svg>`

export function pinIcon(color = '#17784A') {
  return L.divIcon({
    className: 'map-pin-shell',
    html: PIN_SVG(color),
    iconSize: [34, 44],
    iconAnchor: [17, 43],
  })
}
