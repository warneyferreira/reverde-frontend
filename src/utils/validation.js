export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLoginFields({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Informe um e-mail válido.'
  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

export function validateRegistrationFields(data) {
  const errors = {}

  if (!data.nome.trim()) errors.nome = 'Informe seu nome.'
  else if (data.nome.trim().length < 3) errors.nome = 'Informe nome e sobrenome.'

  if (!data.email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(data.email.trim())) errors.email = 'Informe um e-mail válido.'

  if (!data.telefone.trim()) errors.telefone = 'Informe seu telefone.'
  else if (data.telefone.replace(/\D/g, '').length < 10) {
    errors.telefone = 'Informe um telefone com DDD.'
  }

  if (!data.password) errors.password = 'Crie uma senha.'
  else if (data.password.length < 8) errors.password = 'A senha deve ter pelo menos 8 caracteres.'
  else if (/^\d+$/.test(data.password)) errors.password = 'A senha não pode ser só números.'

  if (!data.confirmPassword) errors.confirmPassword = 'Repita a senha.'
  else if (data.confirmPassword !== data.password) errors.confirmPassword = 'As senhas não coincidem.'

  if (!data.perfil) errors.perfil = 'Escolha como você vai usar o ReVerde.'

  return errors
}
