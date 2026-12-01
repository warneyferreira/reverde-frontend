const numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function formatNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) ? numberFormat.format(number) : '0'
}

export function formatKg(value) {
  return `${formatNumber(value)} kg`
}

export function formatWeekLabel(value) {
  if (!value) return ''
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })
    .format(date)
    .replace('.', '')
}

export function toDateTimeLocal(value) {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export function toDateInput(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(value.getTime())) return ''
  const offset = value.getTimezoneOffset() * 60000
  return new Date(value.getTime() - offset).toISOString().slice(0, 10)
}

export function toApiDateTime(localValue) {
  if (!localValue) return null
  const date = new Date(localValue)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

// "Hoje", "Amanhã" ou "qua., 03/12".
export function formatDayLabel(value, now = new Date()) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (sameDay(date, now)) return 'Hoje'
  if (sameDay(date, tomorrow)) return 'Amanhã'
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).format(date)
}

export function formatTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date)
}

// "Hoje, 15:30" — usado em todo lugar que mostra um horário combinado.
export function formatWhen(value, now = new Date()) {
  const day = formatDayLabel(value, now)
  return day ? `${day}, ${formatTime(value)}` : '—'
}
