import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { ofertasApi, pontosApi } from '../../api/services'
import { EmptyState, ErrorBanner, LoadingBlock } from '../../components/Feedback'
import FormField from '../../components/FormField'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import { StaticPointMap } from '../../components/maps/PointMaps'
import {
  TIPO_PONTO_LABEL,
  TIPO_RESIDUO,
} from '../../utils/constants'
import { toApiDateTime, toDateTimeLocal } from '../../utils/format'

function defaultDeadline() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(18, 0, 0, 0)
  return toDateTimeLocal(date)
}

function emptyForm() {
  return {
    tipo_residuo: '',
    peso_estimado_kg: '',
    descricao: '',
    disponivel_ate: defaultDeadline(),
    declaracao_separacao: false,
  }
}

export default function NovaOferta() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editMode = Boolean(id)

  const [form, setForm] = useState(emptyForm)
  const [point, setPoint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notEditable, setNotEditable] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setLoadError('')
      try {
        if (editMode) {
          const { data: offer } = await ofertasApi.get(id)
          if (!active) return
          setPoint(offer.ponto)
          setForm({
            tipo_residuo: offer.tipo_residuo,
            peso_estimado_kg: String(offer.peso_estimado_kg),
            descricao: offer.descricao || '',
            disponivel_ate: toDateTimeLocal(offer.disponivel_ate),
            declaracao_separacao: Boolean(offer.declaracao_separacao),
          })
          if (offer.status !== 'ABERTA') {
            setNotEditable(
              `Esta oferta está ${String(offer.status).toLowerCase()} e não pode mais ser editada.`,
            )
          }
        } else {
          const { data: points } = await pontosApi.list()
          if (!active) return
          setPoint(Array.isArray(points) ? points[0] || null : null)

          try {
            const { data: offers } = await ofertasApi.list({ minhas: true })
            if (!active) return
            const last = [...offers].sort((a, b) => b.id - a.id)[0]
            if (last) {
              setForm((current) => ({
                ...current,
                tipo_residuo: last.tipo_residuo || '',
                peso_estimado_kg:
                  last.peso_estimado_kg != null ? String(last.peso_estimado_kg) : '',
                descricao: last.descricao || '',
              }))
            }
          } catch {
            // O pré-preenchimento é opcional; o formulário continua utilizável.
          }
        }
      } catch (error) {
        if (active) setLoadError(normalizeApiError(error).message)
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [editMode, id])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setGeneralError('')
  }

  const selectedType = TIPO_RESIDUO.find((tipo) => tipo.value === form.tipo_residuo)

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = {}
    const weight = Number(String(form.peso_estimado_kg).replace(',', '.'))
    const deadline = form.disponivel_ate ? new Date(form.disponivel_ate) : null

    if (!form.tipo_residuo) errors.tipo_residuo = 'Escolha o tipo de resíduo.'
    if (!form.peso_estimado_kg || !Number.isFinite(weight) || weight <= 0) {
      errors.peso_estimado_kg = 'Informe um peso maior que zero.'
    } else if (weight > 2000) {
      errors.peso_estimado_kg = 'O peso estimado deve ser de no máximo 2.000 kg.'
    }
    if (!deadline || Number.isNaN(deadline.getTime())) {
      errors.disponivel_ate = 'Informe a data e o horário limite para retirada.'
    } else if (deadline.getTime() <= Date.now()) {
      errors.disponivel_ate = 'O prazo de retirada precisa estar no futuro.'
    }
    if (!form.declaracao_separacao) {
      errors.declaracao_separacao =
        'Confirme que o resíduo está separado de plástico e outros materiais não orgânicos.'
    }

    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setGeneralError('')
    const payload = {
      tipo_residuo: form.tipo_residuo,
      peso_estimado_kg: weight,
      descricao: form.descricao.trim(),
      disponivel_ate: toApiDateTime(form.disponivel_ate),
      declaracao_separacao: true,
    }

    try {
      if (editMode) {
        await ofertasApi.update(id, payload)
      } else {
        await ofertasApi.create(payload)
      }
      navigate('/ofertas', {
        replace: true,
        state: { flash: editMode ? 'Oferta atualizada com sucesso.' : 'Oferta publicada com sucesso.' },
      })
    } catch (error) {
      const normalized = normalizeApiError(error)
      setGeneralError(normalized.message)
      setFieldErrors(normalized.fields)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <PageHeader eyebrow="Gerador" title={editMode ? 'Editar oferta' : 'Nova oferta'} />
        <LoadingBlock label="Preparando o formulário" />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="page">
        <PageHeader eyebrow="Gerador" title={editMode ? 'Editar oferta' : 'Nova oferta'} backTo="/ofertas" />
        <ErrorBanner message={loadError}>
          <Link className="link-button" to="/ofertas">
            Voltar para minhas ofertas
          </Link>
        </ErrorBanner>
      </div>
    )
  }

  if (!point) {
    return (
      <div className="page">
        <PageHeader eyebrow="Gerador" title="Nova oferta" backTo="/ofertas" />
        <EmptyState
          icon="pin"
          title="Cadastre seu ponto primeiro"
          description="Toda oferta precisa de um ponto de geração para o receptor saber onde retirar."
          action={
            <Link className="btn btn-primary" to="/ponto">
              Cadastrar ponto de geração
              <Icon name="arrow-right" size={17} />
            </Link>
          }
        />
      </div>
    )
  }

  if (notEditable) {
    return (
      <div className="page">
        <PageHeader eyebrow="Gerador" title="Editar oferta" backTo="/ofertas" />
        <EmptyState
          icon="info"
          title="Oferta não editável"
          description={notEditable}
          action={
            <Link className="btn btn-secondary" to="/ofertas">
              Voltar para minhas ofertas
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Gerador"
        title={editMode ? 'Editar oferta' : 'Nova oferta'}
        description={
          editMode
            ? 'Ajuste os dados enquanto a oferta estiver aberta.'
            : 'Tipo, peso e prazo em uma única tela. Sua última oferta já vem preenchida.'
        }
        backTo="/ofertas"
        actions={!editMode && <span className="step-pill">1 de 1 · menos de 1 minuto</span>}
      />

      <div className="form-layout">
        <form className="card form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-point-line">
            <span className="form-point-icon">
              <Icon name="pin" size={18} />
            </span>
            <span>
              <strong>{point.nome}</strong>
              <small>{point.endereco}</small>
            </span>
            <Link to="/ponto" className="link-button">
              Ver ponto
            </Link>
          </div>

          <ErrorBanner message={generalError} />

          <div className="form-grid">
            <fieldset className={`residue-choice ${fieldErrors.tipo_residuo ? 'has-error' : ''}`.trim()}>
              <legend>
                Tipo de resíduo <span className="required-mark">*</span>
              </legend>
              <div className="choice-chips">
                {TIPO_RESIDUO.map((tipo) => (
                  <label
                    key={tipo.value}
                    className={`choice-chip ${form.tipo_residuo === tipo.value ? 'is-selected' : ''}`.trim()}
                  >
                    <input
                      type="radio"
                      name="tipo_residuo"
                      value={tipo.value}
                      checked={form.tipo_residuo === tipo.value}
                      onChange={() => update('tipo_residuo', tipo.value)}
                    />
                    {tipo.label}
                  </label>
                ))}
              </div>
              {fieldErrors.tipo_residuo ? (
                <p className="field-error" role="alert">
                  {fieldErrors.tipo_residuo}
                </p>
              ) : (
                selectedType && <p className="field-hint">{selectedType.hint}</p>
              )}
            </fieldset>

            <div className="form-row cols-2">
              <FormField
                label="Peso estimado"
                htmlFor="peso_estimado_kg"
                error={fieldErrors.peso_estimado_kg}
                hint="Entre 0,1 kg e 2.000 kg."
                required
              >
                <div className="input-suffix">
                  <input
                    id="peso_estimado_kg"
                    type="number"
                    inputMode="decimal"
                    min="0.1"
                    max="2000"
                    step="0.1"
                    className="input"
                    value={form.peso_estimado_kg}
                    onChange={(event) => update('peso_estimado_kg', event.target.value)}
                    placeholder="40"
                    aria-invalid={Boolean(fieldErrors.peso_estimado_kg) || undefined}
                    aria-describedby={
                      fieldErrors.peso_estimado_kg
                        ? 'peso_estimado_kg-error'
                        : 'peso_estimado_kg-hint'
                    }
                  />
                  <span>kg</span>
                </div>
              </FormField>

              <FormField
                label="Disponível até"
                htmlFor="disponivel_ate"
                error={fieldErrors.disponivel_ate}
                hint="Data e horário limite para a retirada."
                required
              >
                <input
                  id="disponivel_ate"
                  type="datetime-local"
                  className="input"
                  value={form.disponivel_ate}
                  min={toDateTimeLocal(new Date())}
                  onChange={(event) => update('disponivel_ate', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.disponivel_ate) || undefined}
                  aria-describedby={
                    fieldErrors.disponivel_ate ? 'disponivel_ate-error' : 'disponivel_ate-hint'
                  }
                />
              </FormField>
            </div>

            <FormField
              label="Descrição (opcional)"
              htmlFor="descricao"
              error={fieldErrors.descricao}
              hint="Conte o estado do resíduo para ajudar o receptor."
            >
              <textarea
                id="descricao"
                className="textarea"
                value={form.descricao}
                onChange={(event) => update('descricao', event.target.value)}
                placeholder="Ex.: Mamão e banana maduros, em caixas."
                rows={3}
                aria-invalid={Boolean(fieldErrors.descricao) || undefined}
                aria-describedby={fieldErrors.descricao ? 'descricao-error' : 'descricao-hint'}
              />
            </FormField>

            <div className={`declaration ${fieldErrors.declaracao_separacao ? 'has-error' : ''}`.trim()}>
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={form.declaracao_separacao}
                  onChange={(event) => update('declaracao_separacao', event.target.checked)}
                  aria-describedby={
                    fieldErrors.declaracao_separacao ? 'declaracao-error' : undefined
                  }
                />
                <span>
                  Declaro que o resíduo está separado de plástico e outros materiais não
                  orgânicos.
                </span>
              </label>
              {fieldErrors.declaracao_separacao && (
                <p className="field-error" id="declaracao-error" role="alert">
                  {fieldErrors.declaracao_separacao}
                </p>
              )}
            </div>

            <div className="form-actions">
              <Link className="btn btn-secondary" to="/ofertas">
                Cancelar
              </Link>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? editMode
                    ? 'Salvando…'
                    : 'Publicando…'
                  : editMode
                    ? 'Salvar alterações'
                    : 'Publicar oferta'}
                {!submitting && <Icon name="arrow-right" size={18} />}
              </button>
            </div>
          </div>
        </form>

        <aside className="form-aside">
          <div className="card point-aside">
            <StaticPointMap point={point} height={190} />
            <div className="point-aside-body">
              <span className="badge badge-lime">{TIPO_PONTO_LABEL[point.tipo] || point.tipo}</span>
              <h3>{point.nome}</h3>
              <p>{point.endereco}</p>
            </div>
          </div>

          <div className="card aside-card">
            <span className="aside-icon">
              <Icon name="clock" size={20} />
            </span>
            <h3>Publicação rápida</h3>
            <p>
              Tipo, peso e descrição vêm da sua última oferta. Só ajuste o que mudou e
              confirme a separação do resíduo.
            </p>
          </div>

          <div className="card aside-card">
            <span className="aside-icon">
              <Icon name="leaf" size={20} />
            </span>
            <h3>Oferta no mapa</h3>
            <p>
              Ao publicar, a oferta aparece para receptores de Teresina com status aberta
              até o prazo informado.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
