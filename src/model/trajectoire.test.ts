import { describe, expect, it } from 'bun:test'
import { FILIERES, SUBSTITUTION_IMPORTS } from '../data/filieres'
import { hv } from '../data/hypotheses'
import { SCENARIOS } from '../data/scenarios'
import {
  COUT_RACHAT_ENGIE,
  MD_PAR_EUR_MWH,
  MESURES_NULLES,
  MULTIPLICATEUR_PIB,
  PART_DIRECTE,
  PART_NUCLEAIRE,
  SEUIL_ECRETEMENT_VNU,
  SEUIL_TAXATION_VNU,
  gainParMwh,
  minorationVnu,
} from './electricite'
import { partDirecteEmplois } from './mainOeuvre'
import { FACTEUR_FBCF_IMPORT, simuler } from './simulate'
import {
  ANNEES,
  COMPOSANTES_NULLES,
  FILIERES_SUBSTITUTION,
  MACRO_PAR_DEFAUT,
  ameliorationDeficit,
  calculerTrajectoire,
  composantesProgramme,
  croissanceTendanciellePct,
  effetProgramme,
  facteurCycleAnnee,
  macroDepuisParams,
  pibTendanciel,
  rythmeInvestissement,
  spreadOatAnnuelPct,
  stockBceAnnee,
  tauxOatAnnuelPct,
  trajectoiresPourParams,
  type ComposantesProgramme,
  type HypothesesMacro,
} from './trajectoire'

const median = SCENARIOS.find((s) => s.cle === 'median')!.params
const rupture = SCENARIOS.find((s) => s.cle === 'rupture')!.params
const complet = SCENARIOS.find((s) => s.cle === 'complet')!.params
const macro = (m: Partial<HypothesesMacro>): HypothesesMacro => ({ ...MACRO_PAR_DEFAUT, ...m })
const FIGE: Partial<HypothesesMacro> = {
  croissancePrevuePct: {},
  croissanceLongTermePct: 0,
  deflateurPrevuPct: {},
  inflationPct: 0,
  sensibiliteSpread: 0,
  attenuationCycle: false,
  ecretementSurchauffeFbcf: false,
}
const tendanciel = (m: HypothesesMacro = MACRO_PAR_DEFAUT) =>
  calculerTrajectoire(COMPOSANTES_NULLES, COMPOSANTES_NULLES, 0, m)
const annee = <T extends { annee: number }>(l: T[], a: number) => l.find((x) => x.annee === a)!

