import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, motion, useDragControls, useMotionValue } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi } from '../../api/services'
import Icon from '../../components/Icon'
import OffersMap from '../../components/maps/OffersMap'
import OfferCard from '../../components/OfferCard'
import ResidueIcon from '../../components/ResidueIcon'
import Sheet from '../../components/Sheet'
import { EmptyState, ErrorNote, LoadingList, Spinner } from '../../components/ui'
import { RAIOS_KM, TIPO_RESIDUO } from '../../utils/constants'
import { haptic } from '../../utils/haptics'
import { usePosition } from '../../hooks/usePosition'

const PEEK = 196
const SPRING = { type: 'spring', duration: 0.45, bounce: 0 }

// Para onde o gesto "joga" o painel (projeção de momento, como no iOS).
const project = (velocity, rate = 0.998) => ((velocity / 1000) * rate) / (1 - rate)

export default function Mapa() {
  const { center, user, locating, locate } = usePosition()
  const [tipo, setTipo] = useState('')
  const [raio, setRaio] = useState('')
  const [radiusOpen, setRadiusOpen] = useState(false)
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [selectedId, setSelectedId] = useState(null)

  const stageRef = useRef(null)
  const listRef = useRef(null)
  const [panelHeight, setPanelHeight] = useState(520)
  const collapsedY = Math.max(panelHeight - PEEK, 0)
  const y = useMotionValue(collapsedY)
  const dragControls = useDragControls()
  const [expanded, setExpanded] = useState(false)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const measure = () => setPanelHeight(Math.round(stage.clientHeight * 0.78))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    y.set(expanded ? 0 : collapsedY)
    // Só reposiciona quando a altura muda; o gesto cuida do resto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsedY])

  const snap = useCallback(
    (open, velocity = 0) => {
      setExpanded(open)
      animate(y, open ? 0 : collapsedY, { ...SPRING, velocity })
    },
    [collapsedY, y],
  )

  useEffect(() => {
    let active = true
    const params = { lat: center.latitude, lng: center.longitude }
    if (tipo) params.tipo = tipo
    if (raio) params.raio_km = raio
    setLoading(true)
    setError('')
    ofertasApi
      .list(params)
      .then(({ data }) => active && setOffers(data))
      .catch((requestError) => active && setError(normalizeApiError(requestError).message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [center.latitude, center.longitude, tipo, raio, reload])

  function select(id) {
    haptic()
    setSelectedId(id)
    snap(false)
    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sorted = selectedId
    ? [...offers].sort((a, b) => (a.id === selectedId ? -1 : b.id === selectedId ? 1 : 0))
    : offers

  const headline = loading
    ? 'Procurando ofertas'
    : offers.length === 0
      ? 'Nenhuma oferta agora'
      : `${offers.length} ${offers.length === 1 ? 'oferta' : 'ofertas'} ${raio ? `até ${raio} km` : 'perto de você'}`

  return (
    <div className="map-screen" ref={stageRef}>
      <h1 className="sr-only">Ofertas no mapa</h1>
      <div className="map-canvas">
        <OffersMap
          center={center}
          offers={offers}
          userLocation={user}
          radiusKm={raio}
          selectedId={selectedId}
          onSelect={select}
          bottomInset={PEEK}
        />
      </div>

      <div className="map-filters" role="group" aria-label="Filtrar por tipo de resíduo">
        <button
          type="button"
          className={!tipo ? 'map-chip is-active' : 'map-chip'}
          aria-pressed={!tipo}
          onClick={() => setTipo('')}
        >
          Todos
        </button>
        {TIPO_RESIDUO.map((item) => (
          <button
            key={item.value}
            type="button"
            className={tipo === item.value ? 'map-chip is-active' : 'map-chip'}
            aria-pressed={tipo === item.value}
            onClick={() => setTipo(tipo === item.value ? '' : item.value)}
          >
            <ResidueIcon tipo={item.value} size={18} />
            {item.label}
          </button>
        ))}
      </div>

      <div className="map-tools" style={{ bottom: PEEK + 14 }}>
        <button type="button" className="map-tool" onClick={() => setRadiusOpen(true)} aria-label="Distância máxima">
          <Icon name="sliders" size={20} />
          <span>{raio ? `${raio} km` : 'Raio'}</span>
        </button>
        <button type="button" className="map-tool map-tool--round" onClick={() => locate(true)} aria-label="Centralizar em mim">
          {locating ? <Spinner size={18} /> : <Icon name="locate" size={22} />}
        </button>
      </div>

      <motion.section
        className="map-panel"
        style={{ y, height: panelHeight }}
        drag="y"
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: collapsedY }}
        dragElastic={0.06}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          const projected = y.get() + project(info.velocity.y)
          snap(projected < collapsedY / 2, info.velocity.y)
        }}
        aria-label="Lista de ofertas"
      >
        <div className="map-panel-head" onPointerDown={(event) => dragControls.start(event)}>
          <span className="map-panel-grabber" />
          <div className="map-panel-title">
            <h2>{headline}</h2>
            <button type="button" className="nav-text" onClick={() => snap(!expanded)}>
              {expanded ? 'Ver mapa' : 'Ver lista'}
            </button>
          </div>
        </div>

        <div className="map-panel-list" ref={listRef} style={{ overflowY: expanded ? 'auto' : 'hidden' }}>
          {loading ? (
            <LoadingList count={2} height={84} label="Procurando ofertas" />
          ) : error ? (
            <ErrorNote message={error} onRetry={() => setReload((value) => value + 1)} />
          ) : offers.length === 0 ? (
            <EmptyState
              icon="map"
              title={tipo || raio ? 'Nada com esses filtros' : 'Volte daqui a pouco'}
              text={
                tipo || raio
                  ? 'Tente outro tipo de resíduo ou aumente a distância.'
                  : 'As feiras publicam sobras ao longo do dia.'
              }
              action={
                (tipo || raio) && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setTipo('')
                      setRaio('')
                    }}
                  >
                    Limpar filtros
                  </button>
                )
              }
            />
          ) : (
            <div className="stack">
              {sorted.map((offer) => (
                <OfferCard key={offer.id} offer={offer} to={`/oferta/${offer.id}`} showPonto selected={offer.id === selectedId} />
              ))}
            </div>
          )}
        </div>
      </motion.section>

      <Sheet open={radiusOpen} onClose={() => setRadiusOpen(false)} title="Até que distância?">
        <div className="option-list" role="radiogroup" aria-label="Distância máxima">
          {[{ value: '', label: 'Qualquer distância' }, ...RAIOS_KM.map((km) => ({ value: String(km), label: `Até ${km} km` }))].map(
            (option) => (
              <button
                key={option.value || 'all'}
                type="button"
                role="radio"
                aria-checked={raio === option.value}
                className="option-row"
                onClick={() => {
                  setRaio(option.value)
                  setRadiusOpen(false)
                }}
              >
                {option.label}
                {raio === option.value && <Icon name="check" size={20} strokeWidth={2.4} />}
              </button>
            ),
          )}
        </div>
      </Sheet>
    </div>
  )
}
