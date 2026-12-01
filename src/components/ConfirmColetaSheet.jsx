import { useEffect, useState } from 'react'
import { normalizeApiError } from '../api/errors'
import { solicitacoesApi } from '../api/services'
import Sheet from './Sheet'
import { useToast } from './toast/context'
import { Spinner, TextField } from './ui'
import { PESO_MAX_KG, parsePeso } from '../utils/oferta'
import { formatNumber } from '../utils/format'

// RF11: quem estiver com a balança registra o peso real retirado.
export default function ConfirmColetaSheet({ solicitacao, onClose, onDone }) {
  const toast = useToast()
  const [peso, setPeso] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (solicitacao) {
      setPeso(String(solicitacao.oferta.peso_estimado_kg))
      setError('')
    }
  }, [solicitacao])

  async function confirm(event) {
    event.preventDefault()
    const value = parsePeso(peso)
    if (!Number.isFinite(value) || value <= 0) return setError('Informe o peso retirado.')
    if (value > PESO_MAX_KG) return setError('O limite por coleta é 2.000 kg.')
    setSaving(true)
    try {
      await solicitacoesApi.confirmar(solicitacao.id, { peso_real_kg: value })
      toast(`Coleta de ${formatNumber(value)} kg registrada`)
      onDone()
    } catch (requestError) {
      const normalized = normalizeApiError(requestError)
      setError(normalized.fields.peso_real_kg || normalized.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={Boolean(solicitacao)}
      onClose={onClose}
      title="Confirmar retirada"
      description={
        solicitacao ? `Estimativa da oferta: ${formatNumber(solicitacao.oferta.peso_estimado_kg)} kg.` : undefined
      }
      footer={
        <button type="submit" form="confirmar-form" className="btn btn--primary btn--block btn--lg" disabled={saving}>
          {saving ? <Spinner /> : 'Confirmar coleta'}
        </button>
      }
    >
      <form id="confirmar-form" onSubmit={confirm} noValidate>
        <TextField
          label="Peso real retirado"
          inputMode="decimal"
          value={peso}
          onChange={(event) => {
            setPeso(event.target.value.replace(/[^\d.,]/g, ''))
            setError('')
          }}
          suffix="kg"
          error={error}
          hint="Esse número entra no total desviado do aterro."
          className="field--big"
        />
      </form>
    </Sheet>
  )
}