describe('socle macroéconomique tendanciel (référence 27/11/2026 + CE automne 17/11/2026)', () => {
  it('croissance réelle tendancielle : +0,1 % (2026), +0,6 % (2027), +1,4 % (2028), +1,0 % (2029), +1,05 %/an (2030-2035) → +1,03 %/an moy.', () => {
    expect(ANNEES.map((a) => croissanceTendanciellePct(a))).toEqual([0.1, 0.6, 1.4, 1.0, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05])
    const pts = tendanciel().points
    expect(pts.map((p) => p.croissanceReellePct)).toEqual(
      ANNEES.map((a) => expect.closeTo(croissanceTendanciellePct(a), 9)),
    )
    const gMoy = (Math.pow(pts.filter((p) => p.annee >= 2027).reduce((acc, p) => acc * (1 + p.croissanceReellePct / 100), 1), 1 / 9) - 1) * 100
    expect(gMoy).toBeCloseTo(1.03, 2)
    const m = macro({ croissanceLongTermePct: 2 })
    expect(ANNEES.map((a) => croissanceTendanciellePct(a, m))).toEqual([0.1, 0.6, 1.4, 1.0, 2, 2, 2, 2, 2, 2])
  })

  it('point de départ 2026 : recettes 52,2 %, dépenses 57,7 %, déficit −5,5 %, dette 119,2 %, chômage 8,2 %, intérêts 2,6 % PIB, OAT 4,0 %', () => {
    const pts = tendanciel().points
    const p26 = pts[0]
    expect(p26.annee).toBe(2026)
    expect(p26.pib).toBeCloseTo(pibTendanciel(2026), 9)
    expect(p26.pib).toBeCloseTo(hv('pib2025') * 1.001 * 1.0166, 9)
    expect(p26.recettesPct).toBeCloseTo(52.2, 9)
    expect(p26.depensesPct).toBeCloseTo(57.7, 9)
    expect(p26.soldePct).toBeCloseTo(-5.5, 9)
    expect(p26.dettePct).toBeCloseTo(119.2, 9)
    expect(p26.tauxChomagePct).toBeCloseTo(8.2, 9)
    expect(p26.chargeInteretsPct).toBeCloseTo(2.6, 9)
    expect(p26.tauxOatPct).toBeCloseTo(4.0, 9)
  })

  it('trajectoire tendancielle sans réforme : déficit 5,4 % (2027), 5,7 % (2028) puis intérêts endogènes (6,12 % en 2030, 6,47 % en 2032, 6,93 % en 2035), dette 133,0 % (2032) et 141,2 % (2035)', () => {
    const pts = tendanciel().points
    expect(annee(pts, 2027).soldePct).toBeCloseTo(-5.4, 9)
    expect(annee(pts, 2028).soldePct).toBeCloseTo(-5.7, 9)
    expect(annee(pts, 2030).soldePct).toBeCloseTo(-6.12, 2)
    expect(annee(pts, 2032).soldePct).toBeCloseTo(-6.47, 2)
    expect(annee(pts, 2035).soldePct).toBeCloseTo(-6.93, 2)
    expect(annee(pts, 2032).dettePct).toBeCloseTo(132.97, 1)
    expect(annee(pts, 2035).dettePct).toBeCloseTo(141.18, 1)
    expect(annee(pts, 2029).tauxApparentPct).toBeGreaterThan(annee(pts, 2028).tauxApparentPct)
    expect(annee(pts, 2032).tauxApparentPct).toBeGreaterThan(annee(pts, 2029).tauxApparentPct)
    expect(annee(pts, 2035).tauxApparentPct).toBeGreaterThan(annee(pts, 2032).tauxApparentPct)
    expect(annee(pts, 2035).tauxApparentPct).toBeLessThan(annee(pts, 2035).tauxOatPct)
    for (const p of pts) expect(p.recettes - p.depenses).toBeCloseTo(p.solde, 9)
  })

  it('écart de dépenses tendanciel : négatif réduit le déficit, positif le creuse', () => {
    const econome = tendanciel(macro({ ecartDepensesPct: -0.5 })).points
    const depensier = tendanciel(macro({ ecartDepensesPct: 0.5 })).points
    // À partir de 2028 (structure stabilisée), la dérive est monotone
    for (let i = 3; i < econome.length; i++) {
      expect(econome[i].soldePct).toBeGreaterThan(econome[i - 1].soldePct)
      expect(depensier[i].soldePct).toBeLessThan(depensier[i - 1].soldePct)
    }
  })

  it('aucun effet programme en tendanciel (deltaInterets = 0, effet = 0)', () => {
    for (const e of tendanciel().effets) {
      expect(e.effet).toBeCloseTo(0, 12)
      expect(e.deltaInteretsMarche).toBeCloseTo(0, 12)
      expect(e.deltaInteretsNet).toBeCloseTo(0, 12)
    }
  })
})

describe('montée en charge, cycle conjoncturel et amortissement linéaire du stock BCE', () => {
  it('montée en charge programme et investissement des filières', () => {
    expect(effetProgramme(2026, 10, 40)).toBe(0)
    expect(effetProgramme(2027, 10, 40)).toBe(10)
    expect(effetProgramme(2028, 10, 40)).toBeCloseTo(20, 9)
    expect(effetProgramme(2030, 10, 40)).toBe(40)
    expect(rythmeInvestissement(2027, 40, 10)).toBe(0)
    expect(rythmeInvestissement(2028, 40, 10)).toBeCloseTo(4, 9)
    expect(rythmeInvestissement(2032, 40, 10)).toBeCloseTo(20, 9)
  })

  it('stock BCE amorti linéairement (−60 Md€/an nominal) : 597,0 Md€ en 2026, ~357,0 Md€ en 2030, ~237,0 en 2032, ~57,0 Md€ en 2035', () => {
    expect(stockBceAnnee(2026)).toBeCloseTo(596.971, 6)
    expect(stockBceAnnee(2027)).toBeCloseTo(536.971, 6)
    expect(stockBceAnnee(2030)).toBeCloseTo(356.971, 6)
    expect(stockBceAnnee(2032)).toBeCloseTo(236.971, 6)
    expect(stockBceAnnee(2035)).toBeCloseTo(56.971, 6)
    const tRup = trajectoiresPourParams(rupture)
    // En Rupture, le gain nominal du gel BCE (taux officiel BdF 0,68 %) baisse de ~2,43 Md€ en 2030 à ~0,39 Md€ en 2035 (non indexé sur l'inflation)
    expect(annee(tRup.effets, 2030).gelBce).toBeCloseTo(2.43, 2)
    expect(annee(tRup.effets, 2032).gelBce).toBeCloseTo(1.61, 2)
    expect(annee(tRup.effets, 2035).gelBce).toBeCloseTo(0.39, 2)
    const p35 = annee(tRup.programme, 2035)
    expect(p35.detteHorsBcePct).toBeCloseTo(((p35.dette - stockBceAnnee(2035)) / p35.pib) * 100, 9)
  })

  it('sensibilité conjoncturelle : multiplicateur plein en 2026-2028, atténué linéairement jusqu’à −25 % en 2035', () => {
    expect(facteurCycleAnnee(2026)).toBe(1)
    expect(facteurCycleAnnee(2027)).toBe(1)
    expect(facteurCycleAnnee(2028)).toBe(1)
    expect(facteurCycleAnnee(2035)).toBeCloseTo(0.75, 9)
    expect(facteurCycleAnnee(2031)).toBeGreaterThan(facteurCycleAnnee(2035))
    expect(facteurCycleAnnee(2031)).toBeLessThan(1)
  })
})

