export function normalizeApiError(error) {
  if (!error?.response) {
    const timedOut = error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT'
    return {
      message: timedOut
        ? 'A API demorou demais para responder. Tente novamente.'
        : 'Não foi possível conectar à API. Verifique se o servidor está no ar.',
      fields: {},
      status: null,
    }
  }

  const { data, status } = error.response

  if (typeof data === 'string') {
    return { message: data, fields: {}, status }
  }

  if (!data || typeof data !== 'object') {
    return {
      message:
        status === 401
          ? 'E-mail ou senha incorretos.'
          : status === 403
            ? 'Você não tem permissão para esta ação.'
            : 'Não foi possível concluir a ação. Tente novamente.',
      fields: {},
      status,
    }
  }

  const fields = {}
  const general = []

  Object.entries(data).forEach(([key, value]) => {
    const text = Array.isArray(value)
      ? value.filter(Boolean).join(' ')
      : typeof value === 'string'
        ? value
        : value == null
          ? ''
          : JSON.stringify(value)

    if (key === 'detail' || key === 'non_field_errors') {
      if (text) general.push(text)
    } else if (text) {
      fields[key] = text
    }
  })

  return {
    message:
      general.join(' ') ||
      (status === 403
        ? 'Você não tem permissão para esta ação.'
        : 'Confira os campos destacados abaixo.'),
    fields,
    status,
  }
}
