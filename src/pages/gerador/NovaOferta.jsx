import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi, pontosApi } from '../../api/services'
import Icon from '../../components/Icon'
import ResidueIcon, { ResidueBadge } from '../../components/ResidueIcon'
import Screen from '../../components/Screen'
import { useToast } from '../../components/toast/context'
import { EmptyState, ErrorNote, LoadingList, Spinner, Switch, TextField } from '../../components/ui'
import { TIPO_RESIDUO, TIPO_RESIDUO_LABEL } from '../../utils/constants'
import { formatWhen, toApiDateTime, toDateTimeLocal } from '../../utils/format'
import { haptic } from '../../utils/haptics'
import { goBackOr } from '../../utils/navigation'
import { PESO_MAX_KG, deadlinePresets, parsePeso, validateOferta } from '../../utils/oferta'

const QUICK_KG = [10, 20, 50, 100]
const STEP_KG = 5

const stepMotion = {
  enter: (dir) => ({ x: dir > 0 ? '30%' : '-30%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? '-30%' : '30%', opacity: 0 }),
}

export default function NovaOferta() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()

  const [step, setStep] = useState('tipo')
  const [dir, setDir] = useState(1)
  const [presets] = useState(() => deadlinePresets())
  const [form, setForm] = useState({
    tipo_residuo: '',
    peso_estimado_kg: '20',
    disponivel_ate: toDateTimeLocal(presets[0].date),
    descricao: '',
    declaracao_separacao: false,
  })
  const [customDeadline, setCustomDeadline] = useState(false)
  const [ponto, setPonto] = useState(undefined)
  const [blocked, setBlocked] = useState('')
  const [loadError, setLoadError] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (editing) {
          const { data: oferta } = await ofertasApi.get(id)
          if (!active) return
          setPonto(oferta.ponto)
          if (oferta.status !== 'ABERTA') {
            setBlocked('Só dá para editar ofertas abertas. Esta já saiu do mapa.')
            return
          }
          setForm({
            tipo_residuo: oferta.tipo_residuo,
            peso_estimado_kg: String(oferta.peso_estimado_kg),
            disponivel_ate: toDateTimeLocal(oferta.disponivel_ate),
            descricao: oferta.descricao || '',
            declaracao_separacao: Boolean(oferta.declaracao_separacao),
          })
          setCustomDeadline(true)
          setStep('detalhes')
          return
        }
        const [{ data: pontos }, { data: minhas }] = await Promise.all([
          pontosApi.list(),
          ofertasApi.list({ minhas: true }).catch(() => ({ data: [] })),
        ])
        if (!active) return
        setPonto(pontos[0] || null)
        // Pré-preenche com a última oferta: quem doa sempre a mesma coisa publica em um toque.
        const ultima = [...minhas].sort((a, b) => b.id - a.id)[0]
        if (ultima) {
          setForm((current) => ({
            ...current,
            tipo_residuo: ultima.tipo_residuo,
            peso_estimado_kg: String(ultima.peso_estimado_kg),
            descricao: ultima.descricao || '',
          }))
          setStep('detalhes')
        }
      } catch (error) {
        if (active) setLoadError(normalizeApiError(error).message)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [editing, id])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setMessage('')
  }

  function chooseTipo(tipo) {
    haptic()
    update('tipo_residuo', tipo)
    setDir(1)
    setStep('detalhes')
  }

  function changeTipo() {
    setDir(-1)
    setStep('tipo')
  }

  function nudgePeso(delta) {
    const atual = parsePeso(form.peso_estimado_kg)
    const base = Number.isFinite(atual) ? atual : 0
    const next = Math.min(PESO_MAX_KG, Math.max(0, Math.round((base + delta) / STEP_KG) * STEP_KG))
    haptic()
    update('peso_estimado_kg', String(next))
  }

  async function handleSubmit(event) {
    event?.preventDefault()
    const found = validateOferta(form)
    setErrors(found)
    if (Object.keys(found).length) {
      haptic('warning')
      if (found.tipo_residuo) changeTipo()
      return
    }
    setSubmitting(true)
    const payload = {
      tipo_residuo: form.tipo_residuo,
      peso_estimado_kg: parsePeso(form.peso_estimado_kg),
      descricao: form.descricao.trim(),
      disponivel_ate: toApiDateTime(form.disponivel_ate),
      declaracao_separacao: true,
    }
    try {
      if (editing) await ofertasApi.update(id, payload)
      else await ofertasApi.create(payload)
      toast(editing ? 'Oferta atualizada' : 'Oferta publicada no mapa')
      goBackOr(navigate, '/ofertas')
    } catch (error) {
      const normalized = normalizeApiError(error)
      setErrors(normalized.fields)
      setMessage(normalized.message)
      setSubmitting(false)
    }
  }

  const close = (
    <button type="button" className="nav-text" onClick={() => goBackOr(navigate, '/ofertas')}>
      Cancelar
    </button>
  )
  const title = editing ? 'Editar oferta' : 'Nova oferta'
  const loading = ponto === undefined && !loadError

  if (loading || loadError || blocked || ponto === null) {
    return (
      <Screen title={title} large={false} left={close} className="screen--modal">
        {loading && <LoadingList count={3} height={96} label="Preparando o formulário" />}
        <ErrorNote message={loadError} />
        {blocked && <EmptyState icon="info" title="Oferta encerrada" text={blocked} />}
        {ponto === null && (
          <EmptyState
            art={<Icon name="store" size={32} />}
            title="Antes, marque sua banca"
            text="A oferta precisa de um ponto de retirada para aparecer no mapa."
            action={
              <Link to="/ponto" replace className="btn btn--primary btn--lg">
                Marcar no mapa
              </Link>
            }
          />
        )}
      </Screen>
    )
  }

  const peso = parsePeso(form.peso_estimado_kg)
  const selectedPreset = customDeadline
    ? null
    : presets.find((preset) => toDateTimeLocal(preset.date) === form.disponivel_ate)

  return (
    <Screen
      title={title}
      large={false}
      left={close}
      className="screen--modal"
      footer={
        step === 'detalhes' && (
          <button type="submit" form="oferta-form" className="btn btn--primary btn--block btn--lg" disabled={submitting}>
            {submitting ? <Spinner /> : editing ? 'Salvar alterações' : 'Publicar oferta'}
          </button>
        )
      }
    >
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        {step === 'tipo' ? (
          <motion.section
            key="tipo"
            custom={dir}
            variants={stepMotion}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
          >
            <h2 className="step-title">O que sobrou hoje?</h2>
            {errors.tipo_residuo && <p className="field-error">{errors.tipo_residuo}</p>}
            <div className="residue-grid">
              {TIPO_RESIDUO.map((tipo) => (
                <button
                  key={tipo.value}
                  type="button"
                  className={form.tipo_residuo === tipo.value ? 'residue-tile is-selected' : 'residue-tile'}
                  onClick={() => chooseTipo(tipo.value)}
                >
                  <ResidueIcon tipo={tipo.value} size={44} />
                  <strong>{tipo.label}</strong>
                  <span>{tipo.hint}</span>
                </button>
              ))}
            </div>
          </motion.section>
        ) : (
          <motion.form
            key="detalhes"
            id="oferta-form"
            className="stack stack--lg"
            custom={dir}
            variants={stepMotion}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
            onSubmit={handleSubmit}
            noValidate
          >
            <ErrorNote message={message} />

            <button type="button" className="tipo-summary" onClick={changeTipo}>
              <ResidueBadge tipo={form.tipo_residuo} size={44} />
              <span>
                <strong>{TIPO_RESIDUO_LABEL[form.tipo_residuo]}</strong>
                <span>{ponto.nome}</span>
              </span>
              <span className="tipo-summary-action">Trocar</span>
            </button>

            <section className="group" aria-labelledby="peso-label">
              <h3 id="peso-label" className="group-label">
                Quanto, mais ou menos?
              </h3>
              <div className={errors.peso_estimado_kg ? 'stepper has-error' : 'stepper'}>
                <button type="button" className="stepper-btn" onClick={() => nudgePeso(-STEP_KG)} aria-label="Diminuir 5 kg" disabled={!(peso > 0)}>
                  <Icon name="minus" size={22} strokeWidth={2.4} />
                </button>
                <label className="stepper-value">
                  <span className="sr-only">Peso estimado em kg</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.peso_estimado_kg}
                    onChange={(event) => update('peso_estimado_kg', event.target.value.replace(/[^\d.,]/g, ''))}
                    aria-invalid={errors.peso_estimado_kg ? true : undefined}
                    aria-describedby={errors.peso_estimado_kg ? 'peso-error' : undefined}
                  />
                  <span>kg</span>
                </label>
                <button type="button" className="stepper-btn" onClick={() => nudgePeso(STEP_KG)} aria-label="Aumentar 5 kg">
                  <Icon name="plus" size={22} strokeWidth={2.4} />
                </button>
              </div>
              {errors.peso_estimado_kg && (
                <p className="field-error" id="peso-error">
                  {errors.peso_estimado_kg}
                </p>
              )}
              <div className="chips" role="group" aria-label="Pesos rápidos">
                {QUICK_KG.map((kg) => (
                  <button
                    key={kg}
                    type="button"
                    className={peso === kg ? 'chip is-active' : 'chip'}
                    aria-pressed={peso === kg}
                    onClick={() => update('peso_estimado_kg', String(kg))}
                  >
                    {kg} kg
                  </button>
                ))}
              </div>
            </section>

            <section className="group" aria-labelledby="prazo-label">
              <h3 id="prazo-label" className="group-label">
                Pode buscar até
              </h3>
              <div className="chips" role="group" aria-labelledby="prazo-label">
                {presets.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    className={selectedPreset?.key === preset.key ? 'chip is-active' : 'chip'}
                    aria-pressed={selectedPreset?.key === preset.key}
                    onClick={() => {
                      setCustomDeadline(false)
                      update('disponivel_ate', toDateTimeLocal(preset.date))
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={customDeadline ? 'chip is-active' : 'chip'}
                  aria-pressed={customDeadline}
                  onClick={() => setCustomDeadline(true)}
                >
                  <Icon name="calendar" size={16} />
                  Outro
                </button>
              </div>
              {customDeadline && (
                <TextField
                  label="Data e hora"
                  type="datetime-local"
                  value={form.disponivel_ate}
                  min={toDateTimeLocal(new Date())}
                  onChange={(event) => update('disponivel_ate', event.target.value)}
                  hint={form.disponivel_ate ? formatWhen(form.disponivel_ate) : undefined}
                />
              )}
              {errors.disponivel_ate && <p className="field-error">{errors.disponivel_ate}</p>}
            </section>

            <TextField
              label="Observação (opcional)"
              rows={2}
              value={form.descricao}
              onChange={(event) => update('descricao', event.target.value)}
              placeholder="Ex.: mamão e banana maduros, em caixas"
              error={errors.descricao}
            />

            <Switch
              label="O resíduo está separado de plástico e outros materiais"
              checked={form.declaracao_separacao}
              onChange={(value) => {
                haptic()
                update('declaracao_separacao', value)
              }}
              error={errors.declaracao_separacao}
            />
          </motion.form>
        )}
      </AnimatePresence>
    </Screen>
  )
}
