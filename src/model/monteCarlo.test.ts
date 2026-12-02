import { describe, expect, it } from 'bun:test'
import { SCENARIOS } from '../data/scenarios'
import { monteCarlo, mulberry32, splitNormale } from './monteCarlo'

const median = SCENARIOS.find((s) => s.cle === 'median')!.params
const complet = SCENARIOS.find((s) => s.cle === 'complet')!.params

describe('monte-carlo (5 000 tirages reproductibles)', () => {
  it('est déterministe pour une graine donnée', () => {
    const a = monteCarlo(median, { n: 500, graine: 42 })
    const b = monteCarlo(median, { n: 500, graine: 42 })
    expect(a).toEqual(b)
    const c = monteCarlo(median, { n: 500, graine: 43 })
    expect(c.solde.p50).not.toBe(a.solde.p50)
  })
  it('mulberry32 reste dans [0,1[', () => {
    const r = mulberry32(1)
    for (let i = 0; i < 1000; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
  it('la split-normale est calée sur P10/P50/P90', () => {
    expect(splitNormale(36.5, 47.6, 55, 0)).toBe(47.6)
    expect(splitNormale(36.5, 47.6, 55, -1.2815515655446004)).toBeCloseTo(36.5, 9)
    expect(splitNormale(36.5, 47.6, 55, 1.2815515655446004)).toBeCloseTo(55, 9)
    expect(splitNormale(1, 2, 3, -100)).toBe(0)
  })
  it('P10(total) > somme des P10 et P90(total) < somme des P90 sur tous les préréglages quand ρ < 1', () => {
    for (const s of SCENARIOS) {
      const r = monteCarlo(s.params, { n: 5000, rho: 0.5 })
      expect(r.investissement.p10).toBeGreaterThan(r.sommeP10)
      expect(r.investissement.p90).toBeLessThan(r.sommeP90)
      expect(r.solde.p10).toBeLessThan(r.solde.p50)
      expect(r.solde.p50).toBeLessThan(r.solde.p90)
    }
  })
  it('à ρ = 1 l’intervalle se rapproche de la somme des quantiles (Programme à 100 %)', () => {
    const r = monteCarlo(complet, { n: 5000, rho: 1 })
    expect(Math.abs(r.investissement.p10 - r.sommeP10)).toBeLessThan(1.5)
    expect(r.investissement.p50).toBeGreaterThan(110)
    expect(r.investissement.p50).toBeLessThan(130)
  })
})
