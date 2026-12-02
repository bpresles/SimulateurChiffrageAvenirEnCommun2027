import { describe, expect, it } from 'bun:test'
import { DEPENSES_AN1, RECETTES_AN1, sommeLignes } from '../data/budgetAn1'
import { FILIERES } from '../data/filieres'
import { HYPOTHESES, hv } from '../data/hypotheses'
import { SCENARIOS, type CleScenario } from '../data/scenarios'
import { FILIERES_GEMINI } from './fixtures/filieresGemini'
import { SCENARIOS_GEMINI } from './fixtures/scenariosGemini'
import { agregerFilieres } from './filieres'
import { interpPercentile } from './percentile'
import { FACTEUR_FBCF_IMPORT, OPTIONS_ORIGINE, OPTIONS_PAR_DEFAUT, impactCorrections, simuler } from './simulate'

type Liste = typeof FILIERES
const somme = (l: Liste, f: (x: Liste[number]) => number) => l.reduce((s, x) => s + f(x), 0)
const scenario = (cle: CleScenario) => SCENARIOS.find((s) => s.cle === cle)!.params
const sommeAxes = (id: string, c: 'etat' | 'banque') =>
  FILIERES.find((f) => f.id === id)!.axes!.reduce((s, a) => s + a[c], 0)

describe('données officielles du cadrage An 1 (S1)', () => {
  it('les recettes détaillées somment à 106,4 et les dépenses à 81,7', () => {
    expect(sommeLignes(RECETTES_AN1)).toBeCloseTo(106.4, 9)
    expect(sommeLignes(DEPENSES_AN1)).toBeCloseTo(81.7, 9)
    expect(HYPOTHESES.recettesAn1.valeur).toBeCloseTo(sommeLignes(RECETTES_AN1), 9)
    expect(HYPOTHESES.depensesAn1.valeur).toBeCloseTo(sommeLignes(DEPENSES_AN1), 9)
  })
  it('chaque sous-total annoncé correspond à la somme de ses lignes', () => {
    for (const p of [...DEPENSES_AN1, ...RECETTES_AN1])
      expect(p.lignes.reduce((s, l) => s + l.montant, 0)).toBeCloseTo(p.totalAnnonce, 9)
  })
  it('le quotient conjugal n’est pas une ligne chiffrée', () => {
    expect(RECETTES_AN1.flatMap((p) => p.lignes).some((l) => /quotient/i.test(l.libelle))).toBe(false)
  })
})

describe('données des filières', () => {
  it('livrets BTP (S2) et automobile (S3)', () => {
    expect(sommeAxes('btp', 'etat')).toBeCloseTo(12.06, 9)
    expect(sommeAxes('btp', 'banque')).toBeCloseTo(36.4, 9)
    expect(sommeAxes('auto', 'etat')).toBeCloseTo(1.37, 9)
    expect(sommeAxes('auto', 'banque')).toBeCloseTo(3.1, 9)
    const btp = FILIERES[0], auto = FILIERES[1]
    expect(btp.p50).toBeCloseTo(48.46, 9)
    expect(btp.etatP50 + btp.banqueP50).toBeCloseTo(btp.p50, 9)
    expect(auto.p50).toBeCloseTo(4.47, 9)
    expect(auto.etatP50 + auto.banqueP50).toBeCloseTo(auto.p50, 9)
    expect(btp.emploisP50).toBe(300000)
    expect(auto.emploisP50).toBe(40000)
  })
  it('les sommes correspondent aux totaux attendus', () => {
    expect(somme(FILIERES, (f) => f.p50)).toBeCloseTo(119.68, 6)
    expect(somme(FILIERES, (f) => f.etatP50)).toBeCloseTo(18.68, 6)
    expect(somme(FILIERES, (f) => f.banqueP50)).toBeCloseTo(101.0, 6)
    expect(somme(FILIERES, (f) => f.p10)).toBeCloseTo(86.7, 6)
    expect(somme(FILIERES, (f) => f.p90)).toBeCloseTo(148.0, 6)
  })
  it('les sommes du jeu Gemini d’origine sont inchangées', () => {
    expect(somme(FILIERES_GEMINI, (f) => f.p50)).toBeCloseTo(118.52, 6)
    expect(somme(FILIERES_GEMINI, (f) => f.etatP50)).toBeCloseTo(18.52, 6)
    expect(somme(FILIERES_GEMINI, (f) => f.banqueP50)).toBeCloseTo(100, 6)
  })
  it('l’interpolation est exacte à 10, 50 et 90', () => {
    for (const f of FILIERES) {
      expect(interpPercentile(f.p10, f.p50, f.p90, 10)).toBe(f.p10)
      expect(interpPercentile(f.p10, f.p50, f.p90, 50)).toBe(f.p50)
      expect(interpPercentile(f.p10, f.p50, f.p90, 90)).toBe(f.p90)
    }
    expect(agregerFilieres(10, 1.45).totalInvest).toBeCloseTo(86.7, 6)
    expect(agregerFilieres(90, 1.45).totalInvest).toBeCloseTo(148.0, 6)
  })
})

