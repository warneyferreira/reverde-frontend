export const PESO_MAX_KG = 2000

export function parsePeso(value) {
  if (value === '' || value == null) return NaN
  return Number(String(value).replace(',', '.'))
}

// Regras da US04 e RN04, as mesmas aplicadas pela API.
export function validateOferta(form, now = Date.now()) {
  const errors = {}
  const peso = parsePeso(form.peso_estimado_kg)
  const prazo = form.disponivel_ate ? new Date(form.disponivel_ate) : null

  if (!form.tipo_residuo) errors.tipo_residuo = 'Escolha o tipo de resíduo.'
  if (!Number.isFinite(peso) || peso <= 0) errors.peso_estimado_kg = 'Informe um peso maior que zero.'
  else if (peso > PESO_MAX_KG) errors.peso_estimado_kg = 'O limite por oferta é 2.000 kg.'
  if (!prazo || Number.isNaN(prazo.getTime())) errors.disponivel_ate = 'Escolha até quando a retirada pode ser feita.'
  else if (prazo.getTime() <= now) errors.disponivel_ate = 'Escolha um horário que ainda não passou.'
  if (!form.declaracao_separacao) {
    errors.declaracao_separacao = 'Confirme que o resíduo está separado de plástico e outros materiais.'
  }
  return errors
}

function at(base, dayOffset, hours) {
  const date = new Date(base)
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hours, 0, 0, 0)
  return date
}

// Prazos sugeridos para publicar em um toque. "Hoje, 18h" só aparece com folga de 1h.
export function deadlinePresets(now = new Date()) {
  const presets = []
  const hoje18 = at(now, 0, 18)
  if (hoje18.getTime() - now.getTime() >= 60 * 60 * 1000) {
    presets.push({ key: 'hoje-18', label: 'Hoje, 18h', date: hoje18 })
  }
  presets.push({ key: 'amanha-10', label: 'Amanhã, 10h', date: at(now, 1, 10) })
  presets.push({ key: 'amanha-18', label: 'Amanhã, 18h', date: at(now, 1, 18) })
  return presets
}

const MIN_ANTECEDENCIA_MS = 30 * 60 * 1000

// Dias e horários de retirada possíveis entre agora e o prazo da oferta (RF09).
export function retiradaSlots(deadline, now = new Date(), { firstHour = 7, lastHour = 20 } = {}) {
  const limit = new Date(deadline)
  if (Number.isNaN(limit.getTime())) return []
  const earliest = now.getTime() + MIN_ANTECEDENCIA_MS
  const days = []

  for (let offset = 0; offset < 7; offset += 1) {
    const dayStart = at(now, offset, 0)
    if (dayStart.getTime() > limit.getTime()) break
    const times = []
    for (let hour = firstHour; hour <= lastHour; hour += 1) {
      for (const minute of [0, 30]) {
        const slot = new Date(dayStart)
        slot.setHours(hour, minute, 0, 0)
        if (slot.getTime() >= earliest && slot.getTime() <= limit.getTime()) times.push(slot)
      }
    }
    if (times.length) days.push({ date: dayStart, times })
  }
  return days
}

// Abas da Tela 5: "concluída" é ACEITA com coleta registrada (STACK.md, 6.4).
export function splitSolicitacoes(list = []) {
  const groups = { pendentes: [], aceitas: [], concluidas: [], encerradas: [] }
  for (const item of list) {
    if (item.status === 'PENDENTE') groups.pendentes.push(item)
    else if (item.status === 'ACEITA' && item.coleta) groups.concluidas.push(item)
    else if (item.status === 'ACEITA') groups.aceitas.push(item)
    else groups.encerradas.push(item)
  }
  return groups
}

const ATIVAS = new Set(['ABERTA', 'RESERVADA'])

export function splitOfertas(list = []) {
  const ativas = []
  const encerradas = []
  for (const oferta of list) (ATIVAS.has(oferta.status) ? ativas : encerradas).push(oferta)
  const byDeadline = (a, b) => new Date(a.disponivel_ate) - new Date(b.disponivel_ate)
  return { ativas: ativas.sort(byDeadline), encerradas: encerradas.sort((a, b) => b.id - a.id) }
}

export function whatsappLink(telefone) {
  const digits = String(telefone || '').replace(/\D/g, '')
  if (!digits) return null
  return `https://wa.me/${digits.startsWith('55') ? digits : `55${digits}`}`
}
