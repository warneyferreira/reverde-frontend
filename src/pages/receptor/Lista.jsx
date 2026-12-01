import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi } from '../../api/services'
import OfferCard from '../../components/OfferCard'
import ResidueIcon from '../../components/ResidueIcon'
import Screen from '../../components/Screen'
import { EmptyState, ErrorNote, LoadingList } from '../../components/ui'
import { usePosition } from '../../hooks/usePosition'
import { TIPO_RESIDUO } from '../../utils/constants'
import { formatDayLabel, formatNumber } from '../../utils/format'

// Agrupa pelo dia do prazo: o que vence primeiro aparece primeiro.
function groupByDeadline(offers) {
  const sorted = [...offers].sort((a, b) => {
    const byDay = new Date(a.disponivel_ate).setHours(0, 0, 0, 0) - new Date(b.disponivel_ate).setHours(0, 0, 0, 0)
    if (byDay) return byDay
    return (a.distancia_km ?? 0) - (b.distancia_km ?? 0)
  })
  const groups = []
  for (const offer of sorted) {
    const label = formatDayLabel(offer.disponivel_ate)
    const last = groups.at(-1)
    if (last?.label === label) last.items.push(offer)
    else groups.push({ label, items: [offer] })
  }
  return groups
}

const SECTION_TITLE = { Hoje: 'Buscar hoje', Amanhã: 'Buscar até amanhã' }

export default function Lista() {
  const { center } = usePosition()
  const [tipo, setTipo] = useState('')
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    const params = { lat: center.latitude, lng: center.longitude }
    if (tipo) params.tipo = tipo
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
  }, [center.latitude, center.longitude, tipo, reload])

  const total = offers.reduce((sum, offer) => sum + Number(offer.peso_estimado_kg || 0), 0)
  const groups = groupByDeadline(offers)

  return (
    <Screen
      title="Ofertas abertas"
      subtitle={!loading && offers.length > 0 ? `${formatNumber(total)} kg esperando quem busque` : undefined}
      tabbed
    >
      <div className="chip-scroll" role="group" aria-label="Filtrar por tipo de resíduo">
        <button type="button" className={!tipo ? 'chip is-active' : 'chip'} aria-pressed={!tipo} onClick={() => setTipo('')}>
          Todos
        </button>
        {TIPO_RESIDUO.map((item) => (
          <button
            key={item.value}
            type="button"
            className={tipo === item.value ? 'chip is-active' : 'chip'}
            aria-pressed={tipo === item.value}
            onClick={() => setTipo(tipo === item.value ? '' : item.value)}
          >
            <ResidueIcon tipo={item.value} size={18} />
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingList count={4} label="Carregando ofertas" />
      ) : error ? (
        <ErrorNote message={error} onRetry={() => setReload((value) => value + 1)} />
      ) : offers.length === 0 ? (
        <EmptyState
          art={<ResidueIcon tipo={tipo || 'OUTROS'} size={52} />}
          title={tipo ? 'Nada desse tipo agora' : 'Nenhuma oferta aberta'}
          text={tipo ? 'Veja os outros tipos ou volte mais tarde.' : 'As feiras publicam sobras ao longo do dia.'}
        />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tipo || 'todos'}
            className="stack stack--lg"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          >
            {groups.map((group) => (
              <section key={group.label} className="stack" aria-label={SECTION_TITLE[group.label] || group.label}>
                <h2 className="section-title">{SECTION_TITLE[group.label] || `Até ${group.label.toLowerCase()}`}</h2>
                {group.items.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} to={`/oferta/${offer.id}`} showPonto />
                ))}
              </section>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </Screen>
  )
}
