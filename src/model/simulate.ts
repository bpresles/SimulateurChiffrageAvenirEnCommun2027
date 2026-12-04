import { hv } from '../data/hypotheses'
import { agregerFilieres } from './filieres'
import type { CleCorrection, ModelOptions, ResultatSimulation, SimulationParams } from './types'

export const OPTIONS_PAR_DEFAUT: ModelOptions = {
  corrections: {
    bonification: true,
    cades: true,
    coutsEvites: true,
    effetRecessif: true,
    spreadDynamique: true,
    fuiteFbcf: true,
  },
}

/** Comportement du modèle d'origine (Gemini) : aucune correction. */
export const OPTIONS_ORIGINE: ModelOptions = {
  corrections: {
    bonification: false,
    cades: false,
    coutsEvites: false,
    effetRecessif: false,
    spreadDynamique: false,
    fuiteFbcf: false,
  },
  tauxBonification: hv('tauxBonification'),
  recettesAPBrut: 84,
  basePrelevementsAP: 61 / 84,
  roiScaleAn1: 0.42,
}

export const CLES_CORRECTIONS: CleCorrection[] = [
  'bonification',
  'cades',
  'coutsEvites',
  'effetRecessif',
  'spreadDynamique',
  'fuiteFbcf',
]

/**
 * Ratio du contenu domestique de la FBCF (32,3 % importé, Insee T13, S37) rapporté à celui de
 * la demande finale totale (22,0 % importé, Banque de France, S18) : (1 − 0,323) ÷ (1 − 0,220) ≈ 0,868.
 */
export const FACTEUR_FBCF_IMPORT =
  (1 - hv('partImporteeFbcf') / 100) / (1 - hv('partImporteeDemande') / 100)

/** PIB tendanciel nominal de référence en 2030 (année pleine), utilisé pour normaliser le spread statique. */
const PIB_2030_REF =
  hv('pib2025') *
  (1 + hv('croissance2026') / 100) *
  (1 + hv('deflateur2026') / 100) *
  (1 + hv('croissance2027') / 100) *
  (1 + hv('deflateur2027') / 100) *
  (1 + hv('croissance2028') / 100) *
  (1 + hv('deflateur2028') / 100) *
  (1 + hv('croissance2029') / 100) *
  (1 + hv('inflation') / 100) *
  (1 + hv('croissanceLongTerme') / 100) *
  (1 + hv('inflation') / 100)

/**
 * Moteur de simulation statique (An 1 ou année pleine, référence 2030).
 * Unités : Md€/an (euros 2027). Le solde est la variation du solde des APU consolidé
 * par rapport à la trajectoire sans réforme. Aucun arrondi intermédiaire.
 */
