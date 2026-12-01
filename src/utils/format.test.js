import { describe, expect, it } from 'vitest'
import { formatKg, formatWeekLabel, toDateInput } from './format'

describe('format utilities', () => {
  it('formats kilograms in pt-BR', () => {
    expect(formatKg(1240.5)).toBe('1.240,5 kg')
    expect(formatKg(0)).toBe('0 kg')
  })

  it('formats week labels from the API', () => {
    expect(formatWeekLabel('2026-11-30')).toBe('30 de nov')
  })

  it('keeps the local calendar date', () => {
    expect(toDateInput(new Date(2026, 10, 3, 23, 30))).toBe('2026-11-03')
  })
})
