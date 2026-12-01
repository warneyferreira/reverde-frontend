import { describe, expect, it } from 'vitest'
import { deadlinePresets, retiradaSlots, splitSolicitacoes, validateOferta, whatsappLink } from './oferta'
import { maskTelefone } from './validation'

const NOW = new Date(2026, 11, 1, 9, 10).getTime()
const valid = {
  tipo_residuo: 'FRUTAS',
  peso_estimado_kg: '40',
  disponivel_ate: new Date(2026, 11, 1, 18, 0).toISOString(),
  declaracao_separacao: true,
}

describe('validateOferta (US04, RN04)', () => {
  it('aceita uma oferta completa', () => {
    expect(validateOferta(valid, NOW)).toEqual({})
  })

  it('aplica os limites de peso de 0 a 2.000 kg, aceitando vírgula', () => {
    expect(validateOferta({ ...valid, peso_estimado_kg: '0' }, NOW)).toHaveProperty('peso_estimado_kg')
    expect(validateOferta({ ...valid, peso_estimado_kg: '2000,5' }, NOW)).toHaveProperty('peso_estimado_kg')
    expect(validateOferta({ ...valid, peso_estimado_kg: '2000' }, NOW)).toEqual({})
    expect(validateOferta({ ...valid, peso_estimado_kg: '12,5' }, NOW)).toEqual({})
  })

  it('recusa prazo no passado e oferta sem declaração de separação', () => {
    const errors = validateOferta(
      { ...valid, disponivel_ate: new Date(NOW - 60000).toISOString(), declaracao_separacao: false },
      NOW,
    )
    expect(Object.keys(errors).sort()).toEqual(['declaracao_separacao', 'disponivel_ate'])
  })
})

describe('deadlinePresets', () => {
  it('oferece "Hoje, 18h" só com pelo menos 1h de folga', () => {
    expect(deadlinePresets(new Date(2026, 11, 1, 16, 59)).map((p) => p.key)).toContain('hoje-18')
    expect(deadlinePresets(new Date(2026, 11, 1, 17, 1)).map((p) => p.key)).toEqual(['amanha-10', 'amanha-18'])
  })
})

describe('retiradaSlots (RF09)', () => {
  it('só lista horários entre agora + 30 min e o prazo da oferta', () => {
    const now = new Date(2026, 11, 1, 14, 10)
    const days = retiradaSlots(new Date(2026, 11, 2, 9, 0), now)
    expect(days).toHaveLength(2)
    const first = days[0].times
    expect(first[0].getHours()).toBe(15)
    expect(first[0].getMinutes()).toBe(0)
    const last = days[1].times.at(-1)
    expect(last.getHours()).toBe(9)
    expect(last.getMinutes()).toBe(0)
  })

  it('retorna vazio quando o prazo já passou', () => {
    expect(retiradaSlots(new Date(2026, 11, 1, 8), new Date(2026, 11, 1, 9))).toEqual([])
  })
})

describe('splitSolicitacoes', () => {
  it('trata ACEITA com coleta como concluída e o resto pelo status', () => {
    const groups = splitSolicitacoes([
      { id: 1, status: 'PENDENTE', coleta: null },
      { id: 2, status: 'ACEITA', coleta: null },
      { id: 3, status: 'ACEITA', coleta: { id: 9 } },
      { id: 4, status: 'RECUSADA', coleta: null },
    ])
    expect(groups.pendentes.map((s) => s.id)).toEqual([1])
    expect(groups.aceitas.map((s) => s.id)).toEqual([2])
    expect(groups.concluidas.map((s) => s.id)).toEqual([3])
    expect(groups.encerradas.map((s) => s.id)).toEqual([4])
  })
})

describe('contato', () => {
  it('monta o link do WhatsApp com DDI 55', () => {
    expect(whatsappLink('(86) 99999-0000')).toBe('https://wa.me/5586999990000')
    expect(whatsappLink('+55 86 99999-0000')).toBe('https://wa.me/5586999990000')
    expect(whatsappLink('')).toBeNull()
  })

  it('formata o telefone enquanto digita', () => {
    expect(maskTelefone('86')).toBe('(86')
    expect(maskTelefone('8632221111')).toBe('(86) 3222-1111')
    expect(maskTelefone('86999990000')).toBe('(86) 99999-0000')
  })
})