export function simuler(
  params: SimulationParams,
  options: ModelOptions = OPTIONS_PAR_DEFAUT,
  investissements?: readonly number[],
): ResultatSimulation {
  const AP = params.horizon === 'anneePleine'
  const c = options.corrections
  const pct = (v: number) => v / 100
  const mult = params.multiplicateur
  const ratioMult = mult / hv('multiplicateurRef')

  const agregat = agregerFilieres(params.percentile, mult, investissements, options.filieres)
  const roiScale = AP ? 1 : (options.roiScaleAn1 ?? hv('roiScaleAn1'))

  // Part des prêts du pôle public bancaire effectivement empruntée (appliquée dans le modèle corrigé).
  const x = c.fuiteFbcf ? Math.min(1, Math.max(0, pct(params.partPretsUtilisesPct))) : 1
  const realise = (d: (typeof agregat.details)[number]) => d.invest - (1 - x) * d.banque
  const ratioReal = (d: (typeof agregat.details)[number]) => (d.invest > 0 ? realise(d) / d.invest : 1)

  const investRealise = agregat.details.reduce((s, d) => s + realise(d), 0)
  const banqueRealisee = agregat.totalBanque * x
  const emploisRealises = agregat.details.reduce((s, d) => s + d.emplois * ratioReal(d), 0)

  // Dépenses (les subventions de l'État restent dépensées même si tous les prêts ne sont pas empruntés).
  const ajoutEtat = AP ? Math.max(0, agregat.totalEtat - hv('ecologieAn1')) : 0
  const sociales = AP ? hv('depensesSocialesAP') : 0
  const depenses = {
    base: hv('depensesAn1'),
    ajoutEtat,
    sociales,
    total: hv('depensesAn1') + ajoutEtat + sociales,
  }

  // Recettes
  const recettesAn1 = hv('recettesAn1') * pct(params.recouvrementPct)
  const recettesAPBrut = options.recettesAPBrut ?? hv('recettesAP')
  const recettesAPNominal = recettesAPBrut * pct(params.recettesAnneePleinePct)
  const el = hv('recettesAPElasticiteBase')
  const recettesAP = AP ? recettesAPNominal * (el + (1 - el) * pct(params.recouvrementPct)) : 0

  // Retours (mis à l'échelle de l'investissement réalisé)
  const k = hv('tauxRetourFiscalPib')
  const baseInvest = investRealise * roiScale
  const retoursCourants =
    params.retoursCourantsBase * (AP ? 1 : hv('retoursCourantsAn1Ratio')) * ratioMult
  let roiDirectFilieres: number
  let roiIndirect: number
  let importations: number
  if (c.fuiteFbcf) {
    roiDirectFilieres = baseInvest * Math.min(1, mult) * k
    roiIndirect = baseInvest * Math.max(0, mult - 1) * k
    const deltaPibBrut = baseInvest * mult
    const deltaPibNetFbcf = deltaPibBrut * FACTEUR_FBCF_IMPORT
    const seuilFbcfMd = (hv('seuilSurchauffeFbcfPct') / 100) * PIB_2030_REF
    const deltaPibEffectif =
      deltaPibNetFbcf > seuilFbcfMd
        ? seuilFbcfMd + (hv('retentionSurchauffeFbcf') / 100) * (deltaPibNetFbcf - seuilFbcfMd)
        : deltaPibNetFbcf
    importations = (deltaPibBrut - deltaPibEffectif) * k
  } else {
    roiDirectFilieres = agregat.details.reduce((s, d) => s + d.direct * ratioReal(d), 0) * roiScale
    roiIndirect = agregat.details.reduce((s, d) => s + d.indirect * ratioReal(d), 0) * roiScale
    const importationsOrigine = Math.max(hv('fuiteImportMin'), (hv('fuiteImportSeuil') - mult) * hv('fuiteImportPente'))
    importations = AP ? importationsOrigine : importationsOrigine * hv('fuiteImportAn1Ratio')
  }
  const roiDirect = roiDirectFilieres + retoursCourants
  const coutsEvitesBruts = agregat.details.reduce((s, d) => s + d.evites * ratioReal(d), 0) * roiScale
  const coutsEvites = coutsEvitesBruts * (c.coutsEvites ? pct(params.partBudgetaireCoutsEvitesPct) : 1)

  // Effet récessif des prélèvements nouveaux
  const basePrelevements = recettesAn1 + recettesAP * (options.basePrelevementsAP ?? hv('basePrelevementsAP'))
  const effetRecessif = c.effetRecessif
    ? -(params.multiplicateurPrelevements * basePrelevements * k)
    : 0

  // Leviers (gel BCE calé sur le stock amorti linéairement en 2030 ; CADES neutre par défaut en consolidé ;
  // séparation explicite Paliers B et D sur BCE hors gel et circuit du Trésor).
  const gelBce = AP ? (options.gelBceBrut ?? hv('gelBce')) * pct(params.gelBcePct) : 0
  const cadesBrute = AP ? hv('cades') * pct(params.cadesPct) : 0
  const cadesComptee = c.cades ? (params.cadesCompteDansSolde ? cadesBrute : 0) : cadesBrute
  const echelleLevier = AP ? 1 : hv('leviersAn1Ratio')
  const primairePalierD =
    (c.bonification ? hv('primaireBcePalierD') : hv('primaireBceGemini')) * pct(params.primaireBcePct) * echelleLevier
  const secondairePalierB = c.bonification
    ? hv('secondaireBcePalierB') * pct(params.bceSecondairePct) * echelleLevier
    : 0
  const primaire = primairePalierD + secondairePalierB
  const flechagePalierB = c.spreadDynamique
    ? hv('tresorFlechagePalierB') * pct(params.flechageEpargnePct) * echelleLevier
    : 0
  const planchersPalierD =
    (c.spreadDynamique ? hv('tresorPlanchersPalierD') : hv('tresor')) * pct(params.circuitTresorPct) * echelleLevier
  const tresor = flechagePalierB + planchersPalierD
  const leviersTotal = gelBce + cadesComptee + primaire + tresor

  // Frictions : bonification (fuite FBCF déjà calculée avec les retours macro ci-dessus)
  const tauxBonif = options.tauxBonification ?? pct(params.tauxBonificationPct)
  const echelleBonif = c.bonification ? roiScale : 1
  const bonificationSansLevier = banqueRealisee * tauxBonif * echelleBonif
  const bonification = bonificationSansLevier * (1 - pct(params.primaireBcePct))
  const bonifComptee = AP || c.bonification ? bonification : 0

  // Spread OAT souverain symétrique (remplace le forfait linéaire ad hoc de 11 Md€ par Laubach 2009 / Borgy et al. 2011)
  let spreadOatPts = 0
  let spread = 0
  if (c.spreadDynamique) {
    if (AP) {
      const soldeAvantSpread =
        recettesAn1 + recettesAP - depenses.total +
        roiDirect + roiIndirect + coutsEvites + effetRecessif +
        leviersTotal - bonifComptee - importations
      const deltaDefPct = (-soldeAvantSpread / PIB_2030_REF) * 100
      const sDef = hv('spreadParPointDeficit') * deltaDefPct
      const sChocBudg = Math.min(
        hv('plafondChocDeficitPrimaire'),
        hv('penteChocDeficitPrimaire') * Math.max(0, deltaDefPct - hv('seuilChocDeficitPrimaire')),
      )
      const conflitUe = params.gelBcePct === 0 && params.primaireBcePct === 0 && params.circuitTresorPct === 0
      const defEstimePct = 6.12 + deltaDefPct
      const ratioConflit = Math.min(
        1,
        Math.max(
          hv('plancherRatioConflit'),
          (defEstimePct - hv('seuilBasDeficitConflit')) / (hv('seuilHautDeficitConflit') - hv('seuilBasDeficitConflit')),
        ),
      )
      const sConflitUe = conflitUe ? hv('spreadConflitUe') * ratioConflit : 0
      const sBrut = Math.min(hv('spreadMax'), Math.max(hv('spreadMin'), sDef + sChocBudg + sConflitUe))
      const partMarchePrive = 1 - (1 - hv('partMarchePriveTresorComplet')) * pct(params.circuitTresorPct)
      spreadOatPts = params.sensibiliteSpread === 0 ? 0 : params.sensibiliteSpread * sBrut * partMarchePrive + 0
      const detteExposee2030 = (4 / hv('maturiteDetteAft')) * hv('dette2026')
      spread = Math.max(0, (spreadOatPts / 100) * detteExposee2030)
    }
  } else {
    spread = AP ? (1 - pct(params.circuitTresorPct)) * hv('risqueSpread') : 0
  }

  const frictionsTotal = bonifComptee + spread + importations
  const frictions = {
    bonification: bonifComptee,
    bonificationSansLevier,
    spread,
    importations,
    total: frictionsTotal,
  }

  const solde =
    recettesAn1 + recettesAP - depenses.total +
    roiDirect + roiIndirect + coutsEvites + effetRecessif +
    leviersTotal - frictionsTotal

  const retoursFilieres = roiDirectFilieres + roiIndirect + coutsEvites
  const autofinancementPct = baseInvest > 0 ? (retoursFilieres / baseInvest) * 100 : 0

  return {
    horizon: params.horizon,
    roiScale,
    agregat,
    investRealise,
    banqueRealisee,
    emploisRealises,
    depenses,
    recettesAn1,
    recettesAP,
    recettesAPNominal,
    retoursCourants,
    roiDirect,
    roiDirectFilieres,
    roiIndirect,
    coutsEvitesBruts,
    coutsEvites,
    basePrelevements,
    effetRecessif,
    leviers: {
      gelBce,
      cadesBrute,
      cadesComptee,
      primaire,
      primairePalierD,
      secondairePalierB,
      tresor,
      flechagePalierB,
      planchersPalierD,
      total: leviersTotal,
    },
    frictions,
    spreadOatPts,
    leviersNets: leviersTotal - frictionsTotal,
    retoursFilieres,
    autofinancementPct,
    solde,
  }
}