describe('bloc dynamique d’intérêts, spreads OAT et Engie portant intérêt', () => {
  it('identités comptables exactes (recettes − dépenses = solde, dette_t = dette_{t−1} − solde_t + engie_t) sur les 3 préréglages et variantes', () => {
    const cas = [
      median,
      rupture,
      complet,
      { ...median, modulesMainOeuvreActifs: false },
      { ...median, cadesCompteDansSolde: true },
      { ...median, rachatEngie: false },
      { ...median, sensibiliteSpread: 0 },
      { ...rupture, sensibiliteSpread: 2 },
      { ...complet, ecartPrixElectricite: 48 },
    ]
    for (const p of cas) {
      const t = trajectoiresPourParams(p)
      for (let i = 0; i < ANNEES.length; i++) {
        const pt = t.programme[i]
        const td = t.tendanciel[i]
        const ef = t.effets[i]
        expect(pt.recettes - pt.depenses).toBeCloseTo(pt.solde, 9)
        expect(pt.recettesPct - pt.depensesPct).toBeCloseTo(pt.soldePct, 9)
        expect(pt.solde - td.solde).toBeCloseTo(ef.effet, 9)
        expect(pt.pib - td.pib).toBeCloseTo(ef.deltaPib, 9)
        expect(ef.deltaPib).toBeCloseTo(
          ef.deltaPibFilieres +
            ef.deltaPibDepensesCourantes +
            ef.deltaPibRecessif +
            ef.deltaPibOffre +
            ef.deltaPibSubstitution +
            ef.deltaPibElectricite +
            ef.deltaPibMigration,
          9,
        )
        const reconst =
          ef.prelevements + ef.recettesInduites + ef.coutsEvites + ef.cades + ef.electriciteDirect + ef.recettesRegularisation -
          ef.depenses - ef.depensesNouveauxHabitants - ef.frictions - ef.deltaInteretsNet
        expect(ef.effet).toBeCloseTo(reconst, 9)
        if (i > 0) {
          expect(pt.dette).toBeCloseTo(t.programme[i - 1].dette - pt.solde + ef.rachatEngie, 9)
        }
      }
    }
  })

  it('rachat d’Engie (~47,9 Md€ en 2028) accroît la dette et porte désormais intérêt dès 2028 jusqu’en 2035', () => {
    expect(COUT_RACHAT_ENGIE).toBeCloseTo((1 - 0.227) * 62, 9)
    const sans = trajectoiresPourParams({ ...median, rachatEngie: false })
    const avec = trajectoiresPourParams({ ...median, rachatEngie: true })
    expect(annee(avec.programme, 2027).dette).toBeCloseTo(annee(sans.programme, 2027).dette, 9)
    expect(annee(avec.effets, 2028).rachatEngie).toBeCloseTo(COUT_RACHAT_ENGIE, 9)
    // Dès 2028 (demi-année) puis 2029-2035 (année pleine), Engie génère des intérêts supplémentaires
    for (const a of [2028, 2029, 2030, 2032, 2035]) {
      expect(annee(avec.programme, a).chargeInterets).toBeGreaterThan(annee(sans.programme, a).chargeInterets)
      expect(annee(avec.programme, a).solde).toBeLessThan(annee(sans.programme, a).solde)
    }
    // En 2035, le surcroît de dette dépasse le seul principal de 47,9 Md€ par effet boule de neige des intérêts
    const ecartDette35 = annee(avec.programme, 2035).dette - annee(sans.programme, 2035).dette
    expect(ecartDette35).toBeGreaterThan(COUT_RACHAT_ENGIE + 10)
  })

  it('spreads OAT symétriques (Laubach / Borgy) : 2,5 bps/pt (<130), 4,0 bps/pt (>130), 18 bps/pt déficit, Canaux 1 & 2, partMarchePrive 0,60', () => {
    expect(spreadOatAnnuelPct(120, 120, 5.5, 5.5, 2.5, 2.5, false, 0, 1)).toBe(0)
    expect(spreadOatAnnuelPct(130, 120, 5.5, 5.5, 2.5, 2.5, false, 0, 1)).toBeCloseTo(0.25, 9) // +10 pts sous 130 = +25 pdb
    expect(spreadOatAnnuelPct(140, 130, 5.5, 5.5, 2.5, 2.5, false, 0, 1)).toBeCloseTo(0.4, 9) // +10 pts au-dessus de 130 = +40 pdb
    expect(spreadOatAnnuelPct(120, 120, 6.5, 5.5, 2.5, 2.5, false, 0, 1)).toBeCloseTo(0.18, 9) // +1 pt déficit = +18 pdb
    // Canal 1 (> +0,8 pt primaire) : +1,8 pt primaire -> +35 pdb
    expect(spreadOatAnnuelPct(120, 120, 5.5, 5.5, 4.3, 2.5, false, 0, 1)).toBeCloseTo(0.35, 9)
    // Canal 2 (conflit juridique UE en Médian) : +35 pdb à déficit >= 5 %
    expect(spreadOatAnnuelPct(120, 120, 5.5, 5.5, 2.5, 2.5, true, 0, 1)).toBeCloseTo(0.35, 9)
    // Atténuation symétrique partMarchePrive = 0,60 sous planchers obligatoires complets (positif et négatif)
    expect(spreadOatAnnuelPct(100, 120, 3.0, 5.5, 1.0, 2.5, false, 100, 1)).toBeCloseTo(-0.35 * 0.6, 9)
    expect(tauxOatAnnuelPct(3.6, -5)).toBe(1.0) // plancher à 1,0 %

    // En Médian, aucune friction forfaitaire ad hoc de 11 Md€ dans frictions et Canal 2 actif en 2027
    const tMed = trajectoiresPourParams(median)
    for (const e of tMed.effets) expect(e.frictions).toBeCloseTo(0, 12)
    expect(annee(tMed.programme, 2027).tauxOatPct).toBeCloseTo(4.35, 2)
    // En Rupture, les spreads négatifs sont atténués à 60 % (partMarchePrive = 0,60) et Canal 2 = 0
    const tRup = trajectoiresPourParams(rupture)
    expect(annee(tRup.programme, 2027).tauxOatPct).toBeCloseTo(4.0, 2)
  })

  it('CADES neutre par défaut (0 Md€) ; activée manuellement, agit côté recettes et abaisse la dette', () => {
    const tMed = trajectoiresPourParams(median)
    for (const e of tMed.effets) expect(e.cades).toBe(0)
    const avecCades = trajectoiresPourParams({ ...median, cadesCompteDansSolde: true })
    expect(annee(avecCades.programme, 2030).recettes).toBeGreaterThan(annee(tMed.programme, 2030).recettes)
    expect(annee(avecCades.programme, 2035).dettePct).toBeLessThan(annee(tMed.programme, 2035).dettePct)
  })
})

