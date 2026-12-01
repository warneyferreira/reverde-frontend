import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { pontosApi } from '../../api/services'
import Icon from '../../components/Icon'
import MiniMap from '../../components/maps/MiniMap'
import PinPicker from '../../components/maps/PinPicker'
import Screen from '../../components/Screen'
import { useToast } from '../../components/toast/context'
import { ErrorNote, LoadingList, Spinner, TextField } from '../../components/ui'
import { TERESINA_CENTER, TIPO_PONTO, TIPO_PONTO_LABEL } from '../../utils/constants'
import { haptic } from '../../utils/haptics'
import { goBackOr } from '../../utils/navigation'

const TERESINA = { latitude: TERESINA_CENTER[0], longitude: TERESINA_CENTER[1], zoom: 14 }

// Endereço aproximado a partir do pino (Nominatim/OSM). Falha em silêncio.
async function reverseGeocode({ latitude, longitude }, signal) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=pt-BR&lat=${latitude}&lon=${longitude}`
  const response = await fetch(url, { signal })
  if (!response.ok) return ''
  const data = await response.json()
  const a = data.address || {}
  return [[a.road, a.house_number].filter(Boolean).join(', '), a.suburb || a.neighbourhood].filter(Boolean).join(' – ')
}

function PontoExistente({ ponto }) {
  return (
    <>
      <MiniMap latitude={ponto.latitude} longitude={ponto.longitude} className="mini-map--hero" />
      <div className="card ponto-card">
        <span className="pill pill--green">{TIPO_PONTO_LABEL[ponto.tipo] || ponto.tipo}</span>
        <h2>{ponto.nome}</h2>
        <p>{ponto.endereco}</p>
      </div>
      <p className="footnote">Precisa mudar o local? Fale com o administrador do ReVerde.</p>
    </>
  )
}

export default function Ponto() {
  const navigate = useNavigate()
  const toast = useToast()
  const [ponto, setPonto] = useState(undefined)
  const [loadError, setLoadError] = useState('')
  const [coords, setCoords] = useState(TERESINA)
  const [flyTo, setFlyTo] = useState(null)
  const [locating, setLocating] = useState(false)
  const [form, setForm] = useState({ nome: '', tipo: 'FEIRA', endereco: '' })
  const enderecoEditado = useRef(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    pontosApi
      .list()
      .then(({ data }) => setPonto(data[0] || null))
      .catch((error) => setLoadError(normalizeApiError(error).message))
  }, [])

  useEffect(() => {
    if (ponto !== null || enderecoEditado.current || coords === TERESINA) return undefined
    const controller = new AbortController()
    const timer = setTimeout(() => {
      reverseGeocode(coords, controller.signal)
        .then((endereco) => {
          if (endereco && !enderecoEditado.current) setForm((current) => ({ ...current, endereco }))
        })
        .catch(() => {})
    }, 900)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [coords, ponto])

  function update(field, value) {
    if (field === 'endereco') enderecoEditado.current = true
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setMessage('')
  }

  function locate() {
    if (!navigator.geolocation) {
      toast('Seu navegador não informa a localização.', { tone: 'error' })
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setFlyTo({ latitude: c.latitude, longitude: c.longitude })
        setLocating(false)
      },
      () => {
        setLocating(false)
        toast('Sem acesso à localização. Arraste o mapa até sua banca.', { tone: 'error' })
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function save(event) {
    event.preventDefault()
    const found = {}
    if (!form.nome.trim()) found.nome = 'Dê um nome que o receptor reconheça.'
    if (!form.endereco.trim()) found.endereco = 'Informe o endereço ou uma referência.'
    setErrors(found)
    if (Object.keys(found).length) return haptic('warning')

    setSaving(true)
    try {
      await pontosApi.create({
        nome: form.nome.trim(),
        tipo: form.tipo,
        endereco: form.endereco.trim(),
        latitude: Number(coords.latitude.toFixed(6)),
        longitude: Number(coords.longitude.toFixed(6)),
      })
      toast('Ponto salvo')
      goBackOr(navigate, '/ofertas')
    } catch (error) {
      const normalized = normalizeApiError(error)
      setErrors(normalized.fields)
      setMessage(normalized.message)
      setSaving(false)
    }
  }

  if (ponto === undefined || ponto) {
    return (
      <Screen title="Seu ponto" back="/ofertas">
        {ponto ? <PontoExistente ponto={ponto} /> : loadError ? <ErrorNote message={loadError} /> : <LoadingList count={2} height={160} />}
      </Screen>
    )
  }

  return (
    <Screen
      title="Onde fica sua banca?"
      back="/ofertas"
      large={false}
      className="screen--map-form"
      footer={
        <button type="submit" form="ponto-form" className="btn btn--primary btn--block btn--lg" disabled={saving}>
          {saving ? <Spinner /> : 'Salvar ponto'}
        </button>
      }
    >
      <div className="picker-area">
        <PinPicker initial={TERESINA} onChange={setCoords} flyTo={flyTo} />
        <p className="picker-hint">Arraste o mapa até o pino ficar sobre a banca</p>
        <button type="button" className="fab-locate" onClick={locate} disabled={locating} aria-label="Usar minha localização">
          {locating ? <Spinner size={20} /> : <Icon name="locate" size={22} />}
        </button>
      </div>

      <form id="ponto-form" className="stack sheet-like" onSubmit={save} noValidate>
        <ErrorNote message={message} />
        <TextField
          label="Nome do ponto"
          value={form.nome}
          onChange={(event) => update('nome', event.target.value)}
          placeholder="Ex.: Feira do Dirceu, box 12"
          error={errors.nome}
        />
        <div className="field">
          <span className="field-label" id="tipo-ponto">
            Tipo
          </span>
          <div className="chips" role="radiogroup" aria-labelledby="tipo-ponto">
            {TIPO_PONTO.map((tipo) => (
              <button
                key={tipo.value}
                type="button"
                role="radio"
                aria-checked={form.tipo === tipo.value}
                className={form.tipo === tipo.value ? 'chip is-active' : 'chip'}
                onClick={() => update('tipo', tipo.value)}
              >
                {tipo.label}
              </button>
            ))}
          </div>
        </div>
        <TextField
          label="Endereço ou referência"
          value={form.endereco}
          onChange={(event) => update('endereco', event.target.value)}
          placeholder="Rua, número e bairro"
          error={errors.endereco}
        />
      </form>
    </Screen>
  )
}
