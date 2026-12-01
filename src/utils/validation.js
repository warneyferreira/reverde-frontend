export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLoginFields({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Esse e-mail parece incompleto.'
  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

export function validateRegistrationFields(data) {
  const errors = {}

  if (!data.nome.trim()) errors.nome = 'Informe seu nome.'
  else if (data.nome.trim().length < 3) errors.nome = 'Informe nome e sobrenome.'

  if (!data.telefone.trim()) errors.telefone = 'Informe seu telefone.'
  else if (data.telefone.replace(/\D/g, '').length < 10) errors.telefone = 'Inclua o DDD, ex.: (86) 99999-0000.'

  if (!data.email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(data.email.trim())) errors.email = 'Esse e-mail parece incompleto.'

  if (!data.password) errors.password = 'Crie uma senha.'
  else if (data.password.length < 8) errors.password = 'Use pelo menos 8 caracteres.'
  else if (/^\d+$/.test(data.password)) errors.password = 'Misture letras e números.'

  if (!data.perfil) errors.perfil = 'Escolha como você vai usar o ReVerde.'

  return errors
}

// (86) 99999-0000 enquanto digita.
export function maskTelefone(value) {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