describe('non-régression avec le modèle d’origine (données Gemini figées, corrections désactivées)', () => {
  const origine = { ...OPTIONS_ORIGINE, filieres: FILIERES_GEMINI, gelBceBrut: 22 }
  const attendu = { an1: 69.0, complet: 157.5, haut: 188.9, median: 108.8, orthodoxe: -24.9, stress: -59.1 } as const
  for (const [cle, valeur] of Object.entries(attendu) as [keyof typeof attendu, number][]) {
    it(`${cle} ≈ ${valeur}`, () => {
      expect(Math.abs(simuler(SCENARIOS_GEMINI[cle], origine).solde - valeur)).toBeLessThanOrEqual(0.3)
    })
  }
})

describe('bonification du pôle bancaire réglable', () => {
  it('0 % par défaut : aucune friction de bonification', () => {
    for (const s of SCENARIOS) {
      expect(s.params.tauxBonificationPct).toBe(0)
      expect(simuler(s.params).frictions.bonification).toBe(0)
    }
  })
  it('la friction évitée par le levier suit le taux réglé et les prêts effectivement empruntés', () => {
    const p = { ...scenario('median'), primaireBcePct: 0, tauxBonificationPct: 4 }
    const r = simuler(p)
    expect(r.banqueRealisee).toBeCloseTo(r.agregat.totalBanque * 0.6, 9)
    expect(r.frictions.bonificationSansLevier).toBeCloseTo(r.banqueRealisee * 0.04, 9)
    expect(r.frictions.bonification).toBeCloseTo(r.frictions.bonificationSansLevier, 9)
  })
})

describe('gel BCE amorti linéairement en nominal (référence 2030)', () => {
  it('le stock 2026 vaut 597,0 Md€ et le gain brut année pleine repose sur le stock amorti 2030 (~357,0 Md€)', () => {
    expect(HYPOTHESES.stockBce.valeur).toBeCloseTo(359.487 + 237.484, 9)
    const attendu2030 = Math.max(0, 359.487 + 237.484 - 60 * 4)
    expect(HYPOTHESES.stockBce2030.valeur).toBeCloseTo(attendu2030, 9)
    expect(HYPOTHESES.gelBce.valeur).toBeCloseTo(HYPOTHESES.gelBceBase2026Nominal.valeur * (attendu2030 / HYPOTHESES.stockBce.valeur), 9)
    expect(HYPOTHESES.gelBce.valeur).toBeCloseTo(10.74, 2)
    expect(simuler(scenario('median')).leviers.gelBce).toBe(0)
    expect(simuler(scenario('rupture')).leviers.gelBce).toBeCloseTo(HYPOTHESES.gelBce.valeur, 9)
    expect(simuler(scenario('complet')).leviers.gelBce).toBeCloseTo(HYPOTHESES.gelBce.valeur, 9)
  })
})