export interface ImpactCorrection {
  cle: CleCorrection
  /** solde(options) − solde(options sans cette correction) : apport de la correction dans le modèle courant. */
  marginal: number
  /** solde(seule cette correction) − solde(modèle d'origine). */
  isole: number
  /** Vrai si la correction est effectivement appliquée dans le scénario courant (la CADES l'est si l'option « compter la CADES » est décochée). */
  active: boolean
}

/** Relance le moteur correction par correction. */
export function impactCorrections(
  params: SimulationParams,
  options: ModelOptions = OPTIONS_PAR_DEFAUT,
): ImpactCorrection[] {
  const soldeAvec = simuler(params, options).solde
  const origine: ModelOptions = { ...OPTIONS_ORIGINE, filieres: options.filieres, gelBceBrut: options.gelBceBrut }
  const soldeOrigine = simuler(params, origine).solde
  return CLES_CORRECTIONS.map((cle) => {
    if (cle === 'cades') {
      // Impact de l'exclusion de la CADES du solde consolidé (SEC 2010 / Maastricht).
      const compte = simuler({ ...params, cadesCompteDansSolde: true }, options).solde
      const exclu = simuler({ ...params, cadesCompteDansSolde: false }, options).solde
      return {
        cle,
        marginal: exclu - compte,
        isole: exclu - compte,
        active: options.corrections.cades && !params.cadesCompteDansSolde,
      }
    }
    const sans: ModelOptions = { ...options, corrections: { ...options.corrections, [cle]: false } }
    const seule: ModelOptions = { ...origine, corrections: { ...OPTIONS_ORIGINE.corrections, [cle]: true } }
    return {
      cle,
      marginal: soldeAvec - simuler(params, sans).solde,
      isole: simuler(params, seule).solde - soldeOrigine,
      active: options.corrections[cle],
    }
  })
}
