import { useState } from 'react'
import { normalizeApiError } from '../api/errors'
import { solicitacoesApi } from '../api/services'
import { ErrorBanner } from './Feedback'
import FormField from './FormField'
import Icon from './Icon'
import { formatNumber } from '../utils/format'

export default function ConfirmarColetaForm({ solicitacao, onConfirmed }) {
  const [weight, setWeight] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const value = Number(String(weight).replace(',', '.'))

    if (!weight || !Number.isFinite(value) || value <= 0) {
      setFieldError('Informe o peso real retirado.')
      return
    }
    if (value >= 1000000) {
      setFieldError('O peso informado é muito alto.')
      return
    }

    setFieldError('')
    setGeneralError('')
    setSubmitting(true)
    try {
      const { data } = await solicitacoesApi.confirmar(solicitacao.id, { peso_real_kg: value })
      onConfirmed?.(data)
    } catch (error) {
      const normalized = normalizeApiError(error)
      setGeneralError(normalized.message)
      setFieldError(normalized.fields.peso_real_kg || '')
    } finally {
      setSubmitting(false)
    }
  }

  const inputId = `peso-real-${solicitacao.id}`

  return (
    <form className="confirm-form" onSubmit={handleSubmit} noValidate>
      <div className="confirm-form-head">
        <span className="confirm-icon">
          <Icon name="scale" size={19} />
        </span>
        <div>
          <strong>Confirmar coleta</strong>
          <p>Informe o peso real retirado para atualizar os indicadores.</p>
        </div>
      </div>

      <ErrorBanner message={generalError} />

      <div className="confirm-form-row">
        <FormField label="Peso real (kg)" htmlFor={inputId} error={fieldError} required>
          <input
            id={inputId}
            type="number"
            inputMode="decimal"
            min="0.1"
            step="0.1"
            className="input"
            value={weight}
            onChange={(event) => {
              setWeight(event.target.value)
              setFieldError('')
              setGeneralError('')
            }}
            placeholder={formatNumber(solicitacao.oferta?.peso_estimado_kg)}
            aria-invalid={Boolean(fieldError) || undefined}
            aria-describedby={fieldError ? `${inputId}-error` : undefined}
          />
        </FormField>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Confirmando…' : 'Confirmar coleta'}
          {!submitting && <Icon name="check" size={17} />}
        </button>
      </div>
    </form>
  )
}
