import { describe, expect, it } from 'bun:test'
import { ecrireUrl, lireUrl } from './useSimulationParams'
import { PARAMS_PAR_DEFAUT, SCENARIOS } from '../data/scenarios'
import { paramsPreset, reconnaitrePreset } from '../model/presets'

describe('synchronisation URL (?scenario=median|rupture|complet et curseurs)', () => {
  it('support direct ?scenario=median|rupture|complet et aller-retour sans perte', () => {
    for (const s of SCENARIOS) {
      const qs = ecrireUrl({ params: s.params, rho: 0.5, onglet: 'simulateur' })
      expect(qs).toBe(`scenario=${s.cle}`)
      const e = lireUrl(`?${qs}`)
      expect(e.params).toEqual(s.params)
      expect(e.onglet).toBe('simulateur')
      expect(reconnaitrePreset(e.params)).toEqual({ cle: s.cle, offreElastique: false })
    }
  })

  it('support offre de travail élastique (?scenario=rupture&mo=0) et onglet', () => {
    const p = paramsPreset('rupture', true)
    const qs = ecrireUrl({ params: p, rho: 0.5, onglet: 'filieres' })
    expect(qs).toContain('scenario=rupture')
    expect(qs).toContain('mo=0')
    expect(qs).toContain('t=filieres')
    const e = lireUrl(`?${qs}`)
    expect(e.params).toEqual(p)
    expect(e.onglet).toBe('filieres')
    expect(reconnaitrePreset(e.params)).toEqual({ cle: 'rupture', offreElastique: true })
  })

  it('surcharge d’un curseur sur ?scenario= bascule en Personnalisé et conserve l’aller-retour sans perte', () => {
    const e = lireUrl('?scenario=rupture&ss=1.5&rc=85')
    expect(e.params.gelBcePct).toBe(100)
    expect(e.params.sensibiliteSpread).toBe(1.5)
    expect(e.params.recouvrementPct).toBe(85)
    expect(reconnaitrePreset(e.params)).toBeNull()
    const rt = lireUrl(ecrireUrl(e))
    expect(rt.params).toEqual(e.params)
  })

  it('borne les valeurs hors plage et ignore les valeurs invalides', () => {
    const e = lireUrl('?p=500&m=abc&rc=10&ss=9&t=nimportequoi')
    expect(e.params.percentile).toBe(90)
    expect(e.params.recouvrementPct).toBe(55)
    expect(e.params.multiplicateur).toBe(PARAMS_PAR_DEFAUT.multiplicateur)
    expect(e.params.sensibiliteSpread).toBe(2)
    expect(e.onglet).toBe('simulateur')
  })

  it('valeurs par défaut : Scénario médian, socle 27/11/2026 (gLT=1,05 %, infl=2,0 % BCE, taux=47 %, CADES=false, x=60 %, spread=1,0)', () => {
    const d = lireUrl('').params
    expect(d).toEqual(PARAMS_PAR_DEFAUT)
    expect(d.croissanceLongTermePct).toBe(1.05)
    expect(d.inflationPct).toBe(2.0)
    expect(d.tauxRecettesActivitePct).toBe(47)
    expect(d.recouvrementPct).toBe(78.5)
    expect(d.cadesCompteDansSolde).toBe(false)
    expect(d.partPretsUtilisesPct).toBe(60)
    expect(d.bceSecondairePct).toBe(15)
    expect(d.flechageEpargnePct).toBe(20)
    expect(d.sensibiliteSpread).toBe(1)
    expect(d.modulesMainOeuvreActifs).toBe(true)
    expect(d.rachatEngie).toBe(true)
  })

  it('anciens liens (h=an1, h=ap, ai, cr) restent lisibles sans erreur', () => {
    expect(lireUrl('?cr=2.5').params.croissanceLongTermePct).toBe(1.05)
    expect(lireUrl('?ai=2033&pu=27').params.partPretsUtilisesPct).toBe(27)
    const an1 = lireUrl('?h=an1&gl=0.4&in=2.2&re=0&t=filieres')
    expect(an1.params.horizon).toBe('anneePleine')
    expect(an1.params.croissanceLongTermePct).toBe(0.4)
    expect(an1.params.inflationPct).toBe(2.2)
    expect(an1.params.rachatEngie).toBe(false)
    expect(an1.onglet).toBe('filieres')
    const ap = lireUrl('?h=ap&p=30&m=1.05&rc=72&ss=0.5')
    expect(ap.params.percentile).toBe(30)
    expect(ap.params.multiplicateur).toBe(1.05)
    expect(ap.params.recouvrementPct).toBe(72)
    expect(ap.params.sensibiliteSpread).toBe(0.5)
  })

  it('électricité, Engie, spread et main-d’œuvre sont synchronisés et bornés', () => {
    const custom = {
      ...PARAMS_PAR_DEFAUT,
      sensibiliteSpread: 1.4,
      ecartPrixElectricite: 35,
      margeElectricite: 7.5,
      anneesEcartElectricite: 4,
      rachatEngie: false,
      cadesCompteDansSolde: true,
      modulesMainOeuvreActifs: false,
      partChomeursMobilisablesPct: 34,
      partEmploisManquantsImmigrationPct: 70,
      effectifRegularisation: 120000,
    }
    const rt = lireUrl(ecrireUrl({ params: custom, rho: 0.7, onglet: 'methodologie' }))
    expect(rt.params).toEqual(custom)
    expect(rt.rho).toBe(0.7)
    expect(rt.onglet).toBe('methodologie')
    expect(lireUrl('?ss=-2').params.sensibiliteSpread).toBe(0)
    expect(lireUrl('?mo=0').params.modulesMainOeuvreActifs).toBe(false)
    expect(lireUrl('?cc=1').params.cadesCompteDansSolde).toBe(true)
  })
})
