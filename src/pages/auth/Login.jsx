import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { normalizeApiError } from '../../api/errors'
import { useAuth } from '../../auth/context'
import { LogoMark } from '../../components/Logo'
import Sheet from '../../components/Sheet'
import { ErrorNote, PasswordField, Spinner, TextField } from '../../components/ui'
import { HOME_BY_PERFIL } from '../../utils/constants'
import { validateLoginFields } from '../../utils/validation'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validateLoginFields(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const user = await login(form.email.trim(), form.password)
      const from = location.state?.from
      navigate(from && from !== '/' ? from : HOME_BY_PERFIL[user.perfil] || '/', { replace: true })
    } catch (error) {
      const normalized = normalizeApiError(error)
      setMessage(normalized.status === 401 ? 'E-mail ou senha não conferem.' : normalized.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth-hero">
        <LogoMark size={64} animated />
        <h1 className="auth-title">ReVerde</h1>
        <p className="auth-tagline">A sobra da feira vira adubo na horta.</p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h2>Entrar</h2>
        <ErrorNote message={message} />
        <TextField
          label="E-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          enterKeyHint="next"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
          placeholder="voce@email.com"
        />
        <PasswordField
          label="Senha"
          autoComplete="current-password"
          enterKeyHint="go"
          value={form.password}
          onChange={(event) => update('password', event.target.value)}
          error={errors.password}
        />
        <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={submitting}>
          {submitting ? <Spinner /> : 'Entrar'}
        </button>
        <button type="button" className="btn btn--plain btn--block" onClick={() => setHelpOpen(true)}>
          Esqueci minha senha
        </button>
        <p className="auth-switch">
          Primeira vez aqui? <Link to="/cadastro">Criar conta</Link>
        </p>
      </form>

      <Sheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Recuperar senha"
        footer={
          <button type="button" className="btn btn--primary btn--block btn--lg" onClick={() => setHelpOpen(false)}>
            Entendi
          </button>
        }
      >
        <p className="sheet-text">
          Por enquanto a senha é redefinida pela equipe do ReVerde. Fale com a associação da sua feira ou com o
          administrador da plataforma informando o e-mail da sua conta.
        </p>
      </Sheet>
    </div>
  )
}
