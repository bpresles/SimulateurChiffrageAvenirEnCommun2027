import { describe, expect, it } from 'bun:test'
import { PARAMS_PAR_DEFAUT, SCENARIOS } from '../data/scenarios'
import {
  CLES_SCENARIOS,
  estCleScenario,
  memeParamsStrict,
  parametresDeReinitialisation,
  paramsPreset,
  reconnaitrePreset,
} from './presets'
import { simuler } from './simulate'

describe('les 3 préréglages macroéconomiques de référence', () => {
  it('exactement 3 préréglages (median, rupture, complet), avec Scénario médian par défaut', () => {
    expect(SCENARIOS.map((s) => s.cle)).toEqual(['median', 'rupture', 'complet'])
    expect(CLES_SCENARIOS).toEqual(['median', 'rupture', 'complet'])
    expect(PARAMS_PAR_DEFAUT).toEqual(paramsPreset('median', false))
    expect(estCleScenario('median')).toBe(true)
    expect(estCleScenario('rupture')).toBe(true)
    expect(estCleScenario('complet')).toBe(true)
    expect(estCleScenario('haut')).toBe(false)
    expect(estCleScenario(null)).toBe(false)
  })

  it('légendes UI neutres Maastricht et neutralité CADES (0 %) sur les 3 préréglages', () => {
    const leg = Object.fromEntries(SCENARIOS.map((s) => [s.cle, s.legende]))
    expect(leg.median).toBe('À traités européens constants, réalisme économique et comptabilité consolidée (Maastricht)')
    expect(leg.rupture).toBe('Leviers européens et monétaires débloqués, réalisme économique maintenu')
    expect(leg.complet).toBe('Exécution intégrale des mesures annoncées, en comptabilité consolidée (Maastricht)')
    for (const s of SCENARIOS) {
      expect(s.legende).not.toMatch(/cades/i)
      expect(s.params.cadesCompteDansSolde).toBe(false)
      expect(s.params.dureeMonteeInvestissement).toBe(10)
      expect(s.params.rendementCapitalPct).toBe(2)
      expect(s.params.ecartPrixElectricite).toBe(0)
      expect(s.params.rachatEngie).toBe(true)
      expect(s.params.croissanceLongTermePct).toBe(1.05)
      expect(s.params.inflationPct).toBe(2.0)
      expect(s.params.tauxRecettesActivitePct).toBe(47)
    }
  })

  it('Scénario médian : Palier D = 0 % strict, Palier B = 15 % / 20 %, recouvrement pondéré 78,5 % / 86 %, x = 60 %', () => {
    const m = paramsPreset('median', false)
    expect([m.gelBcePct, m.primaireBcePct, m.circuitTresorPct]).toEqual([0, 0, 0])
    expect([m.bceSecondairePct, m.flechageEpargnePct]).toEqual([15, 20])
    expect(m.recouvrementPct).toBe(78.5)
    expect(m.recettesAnneePleinePct).toBe(86)
    expect(m.partPretsUtilisesPct).toBe(60)
    expect(m.multiplicateur).toBe(1.3)
    expect(m.multiplicateurPrelevements).toBe(0.22)
    expect(m.retoursCourantsBase).toBe(28)
  })

  it('Rupture / Révision des traités : strictement identique au Médian hors leviers européens et monétaires (Paliers B & D)', () => {
    const m = paramsPreset('median', false)
    const r = paramsPreset('rupture', false)
    expect([r.gelBcePct, r.primaireBcePct, r.bceSecondairePct, r.flechageEpargnePct, r.circuitTresorPct]).toEqual([100, 100, 100, 100, 100])
    const clesLeviers = ['gelBcePct', 'primaireBcePct', 'bceSecondairePct', 'flechageEpargnePct', 'circuitTresorPct']
    for (const k of Object.keys(m) as (keyof typeof m)[]) {
      if (!clesLeviers.includes(k)) {
        expect(r[k]).toBe(m[k])
      }
    }
    expect(simuler(r).solde).toBeGreaterThan(simuler(m).solde)
  })

  it('Programme à 100 % : recouvrement 100 %, AP 100 %, prêts x = 100 %, Paliers B & D 100 %, CADES consolidée 0 %', () => {
    const c = paramsPreset('complet', false)
    expect(c.recouvrementPct).toBe(100)
    expect(c.recettesAnneePleinePct).toBe(100)
    expect(c.partPretsUtilisesPct).toBe(100)
    expect([c.gelBcePct, c.primaireBcePct, c.bceSecondairePct, c.flechageEpargnePct, c.circuitTresorPct]).toEqual([100, 100, 100, 100, 100])
    expect(c.cadesCompteDansSolde).toBe(false)
    expect(simuler(c).solde).toBeGreaterThan(simuler(paramsPreset('rupture', false)).solde)
  })

  it('reconnaissance exacte en marché du travail contraint ou offre élastique, et bascule en Personnalisé dès qu’un curseur bouge', () => {
    for (const cle of CLES_SCENARIOS) {
      expect(reconnaitrePreset(paramsPreset(cle, false))).toEqual({ cle, offreElastique: false })
      expect(reconnaitrePreset(paramsPreset(cle, true))).toEqual({ cle, offreElastique: true })
    }
    const m = paramsPreset('median', false)
    expect(reconnaitrePreset({ ...m, percentile: 55 })).toBeNull()
    expect(reconnaitrePreset({ ...m, croissanceLongTermePct: 1.3 })).toBeNull()
    expect(reconnaitrePreset({ ...m, sensibiliteSpread: 1.5 })).toBeNull()
    expect(reconnaitrePreset({ ...m, cadesCompteDansSolde: true })).toBeNull()
    expect(reconnaitrePreset({ ...m, rachatEngie: false })).toBeNull()
    expect(reconnaitrePreset({ ...m, partPretsUtilisesPct: 80 })).toBeNull()
    expect(reconnaitrePreset({ ...m, effectifRegularisation: 200000 })).toBeNull()
  })
})

describe('réinitialisation des réglages', () => {
  it('restaure le préréglage choisi dans son régime de marché du travail, avec les hypothèses avancées par défaut', () => {
    for (const cle of CLES_SCENARIOS) {
      for (const elastique of [false, true]) {
        const r = parametresDeReinitialisation(cle, elastique)
        expect(r.cle).toBe(cle)
        expect(r.offreElastique).toBe(elastique)
        expect(memeParamsStrict(r.params, paramsPreset(cle, elastique))).toBe(true)
        expect(r.params.cadesCompteDansSolde).toBe(false)
        expect(r.params.croissanceLongTermePct).toBe(1.05)
        expect(r.params.inflationPct).toBe(2.0)
        expect(r.params.tauxRecettesActivitePct).toBe(47)
        expect(r.params.sensibiliteSpread).toBe(1)
        expect(r.rho).toBe(0.5)
        expect(reconnaitrePreset(r.params)).toEqual({ cle, offreElastique: elastique })
      }
    }
  })

  it('replie sur « median » sans préréglage connu et détecte tout écart strict', () => {
    const r = parametresDeReinitialisation(null, false)
    expect(r.cle).toBe('median')
    expect(memeParamsStrict(r.params, paramsPreset('median', false))).toBe(true)
    expect(parametresDeReinitialisation(undefined, false).cle).toBe('median')
    expect(memeParamsStrict({ ...r.params, croissanceLongTermePct: 1.4 }, r.params)).toBe(false)
  })
})
