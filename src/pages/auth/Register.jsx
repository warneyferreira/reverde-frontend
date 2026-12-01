import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { normalizeApiError } from '../../api/errors'
import { useAuth } from '../../auth/context'
import Icon from '../../components/Icon'
import ResidueIcon from '../../components/ResidueIcon'
import { ErrorNote, PasswordField, Spinner, TextField } from '../../components/ui'
import { HOME_BY_PERFIL, PERFIL } from '../../utils/constants'
import { haptic } from '../../utils/haptics'
import { maskTelefone, validateRegistrationFields } from '../../utils/validation'

const PERFIS = [
  {
    value: PERFIL.GERADOR,
    title: 'Tenho sobras para doar',
    text: 'Feirante, box de mercado ou da CEASA.',
    art: 'FRUTAS',
  },
  {
    value: PERFIL.RECEPTOR,
    title: 'Quero buscar matéria orgânica',
    text: 'Produtor rural, horta comunitária ou criador.',
    art: 'OUTROS',
  },
]

const STEP_FIELDS = ['nome', 'telefone', 'email', 'password']

const slide = {
  enter: (dir) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [form, setForm] = useState({ perfil: '', nome: '', telefone: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setMessage('')
  }

  function choosePerfil(perfil) {
    haptic()
    update('perfil', perfil)
    setDir(1)
    setStep(1)
  }

  function back() {
    setDir(-1)
    setStep(0)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validateRegistrationFields(form)
    setErrors(found)
    if (found.perfil) return back()
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const user = await register({
        nome: form.nome.trim(),
        telefone: form.telefone.trim(),
        email: form.email.trim(),
        password: form.password,
        perfil: form.perfil,
      })
      navigate(HOME_BY_PERFIL[user.perfil] || '/', { replace: true })
    } catch (error) {
      const normalized = normalizeApiError(error)
      setErrors(normalized.fields)
      const fieldErrorsShown = STEP_FIELDS.some((field) => normalized.fields[field])
      setMessage(fieldErrorsShown ? '' : normalized.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="auth auth--register">
      <header className="auth-bar">
        {step === 0 ? (
          <Link to="/login" className="nav-back" aria-label="Voltar para entrar">
            <Icon name="chevron-left" size={26} strokeWidth={2.2} />
          </Link>
        ) : (
          <button type="button" className="nav-back" onClick={back} aria-label="Voltar para a escolha de perfil">
            <Icon name="chevron-left" size={26} strokeWidth={2.2} />
          </button>
        )}
        <div className="steps" aria-label={`Etapa ${step + 1} de 2`}>
          <span className="is-done" />
          <span className={step === 1 ? 'is-done' : ''} />
        </div>
        <span className="auth-bar-spacer" />
      </header>

      <AnimatePresence mode="wait" custom={dir} initial={false}>
        {step === 0 ? (
          <motion.section
            key="perfil"
            className="auth-step"
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
          >
            <h1 className="step-title">Como você vai usar o ReVerde?</h1>
            <div className="choice-list">
              {PERFIS.map((perfil) => (
                <button
                  key={perfil.value}
                  type="button"
                  className={form.perfil === perfil.value ? 'choice is-selected' : 'choice'}
                  onClick={() => choosePerfil(perfil.value)}
                >
                  <span className="choice-art">
                    <ResidueIcon tipo={perfil.art} size={40} />
                  </span>
                  <span className="choice-copy">
                    <strong>{perfil.title}</strong>
                    <span>{perfil.text}</span>
                  </span>
                  <Icon name="chevron-right" size={20} />
                </button>
              ))}
            </div>
            <p className="auth-switch">
              Já tem conta? <Link to="/login">Entrar</Link>
            </p>
          </motion.section>
        ) : (
          <motion.form
            key="dados"
            className="auth-step"
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
            onSubmit={handleSubmit}
            noValidate
          >
            <h1 className="step-title">Seus dados</h1>
            <p className="step-text">
              {form.perfil === PERFIL.GERADOR
                ? 'Seu telefone só aparece para quem tiver a coleta aceita por você.'
                : 'O telefone ajuda o feirante a combinar a retirada com você.'}
            </p>
            <ErrorNote message={message} />
            <TextField
              label="Nome completo"
              autoComplete="name"
              enterKeyHint="next"
              value={form.nome}
              onChange={(event) => update('nome', event.target.value)}
              error={errors.nome}
            />
            <TextField
              label="Telefone com DDD"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="next"
              value={form.telefone}
              onChange={(event) => update('telefone', maskTelefone(event.target.value))}
              error={errors.telefone}
              placeholder="(86) 99999-0000"
            />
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
            />
            <PasswordField
              label="Senha"
              autoComplete="new-password"
              enterKeyHint="done"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              error={errors.password}
              hint="Pelo menos 8 caracteres, com letras."
            />
            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={submitting}>
              {submitting ? <Spinner /> : 'Criar conta'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
