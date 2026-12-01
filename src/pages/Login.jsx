import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { normalizeApiError } from '../api/errors'
import { useAuth } from '../auth/context'
import AuthLayout from '../components/AuthLayout'
import { ErrorBanner } from '../components/Feedback'
import FormField from '../components/FormField'
import Icon from '../components/Icon'
import PasswordInput from '../components/PasswordInput'
import { HOME_BY_PERFIL } from '../utils/constants'
import { validateLoginFields } from '../utils/validation'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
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
    const errors = validateLoginFields(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setGeneralError('')
    try {
      const user = await login(form.email.trim(), form.password)
      const from = location.state?.from
      const target = from && !['/login', '/cadastro'].includes(from) ? from : HOME_BY_PERFIL[user.perfil]
      navigate(target || '/perfil', { replace: true })
    } catch (error) {
      const normalized = normalizeApiError(error)
      if (normalized.status === 401) {
        setGeneralError('E-mail ou senha incorretos. Confira os dados e tente novamente.')
      } else {
        setGeneralError(normalized.message)
      }
      setFieldErrors(normalized.fields)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout mobileLink={{ to: '/cadastro', label: 'Criar conta' }}>
      <div className="auth-heading">
        <p className="eyebrow">Bem-vindo de volta</p>
        <h1>Entre no ReVerde</h1>
        <p>Acesse suas ofertas, coletas e o impacto do seu resíduo.</p>
      </div>

      <div className="auth-card">
        <form className="form-grid auth-form" onSubmit={handleSubmit} noValidate>
          <ErrorBanner message={generalError} />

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

          <FormField label="Senha" htmlFor="password" error={fieldErrors.password} required>
            <PasswordInput
              id="password"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              invalid={Boolean(fieldErrors.password)}
              describedBy={fieldErrors.password ? 'password-error' : undefined}
            />
          </FormField>

          <div className="auth-options">
            <a
              href="#"
              className="link-button"
              title="Recuperação de senha em breve"
              onClick={(event) => event.preventDefault()}
            >
              Esqueci minha senha
            </a>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Entrando…' : 'Entrar'}
            {!submitting && <Icon name="arrow-right" size={18} />}
          </button>
        </form>
      </div>

      <p className="auth-switch">
        Ainda não tem conta?
        <Link to="/cadastro">Criar conta</Link>
      </p>
      <p className="auth-footnote">
        Ao continuar, você concorda em usar seus dados apenas para a intermediação de resíduos
        orgânicos.
      </p>
    </AuthLayout>
  )
}