describe('corrections (neutralité CADES, spreads OAT, fuite FBCF 32,3 %, bonification, effet récessif)', () => {
  it('neutralité CADES (SEC 2010) active par défaut dans les 3 préréglages', () => {
    for (const s of SCENARIOS) {
      expect(s.params.cadesCompteDansSolde).toBe(false)
      const r = simuler(s.params)
      expect(r.leviers.cadesBrute).toBe(19)
      expect(r.leviers.cadesComptee).toBe(0)
    }
    const sansCades = simuler({ ...scenario('complet'), sensibiliteSpread: 0 })
    const avecCades = simuler({ ...scenario('complet'), sensibiliteSpread: 0, cadesCompteDansSolde: true })
    expect(avecCades.solde - sansCades.solde).toBeCloseTo(19, 9)
    // Correction désactivée : comptée quelle que soit l'option
    expect(simuler(scenario('complet'), OPTIONS_ORIGINE).leviers.cadesComptee).toBe(19)
  })
  it('l’impact de la correction CADES est actif par défaut (−19 Md€ hors rétroaction spread)', () => {
    const i = impactCorrections({ ...scenario('median'), sensibiliteSpread: 0 }).find((x) => x.cle === 'cades')!
    expect(i.marginal).toBeCloseTo(-19, 9)
    expect(i.active).toBe(true)
    expect(impactCorrections({ ...scenario('median'), cadesCompteDansSolde: true }).find((x) => x.cle === 'cades')!.active).toBe(false)
  })
  it('le levier primaire Palier D améliore le solde de 5,5 + bonification (hors spread), pas du double', () => {
    const p = { ...scenario('complet'), primaireBcePct: 0, tauxBonificationPct: 8, sensibiliteSpread: 0 }
    const a = simuler(p)
    const b = simuler({ ...p, primaireBcePct: 100 })
    const bonif = a.banqueRealisee * 0.08
    expect(b.solde - a.solde).toBeCloseTo(5.5 + bonif, 9)
    // Avec Palier B secondaire (1,0 Md€), total BCE hors gel = 6,5 Md€
    expect(b.leviers.primaire).toBeCloseTo(6.5, 9)
    const o = simuler(p, OPTIONS_ORIGINE)
    const o2 = simuler({ ...p, primaireBcePct: 100 }, OPTIONS_ORIGINE)
    expect(o2.solde - o.solde).toBeCloseTo(14.5 + a.agregat.totalBanque * 0.08, 9)
  })
  it('fuite FBCF : applique 32,3 % d’importations (S37) contre 22,0 % (S18) sur l’investissement réalisé (x = 60 % en Médian)', () => {
    expect(FACTEUR_FBCF_IMPORT).toBeCloseTo((1 - 0.323) / (1 - 0.22), 12)
    const r = simuler(scenario('median'))
    expect(r.investRealise).toBeCloseTo(r.agregat.totalInvest - 0.4 * r.agregat.totalBanque, 9)
    expect(r.frictions.importations).toBeCloseTo(r.investRealise * scenario('median').multiplicateur * (1 - FACTEUR_FBCF_IMPORT) * hv('tauxRetourFiscalPib'), 9)
  })
  it('spread dynamique : remplace le forfait de 11 Md€ et s’annule à sensibilité 0', () => {
    const m0 = simuler({ ...scenario('median'), sensibiliteSpread: 0 })
    expect(m0.frictions.spread).toBe(0)
    expect(m0.spreadOatPts).toBe(0)
    // En Médian, le Canal 2 (conflit juridique UE non résolu) crée un spread positif qui double à sensibilité 2
    const med = simuler(scenario('median'))
    const medDouble = simuler({ ...scenario('median'), sensibiliteSpread: 2 })
    expect(med.spreadOatPts).toBeGreaterThan(0)
    expect(med.frictions.spread).toBeGreaterThan(0)
    expect(medDouble.frictions.spread).toBeCloseTo(2 * med.frictions.spread, 9)
    // En Rupture, les planchers obligatoires (Palier D) atténuent symétriquement les spreads (partMarchePrive = 0,60)
    const rup = simuler(scenario('rupture'))
    expect(rup.spreadOatPts).toBeLessThan(med.spreadOatPts)
  })
  it('l’effet récessif est négatif et nul si le multiplicateur est nul', () => {
    expect(simuler(scenario('median')).effetRecessif).toBeLessThan(0)
    expect(simuler({ ...scenario('median'), multiplicateurPrelevements: 0 }).effetRecessif).toBeCloseTo(0, 12)
  })
  it('impactCorrections retourne les 6 corrections et est cohérent avec simuler', () => {
    const p = scenario('complet')
    const marginaux = impactCorrections(p, OPTIONS_PAR_DEFAUT)
    expect(marginaux).toHaveLength(6)
    for (const i of marginaux) {
      expect(Number.isFinite(i.marginal + i.isole)).toBe(true)
      expect(i.active).toBe(true)
    }
    expect(simuler(p).solde).toBeLessThan(simuler(p, OPTIONS_ORIGINE).solde)
  })
  it('les résultats sont déterministes et sans arrondi intermédiaire', () => {
    expect(simuler(scenario('median'))).toEqual(simuler(scenario('median')))
  })
})
