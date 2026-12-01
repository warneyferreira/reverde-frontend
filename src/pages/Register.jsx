import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { normalizeApiError } from '../api/errors'
import { useAuth } from '../auth/context'
import AuthLayout from '../components/AuthLayout'
import { ErrorBanner } from '../components/Feedback'
import FormField from '../components/FormField'
import Icon from '../components/Icon'
import PasswordInput from '../components/PasswordInput'
import { PERFIL } from '../utils/constants'
import { validateRegistrationFields } from '../utils/validation'

const initialForm = {
  nome: '',
  email: '',
  telefone: '',
  password: '',
  confirmPassword: '',
  perfil: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setGeneralError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validateRegistrationFields(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setGeneralError('')
    try {
      const user = await register({
        nome: form.nome.trim(),
        email: form.email.trim(),
        telefone: form.telefone.trim(),
        password: form.password,
        perfil: form.perfil,
      })
      navigate(user.perfil === PERFIL.GERADOR ? '/ponto' : '/mapa', { replace: true })
    } catch (error) {
      const normalized = normalizeApiError(error)
      setGeneralError(normalized.message)
      setFieldErrors(normalized.fields)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout mobileLink={{ to: '/login', label: 'Entrar' }}>
      <div className="auth-heading">
        <p className="eyebrow">Cadastro gratuito</p>
        <h1>Crie sua conta</h1>
        <p>Leve suas sobras para quem transforma resíduo em produção.</p>
      </div>

      <div className="auth-card">
        <form className="form-grid auth-form" onSubmit={handleSubmit} noValidate>
          <ErrorBanner message={generalError} />

          <FormField label="Nome completo" htmlFor="nome" error={fieldErrors.nome} required>
            <input
              id="nome"
              name="nome"
              type="text"
              className="input"
              value={form.nome}
              onChange={(event) => update('nome', event.target.value)}
              autoComplete="name"
              placeholder="Como devemos chamar você?"
              aria-invalid={Boolean(fieldErrors.nome) || undefined}
              aria-describedby={fieldErrors.nome ? 'nome-error' : undefined}
            />
          </FormField>

          <div className="form-row cols-2">
            <FormField label="E-mail" htmlFor="email" error={fieldErrors.email} required>
              <div className="input-group">
                <Icon name="mail" size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="seu@email.com"
                  aria-invalid={Boolean(fieldErrors.email) || undefined}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                />
              </div>
            </FormField>

            <FormField
              label="Telefone"
              htmlFor="telefone"
              error={fieldErrors.telefone}
              hint="Com DDD. Só é compartilhado após o aceite de uma coleta."
              required
            >
              <input
                id="telefone"
                name="telefone"
                type="tel"
                className="input"
                value={form.telefone}
                onChange={(event) => update('telefone', event.target.value)}
                autoComplete="tel"
                inputMode="tel"
                placeholder="(86) 99999-9999"
                aria-invalid={Boolean(fieldErrors.telefone) || undefined}
                aria-describedby={fieldErrors.telefone ? 'telefone-error' : 'telefone-hint'}
              />
            </FormField>
          </div>

          <div className="form-row cols-2">
            <FormField label="Senha" htmlFor="password" error={fieldErrors.password} hint="Mínimo de 8 caracteres." required>
              <PasswordInput
                id="password"
                value={form.password}
                onChange={(event) => update('password', event.target.value)}
                autoComplete="new-password"
                placeholder="Crie uma senha"
                invalid={Boolean(fieldErrors.password)}
                describedBy={fieldErrors.password ? 'password-error' : 'password-hint'}
              />
            </FormField>

            <FormField
              label="Repetir senha"
              htmlFor="confirmPassword"
              error={fieldErrors.confirmPassword}
              required
            >
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={(event) => update('confirmPassword', event.target.value)}
                autoComplete="new-password"
                placeholder="Repita a senha"
                invalid={Boolean(fieldErrors.confirmPassword)}
                describedBy={fieldErrors.confirmPassword ? 'confirmPassword-error' : undefined}
              />
            </FormField>
          </div>

          <fieldset className="profile-choice">
            <legend>
              Sou <span className="required-mark">*</span>
            </legend>
            <div className="radio-cards">
              <label className="radio-card">
                <input
                  type="radio"
                  name="perfil"
                  value={PERFIL.GERADOR}
                  checked={form.perfil === PERFIL.GERADOR}
                  onChange={() => update('perfil', PERFIL.GERADOR)}
                />
                <span className="radio-card-icon">
                  <Icon name="package" size={18} />
                </span>
                <strong>Gerador</strong>
                <small>Tenho sobras na feira, mercado ou CEASA.</small>
              </label>
              <label className="radio-card">
                <input
                  type="radio"
                  name="perfil"
                  value={PERFIL.RECEPTOR}
                  checked={form.perfil === PERFIL.RECEPTOR}
                  onChange={() => update('perfil', PERFIL.RECEPTOR)}
                />
                <span className="radio-card-icon">
                  <Icon name="leaf" size={18} />
                </span>
                <strong>Receptor</strong>
                <small>Produzo, componho ou coordeno uma horta.</small>
              </label>
            </div>
            {fieldErrors.perfil && (
              <p className="field-error" role="alert">
                {fieldErrors.perfil}
              </p>
            )}
          </fieldset>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Criando conta…' : 'Criar conta'}
            {!submitting && <Icon name="arrow-right" size={18} />}
          </button>
        </form>
      </div>

      <p className="auth-switch">
        Já tem uma conta?
        <Link to="/login">Entrar</Link>
      </p>
      <p className="auth-footnote">
        Seus dados de contato ficam protegidos e só são revelados quando uma coleta é aceita.
      </p>
    </AuthLayout>
  )
}
