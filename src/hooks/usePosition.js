import { useCallback, useEffect, useState } from 'react'
import { TERESINA_CENTER } from '../utils/constants'

export const TERESINA = { latitude: TERESINA_CENTER[0], longitude: TERESINA_CENTER[1] }

// Localização do usuário; sem permissão, fica no centro de Teresina (US06).
export function usePosition() {
  const [state, setState] = useState({ center: TERESINA, user: null, locating: true })

  const locate = useCallback((precise = false) => {
    if (!navigator.geolocation) {
      setState((current) => ({ ...current, locating: false }))
      return
    }
    setState((current) => ({ ...current, locating: true }))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const here = { latitude: coords.latitude, longitude: coords.longitude }
        setState({ center: here, user: here, locating: false })
      },
      () => setState((current) => ({ ...current, locating: false })),
      { enableHighAccuracy: precise, timeout: 9000, maximumAge: 120000 },
    )
  }, [])

  useEffect(() => locate(false), [locate])

  return { ...state, locate }
}