describe('contenu en importations FBCF (32,3 %, S37), surchauffe > 1,2 % PIB et capacité productive (45 %)', () => {
  it('deltaPibFilieres intègre le facteur FBCF (1 − 32,3 %) ÷ (1 − 22,0 %) et écrête au-delà de 1,2 % PIB (68 %)', () => {
    const sansCap = { ...complet, rendementCapitalPct: 0, substitutionImports: 0 }
    const t = trajectoiresPourParams(sansCap)
    const e30 = annee(t.effets, 2030)
    const b30 = annee(t.tendanciel, 2030)
    const b27 = annee(t.tendanciel, 2027)
    // prix30 = déflateur 2030 / déflateur 2027 = 1,0248 * 1,02 * 1,02
    const prix30 = (1 + hv('deflateur2028') / 100) * Math.pow(1 + complet.inflationPct / 100, 2)
    const brut = rythmeInvestissement(2030, t.composantesAP.pibFilieres, 10) * facteurCycleAnnee(2030) * FACTEUR_FBCF_IMPORT * prix30
    const seuil = 0.012 * b30.pib
    const attendu = brut > seuil ? seuil + 0.68 * (brut - seuil) : brut
    expect(e30.deltaPibFilieres).toBeCloseTo(attendu, 9)
    expect(b27.pib).toBeGreaterThan(3100)
    // En 2027 (investissement nul), part importée initiale = 22,0 % ; dès 2028, strictement entre 22 % et 32,3 %
    expect(annee(t.effets, 2027).partImporteeDepartPct).toBeCloseTo(22.0, 9)
    expect(e30.partImporteeDepartPct).toBeGreaterThan(22.0)
    expect(e30.partImporteeDepartPct).toBeLessThan(32.3)
  })

  it('garde-fou : non-cumul effet d’offre (r = 2 % sur 45 % d’ajout capacitaire) et report de la demande (α = 0,45)', () => {
    expect(Object.keys(SUBSTITUTION_IMPORTS).sort()).toEqual(FILIERES.map((f) => f.id).sort())
    expect([...FILIERES_SUBSTITUTION].sort()).toEqual(['agri', 'auto', 'industrie', 'mer', 'numerique', 'textile'])
    const d = trajectoiresPourParams({ ...complet, substitutionImports: 0 })
    expect(annee(d.effets, 2032).deltaPibOffre).toBeCloseTo(0.02 * 0.45 * annee(d.effets, 2032).capital, 9)
    const dAvecSub = trajectoiresPourParams(complet)
    // Avec les deux actifs, un seul des deux gains est retenu (non-cumul strict)
    const e32 = annee(dAvecSub.effets, 2032)
    expect(e32.gainEcarte).not.toBeNull()
    expect(e32.deltaPibOffre === 0 || e32.deltaPibSubstitution === 0).toBe(true)
  })
})

