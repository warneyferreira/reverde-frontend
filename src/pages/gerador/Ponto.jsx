import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { pontosApi } from '../../api/services'
import { ErrorBanner, LoadingBlock, SuccessBanner } from '../../components/Feedback'
import FormField from '../../components/FormField'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import { LocationPickerMap, StaticPointMap } from '../../components/maps/PointMaps'
import { TIPO_PONTO, TIPO_PONTO_LABEL } from '../../utils/constants'

const initialForm = { nome: '', tipo: '', endereco: '' }

export default function Ponto() {
  const [point, setPoint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(initialForm)
  const [coords, setCoords] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [geoError, setGeoError] = useState('')
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')

  function loadPoint() {
    setLoading(true)
    setLoadError('')
    pontosApi
      .list()
      .then(({ data }) => setPoint(Array.isArray(data) ? data[0] || null : null))
      .catch((error) => setLoadError(normalizeApiError(error).message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadPoint()
  }, [])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setGeneralError('')
  }

  function updateCoords(value) {
    setCoords(value)
    setFieldErrors((current) => ({ ...current, localizacao: undefined }))
    setGeoError('')
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setGeoError('Seu navegador não oferece localização. Marque o ponto no mapa.')
      return
    }
    setLocating(true)
    setGeoError('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocating(false)
      },
      () => {
        setGeoError('Não foi possível obter sua localização. Marque o ponto no mapa.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = {}

    if (!form.nome.trim()) errors.nome = 'Informe um nome para o ponto.'
    if (!form.tipo) errors.tipo = 'Escolha o tipo de ponto.'
    if (!form.endereco.trim()) errors.endereco = 'Informe o endereço.'
    if (!coords) errors.localizacao = 'Marque a localização no mapa.'

    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setGeneralError('')
    try {
      const { data } = await pontosApi.create({
        nome: form.nome.trim(),
        tipo: form.tipo,
        endereco: form.endereco.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
      })
      setPoint(data)
      setSuccess('Ponto de geração cadastrado. Agora você já pode publicar ofertas.')
      setForm(initialForm)
      setCoords(null)
    } catch (error) {
      const normalized = normalizeApiError(error)
      setGeneralError(normalized.message)
      const { latitude, longitude, ...rest } = normalized.fields
      setFieldErrors({
        ...rest,
        localizacao: [latitude, longitude].filter(Boolean).join(' ') || undefined,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Gerador"
        title={point ? 'Seu ponto de geração' : 'Cadastre seu ponto'}
        description={
          point
            ? 'É deste endereço que os receptores vão retirar o resíduo.'
            : 'Marque no mapa o local onde as sobras ficam disponíveis para retirada.'
        }
        actions={
          point && (
            <Link className="btn btn-primary" to="/ofertas/nova">
              <Icon name="plus" size={18} />
              Nova oferta
            </Link>
          )
        }
      />

      {success && <SuccessBanner message={success} />}
      {loadError && (
        <ErrorBanner message={loadError}>
          <button type="button" className="link-button" onClick={loadPoint}>
            Tentar novamente
          </button>
        </ErrorBanner>
      )}

      {loading && <LoadingBlock label="Carregando seu ponto" />}

      {!loading && point && (
        <div className="point-view-grid">
          <section className="card point-details">
            <div className="card-head">
              <div>
                <span className="badge badge-lime">{TIPO_PONTO_LABEL[point.tipo] || point.tipo}</span>
                <h2>{point.nome}</h2>
              </div>
              <span className="point-pin">
                <Icon name="pin" size={20} />
              </span>
            </div>
            <p className="point-address">{point.endereco}</p>
            <div className="coord-line">
              <Icon name="target" size={16} />
              {Number(point.latitude).toFixed(5)}, {Number(point.longitude).toFixed(5)}
            </div>
            <div className="divider" />
            <p className="muted-copy">
              No MVP cada gerador tem um ponto. Para alterar a localização, fale com o
              administrador da plataforma.
            </p>
            <Link className="btn btn-secondary" to="/ofertas/nova">
              Publicar oferta deste ponto
              <Icon name="arrow-right" size={17} />
            </Link>
          </section>
          <section className="card point-map-card">
            <StaticPointMap point={point} height={300} />
          </section>
        </div>
      )}

      {!loading && !point && (
        <div className="form-layout">
          <form className="card form-card" onSubmit={handleSubmit} noValidate>
            <div className="card-head">
              <div>
                <h2>Onde o resíduo é gerado?</h2>
                <p>Esses dados aparecem para o receptor na oferta.</p>
              </div>
            </div>

            <ErrorBanner message={generalError} />

            <div className="form-grid">
              <FormField
                label="Nome do ponto"
                htmlFor="ponto-nome"
                error={fieldErrors.nome}
                hint="Ex.: Feira do bairro – Box 12"
                required
              >
                <input
                  id="ponto-nome"
                  className="input"
                  value={form.nome}
                  onChange={(event) => update('nome', event.target.value)}
                  placeholder="Feira, mercado ou box"
                  autoComplete="organization"
                  aria-invalid={Boolean(fieldErrors.nome) || undefined}
                  aria-describedby={fieldErrors.nome ? 'ponto-nome-error' : 'ponto-nome-hint'}
                />
              </FormField>

              <div className="form-row cols-2">
                <FormField label="Tipo de ponto" htmlFor="ponto-tipo" error={fieldErrors.tipo} required>
                  <select
                    id="ponto-tipo"
                    className="select"
                    value={form.tipo}
                    onChange={(event) => update('tipo', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.tipo) || undefined}
                    aria-describedby={fieldErrors.tipo ? 'ponto-tipo-error' : undefined}
                  >
                    <option value="">Selecione</option>
                    {TIPO_PONTO.map((tipo) => (
                      <option key={tipo.value} value={tipo.value}>
                        {tipo.label}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Endereço" htmlFor="ponto-endereco" error={fieldErrors.endereco} required>
                  <input
                    id="ponto-endereco"
                    className="input"
                    value={form.endereco}
                    onChange={(event) => update('endereco', event.target.value)}
                    placeholder="Rua, número e bairro"
                    autoComplete="street-address"
                    aria-invalid={Boolean(fieldErrors.endereco) || undefined}
                    aria-describedby={fieldErrors.endereco ? 'ponto-endereco-error' : undefined}
                  />
                </FormField>
              </div>

              <div className="map-field">
                <div className="map-field-head">
                  <div className="field-label">
                    Localização no mapa <span className="required-mark">*</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={locateMe}
                    disabled={locating}
                  >
                    <Icon name="compass" size={16} />
                    {locating ? 'Localizando…' : 'Usar minha localização'}
                  </button>
                </div>
                <LocationPickerMap value={coords} onChange={updateCoords} />
                {fieldErrors.localizacao && (
                  <p className="field-error" role="alert">
                    {fieldErrors.localizacao}
                  </p>
                )}
                {geoError && <p className="field-hint">{geoError}</p>}
                {coords && (
                  <p className="field-hint">
                    Coordenadas: {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
                  </p>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Salvando…' : 'Salvar ponto de geração'}
                  {!submitting && <Icon name="check" size={18} />}
                </button>
              </div>
            </div>
          </form>

          <aside className="form-aside">
            <div className="card aside-card">
              <span className="aside-icon">
                <Icon name="map" size={20} />
              </span>
              <h3>Por que marcar no mapa?</h3>
              <p>
                Receptores veem a distância até o ponto e usam a localização para filtrar as
                ofertas mais próximas.
              </p>
            </div>
            <div className="card aside-card">
              <span className="aside-icon">
                <Icon name="shield" size={20} />
              </span>
              <h3>Um ponto por gerador</h3>
              <p>
                O MVP trabalha com um local fixo de retirada. Seu telefone só é revelado ao
                receptor quando uma coleta é aceita.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
