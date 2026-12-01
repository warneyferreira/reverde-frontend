import { useEffect, useRef, useState } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { API_URL } from '../api/client'
import { normalizeApiError } from '../api/errors'
import { indicadoresApi } from '../api/services'
import { useAuth } from '../auth/context'
import Icon from '../components/Icon'
import Screen from '../components/Screen'
import Segmented from '../components/Segmented'
import { EmptyState, ErrorNote, Skeleton } from '../components/ui'
import { PERFIL } from '../utils/constants'
import { formatNumber, formatWeekLabel, toDateInput } from '../utils/format'

const ADMIN_URL = API_URL.replace(/\/api\/?$/, '/admin/')

function periodParams(period, now = new Date()) {
  if (period === 'anterior') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const end = new Date(now.getFullYear(), now.getMonth(), 0)
    return { inicio: toDateInput(start), fim: toDateInput(end) }
  }
  if (period === '90') {
    const start = new Date(now)
    start.setDate(start.getDate() - 89)
    return { inicio: toDateInput(start), fim: toDateInput(now) }
  }
  return {}
}

function CountUp({ value }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (reduce) {
      node.textContent = formatNumber(value)
      return undefined
    }
    const controls = animate(0, Number(value) || 0, {
      duration: 0.9,
      ease: [0.2, 0, 0, 1],
      onUpdate: (latest) => {
        node.textContent = formatNumber(latest)
      },
    })
    return () => controls.stop()
  }, [value, reduce])
  return <span ref={ref}>{formatNumber(value)}</span>
}

function WeekBars({ weeks }) {
  const max = Math.max(...weeks.map((week) => Number(week.kg)), 1)
  return (
    <figure className="bars">
      <div className="bars-plot" role="img" aria-label={weeks.map((w) => `${formatWeekLabel(w.semana)}: ${formatNumber(w.kg)} kg`).join('; ')}>
        {weeks.map((week, index) => {
          const ratio = Number(week.kg) / max
          return (
            <div className="bar-col" key={week.semana}>
              <span className="bar-value">{Number(week.kg) > 0 ? formatNumber(week.kg) : ''}</span>
              <div className="bar-track">
                <motion.div
                  className="bar"
                  style={{ height: `${Math.max(ratio * 100, Number(week.kg) > 0 ? 4 : 0)}%` }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ type: 'spring', duration: 0.6, bounce: 0, delay: 0.15 + index * 0.05 }}
                />
              </div>
              <span className="bar-label">{formatWeekLabel(week.semana)}</span>
            </div>
          )
        })}
      </div>
      <figcaption className="sr-only">Quilos aproveitados por semana</figcaption>
    </figure>
  )
}

// Números da rede inteira (RF13): o gestor acompanha, gerador e receptor veem o resultado do que fazem.
export default function Impacto() {
  const { user } = useAuth()
  const [period, setPeriod] = useState('mes')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    setData(null)
    setError('')
    indicadoresApi
      .get(periodParams(period))
      .then(({ data: result }) => active && setData(result))
      .catch((requestError) => active && setError(normalizeApiError(requestError).message))
    return () => {
      active = false
    }
  }, [period, reload])

  const topKg = data?.ranking_pontos?.[0]?.kg || 1

  return (
    <Screen
      title="Impacto"
      subtitle="Sobras que voltaram para a terra"
      tabbed
      right={
        user.perfil === PERFIL.ADMIN && (
          <a className="nav-icon" href={ADMIN_URL} target="_blank" rel="noreferrer" aria-label="Abrir administração">
            <Icon name="shield" size={22} />
          </a>
        )
      }
    >
      <Segmented
        label="Período"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'mes', label: 'Este mês' },
          { value: 'anterior', label: 'Mês passado' },
          { value: '90', label: '90 dias' },
        ]}
      />

      {error ? (
        <ErrorNote message={error} onRetry={() => setReload((value) => value + 1)} />
      ) : !data ? (
        <div className="stack" aria-busy="true">
          <Skeleton height={168} />
          <Skeleton height={220} />
        </div>
      ) : (
        <>
          <section className="impact">
            <p className="impact-label">Desviados do aterro</p>
            <p className="impact-number">
              <CountUp value={data.total_kg} />
              <small>kg</small>
            </p>
            <div className="impact-stats">
              <div>
                <strong>{formatNumber(data.total_coletas)}</strong>
                <span>{data.total_coletas === 1 ? 'coleta' : 'coletas'}</span>
              </div>
              <div>
                <strong>{formatNumber(data.total_pontos)}</strong>
                <span>{data.total_pontos === 1 ? 'ponto ativo' : 'pontos ativos'}</span>
              </div>
            </div>
          </section>

          {data.total_coletas === 0 ? (
            <EmptyState icon="chart" title="Nenhuma coleta no período" text="Os números aparecem assim que a primeira retirada for confirmada." />
          ) : (
            <>
              <section className="card">
                <h2 className="card-title">Quilos por semana</h2>
                <WeekBars weeks={data.kg_por_semana} />
              </section>

              <section className="card">
                <h2 className="card-title">Pontos que mais doaram</h2>
                <ol className="ranking">
                  {data.ranking_pontos.map((ponto, index) => (
                    <li key={ponto.ponto_id}>
                      <span className="ranking-pos">{index + 1}</span>
                      <div className="ranking-main">
                        <div className="ranking-row">
                          <span>{ponto.nome}</span>
                          <strong>{formatNumber(ponto.kg)} kg</strong>
                        </div>
                        <div className="ranking-track">
                          <motion.span
                            className="ranking-bar"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: Number(ponto.kg) / topKg }}
                            transition={{ type: 'spring', duration: 0.6, bounce: 0, delay: 0.1 + index * 0.05 }}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          )}
        </>
      )}
    </Screen>
  )
}