describe('marché du travail contraint par métiers vs offre de travail élastique', () => {
  it('offre élastique (modulesMainOeuvreActifs: false) annule canal offre migratoire, dépenses nouveaux habitants, régularisation et goulot métiers', () => {
    const avec = trajectoiresPourParams(median)
    const sans = trajectoiresPourParams({ ...median, modulesMainOeuvreActifs: false })
    for (const e of sans.effets) {
      expect(e.depensesNouveauxHabitants).toBe(0)
      expect(e.recettesRegularisation).toBe(0)
      expect(e.travailleursImmigres).toBe(0)
      expect(e.emploisNonCrees).toBe(0)
      expect(e.deltaPibMigration).toBe(0)
    }
    // En marché contraint avec φ = 100 %, l'immigration de travail génère un effet offre positif (θ_mig = 0,95),
    // des dépenses de nouveaux habitants et des recettes de régularisation ; en Médian, le solde net 2035 est meilleur
    // qu'en offre élastique (cohérent avec Ortega & Peri / FMI / d'Albis et al.).
    const e35 = annee(avec.effets, 2035)
    expect(e35.deltaPibMigration).toBeGreaterThan(10)
    expect(annee(avec.programme, 2035).pib - annee(sans.programme, 2035).pib).toBeCloseTo(e35.deltaPibMigration, 9)
    expect(e35.depensesNouveauxHabitants).toBeGreaterThan(0)
    expect(e35.recettesRegularisation).toBeGreaterThan(0)
    expect(annee(avec.programme, 2035).solde).toBeGreaterThan(annee(sans.programme, 2035).solde)
    // En offre élastique, le chômage BIT baisse tout de même grâce aux emplois des filières
    expect(annee(sans.programme, 2035).tauxChomagePct).toBeLessThan(8.2)
  })

  it('contrainte de main-d’œuvre : φ = 0 réduit le PIB et crée des emplois non pourvus ; k = 50 % réduit les migrants', () => {
    const base = trajectoiresPourParams(complet)
    const zero = trajectoiresPourParams({ ...complet, partEmploisManquantsImmigrationPct: 0 })
    const k50 = trajectoiresPourParams({ ...complet, partChomeursMobilisablesPct: 50 })
    expect(annee(zero.programme, 2035).pib).toBeLessThan(annee(base.programme, 2035).pib)
    expect(annee(zero.effets, 2035).emploisNonCrees).toBeGreaterThan(0)
    expect(annee(k50.effets, 2035).migrantsSupplementaires).toBeLessThan(annee(base.effets, 2035).migrantsSupplementaires)
    expect(partDirecteEmplois(1.45)).toBeCloseTo(0.65, 9)
  })

  it('chômage BIT : formule exacte et jamais négatif', () => {
    const pop0 = hv('populationActive')
    const chom0 = (hv('tauxChomage2026') / 100) * pop0
    for (const p of [median, { ...median, modulesMainOeuvreActifs: false }, complet]) {
      const t = trajectoiresPourParams(p)
      for (const a of ANNEES) {
        const pt = annee(t.programme, a)
        const e = annee(t.effets, a)
        const attendu = (Math.max(0, chom0 - e.emploisPourvusChomeurs - e.emploisInduitsPourvusChomeurs) / (pop0 + e.travailleursImmigres)) * 100
        expect(pt.tauxChomagePct).toBeCloseTo(attendu, 9)
      }
    }
    const enorme: ComposantesProgramme = { ...COMPOSANTES_NULLES, emploisParFiliere: { btp: 20_000_000 } }
    const res = calculerTrajectoire(COMPOSANTES_NULLES, enorme, 0, macro({ dureeMonteeInvestissement: 1 }), MESURES_NULLES, null)
    for (const p of res.points) expect(p.tauxChomagePct).toBeGreaterThanOrEqual(0)
  })
})

describe('électricité à prix régulé et amélioration du déficit', () => {
  it('VNU et baisse de facture : cohérence des constantes et effets directs −40 % T, ΔPIB = 0,14 T', () => {
    expect(SEUIL_TAXATION_VNU).toBeCloseTo(16.5, 12)
    expect(SEUIL_ECRETEMENT_VNU).toBeCloseTo(48.5, 12)
    expect(PART_NUCLEAIRE).toBeCloseTo(362 / 451, 12)
    expect(MD_PAR_EUR_MWH).toBeCloseTo(0.451, 12)
    expect(MULTIPLICATEUR_PIB).toBe(0.14)
    expect(PART_DIRECTE).toBeCloseTo(0.4, 12)
    expect(minorationVnu(16.5)).toBe(0)
    expect(gainParMwh(16.5, 16.5)).toBe(0)

    const base = trajectoiresPourParams(median)
    const avec = trajectoiresPourParams({ ...median, ecartPrixElectricite: 48 })
    const e28 = annee(avec.effets, 2028)
    const T = gainParMwh(48, 16.5) * 0.451 * (1 + hv('deflateur2028') / 100)
    expect(e28.electriciteBaisseFacture).toBeCloseTo(T, 9)
    expect(e28.deltaPibElectricite).toBeCloseTo(0.14 * T, 9)
    expect(e28.electriciteDirect).toBeCloseTo(-0.4 * T, 9)
    expect(annee(avec.programme, 2028).solde).toBeLessThan(annee(base.programme, 2028).solde)
  })

  it('composantesProgramme sans double comptage sur x et amélioration du déficit 2030', () => {
    const r = simuler({ ...median, horizon: 'anneePleine' })
    const c = composantesProgramme(r, median.multiplicateur)
    expect(c.investissement).toBeCloseTo(r.investRealise, 9)
    expect(c.coutsEvites).toBeCloseTo(r.coutsEvites, 9)
    expect(c.bonification).toBeCloseTo(r.frictions.bonification, 9)

    const t = trajectoiresPourParams(complet)
    const a = ameliorationDeficit(t)
    expect(a.annee).toBe(2030)
    expect(a.deficitTendanciel).toBeCloseTo(6.12, 2)
    expect(a.pointsPib).toBeGreaterThan(0)
    expect(a.suffisant).toBe(false)

    // Vérification sans croissance/inflation/spread/cycle : retours courants + récessif à 47 % égalent ceux du moteur
    const m = macro({ ...FIGE, tauxRecettesActivitePct: 47, rendementCapitalPct: 0, substitutionImports: 0 })
    const e = annee(calculerTrajectoire(COMPOSANTES_NULLES, { ...c, pibFilieres: 0, investissement: 0 }, 0, m).effets, 2030)
    expect(e.recettesInduites).toBeCloseTo(r.retoursCourants + r.effetRecessif, 9)
    expect(macroDepuisParams(median).croissanceLongTermePct).toBe(1.05)
  })
})
