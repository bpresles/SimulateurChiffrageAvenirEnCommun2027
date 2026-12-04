import { SUBSTITUTION_IMPORTS } from '../data/filieres'
import { hv } from '../data/hypotheses'
import { ANNEE_RACHAT_ENGIE, COUT_RACHAT_ENGIE, MESURES_NULLES, effetElectricite, type MesuresHorsMoteur } from './electricite'
import { BILAN_NUL, bilanMainOeuvre, depensesNouveauxHabitants, mainOeuvreDepuisParams, partDirecteEmplois, recettesRegularisation, type ParamsMainOeuvre } from './mainOeuvre'
import { FACTEUR_FBCF_IMPORT, OPTIONS_PAR_DEFAUT, simuler } from './simulate'
import type { ModelOptions, ResultatSimulation, SimulationParams } from './types'

/**
 * Trajectoires 2026-2035 en euros courants (mandat 2027-2032, puis trois ans pour voir l'après-montée en charge).
 *
 * Socle tendanciel (référence Insee 27/11/2026 S53 + Commission européenne automne 17/11/2026 S54) :
 * - PIB 2025 (2 991,1 Md€, S10) porté par la croissance réelle (+0,1 % en 2026 acquis après T3 à −0,2 %, +0,6 % en 2027,
 *   +1,4 % en 2028, +1,0 % en 2029, puis +1,05 %/an réglable à moyen terme → +1,03 %/an en moyenne 2027-2035) et le déflateur
 *   du PIB (1,66 % en 2026, 1,53 % en 2027, 2,48 % en 2028, puis cible officielle BCE 2,0 %/an réglable dès 2029, S58).
 * - Recettes publiques de base : 52,2 % du PIB ; dépenses primaires 55,1 % en 2026 puis 54,6 % dès 2027 ; intérêts tendanciels
 *   2,6 % (2026), 3,0 % (2027), 3,3 % (2028) puis endogènes dès 2029 par renouvellement du stock (maturité 8,5 ans, μ = 0,118)
 *   au taux OAT de marché (DSM 2025 S58 / PFL 2026 S59) → déficit tendanciel −5,5 % (2026), −5,4 % (2027), −5,7 % (2028),
 *   −6,12 % (2030), −6,47 % (2032), −6,93 % (2035) ; dette fin 2026 : 119,2 % → 133,0 % en 2032 et 141,2 % en 2035.
 * - Charge d'intérêts au taux marginal OAT (4,0 % → 3,6 % en tendanciel) : écart de dette cumulé et achats de titres hors déficit
 *   (Engie ~47,9 Md€ en 2028, demi-année à l'émission) valorisés au taux marginal OAT de marché ; renouvellement du stock de base
 *   au rythme μ = 0,118 (maturité AFT 8,5 ans, S55). Spreads OAT symétriques (Laubach S56 / Borgy et al. S57 : 2,5 bps/pt dette,
 *   4,0 bps/pt > 130 %, 18 bps/pt déficit, Canal 1 déficit primaire > +0,8 pt, Canal 2 conflit juridique UE en Médian, atténuation
 *   symétrique partMarchePrive = 0,60 sous planchers obligatoires Trésor).
 *
 * Programme :
 * - Neutralité comptable consolidée SEC 2010 / Maastricht par défaut (CADES = 0 Md€ dans les 3 préréglages).
 * - Stock BCE (PSPP + PEPP, 597,0 Md€ au 31/10/2026, S8-S9) amorti linéairement en euros nominaux : S_t = max(0 ; 597 − 60 × (t − 2026))
 *   (~357 Md€ en 2030, ~237 Md€ en 2032, ~57 Md€ en 2035), non indexé sur l'inflation.
 * - Investissement productif vs substitution (Pisani-Ferry & Mahfouz S17 / DG Trésor S35) : rendement net r = 2 %/an appliqué à la
 *   part d'ajout net de capacité productive (45 %) ; contenu en importations FBCF 32,3 % (Insee T13 S37) + écrêtement surchauffe
 *   (> 1,2 % PIB, rétention 68 %) ; atténuation conjoncturelle du multiplicateur (−25 % de 2029 à 2035).
 */

export const ANNEES = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035]
const ANNEE_DEPART = 2025
/** Année de référence des montants du programme (euros 2027). */
const ANNEE_EUROS = 2027

export interface PointTrajectoire {
  annee: number
  /** PIB en valeur, Md€ courants. */
  pib: number
  /** Croissance du PIB en volume par rapport à l'année précédente, %. */
  croissanceReellePct: number
  /** Recettes publiques totales en Md€ courants. */
  recettes: number
  /** Recettes publiques totales en % du PIB. */
  recettesPct: number
  /** Dépenses publiques totales en Md€ courants (dépenses primaires + charge d'intérêts nette). */
  depenses: number
  /** Dépenses publiques totales en % du PIB. */
  depensesPct: number
  /** Charge d'intérêts nette payée sur la dette publique, Md€ courants. */
  chargeInterets: number
  /** Charge d'intérêts nette en % du PIB. */
  chargeInteretsPct: number
  /** Taux d'émission OAT 10 ans marginal de l'année, %. */
  tauxOatPct: number
  /** Taux d'intérêt apparent moyen sur le stock de dette en fin d'année, %. */
  tauxApparentPct: number
  /** Stock Eurosystème (PSPP + PEPP) amorti restant cette année, Md€. */
  stockBce: number
  /** Solde public en Md€ courants (négatif = déficit ; recettes − depenses === solde). */
  solde: number
  soldePct: number
  dette: number
  dettePct: number
  /** Dette hors stock BCE gelé amorti, % du PIB (indicateur non Maastricht), à partir de 2027. */
  detteHorsBcePct: number | null
  /** Taux de chômage au sens du BIT, % de la population active. */
  tauxChomagePct: number
}

/** Décomposition de l'effet du programme sur le solde pour une année, Md€ courants. */
export interface EffetAnnuel {
  annee: number
  /** Coefficient conjoncturel appliqué au multiplicateur (1 en 2026-2028, puis atténué jusqu'à 0,85 en 2035). */
  facteurCycle: number
  /** Surcroît de PIB dû au programme (somme des sept composantes suivantes). */
  deltaPib: number
  /** Effet de demande des investissements des filières : investissement × multiplicateur × cycle × ratio FBCF. */
  deltaPibFilieres: number
  deltaPibDepensesCourantes: number
  /** Perte de PIB due aux prélèvements nouveaux (négative). */
  deltaPibRecessif: number
  /** Effet d'offre : capital accumulé par les filières fin d'année précédente × rendement (0 s'il est écarté). */
  deltaPibOffre: number
  /** Report de la demande vers des produits français (0 s'il est écarté). */
  deltaPibSubstitution: number
  /** Surcroît de PIB dû à l'écart de prix de l'électricité (effet de niveau, années concernées seulement). */
  deltaPibElectricite: number
  /** Canal offre migratoire (θ_mig = 0,95, lissage 0,85) sur l'expansion nette de population active (Ortega & Peri / FMI / d'Albis). */
  deltaPibMigration: number
  /** Électricité : minoration du VNU du scénario sans programme (€/MWh consommé, euros 2027). */
  electriciteMinorationVnu: number
  /** Électricité : gain par MWh g = max(0, e − marge − minoration) (€/MWh, euros 2027). */
  electriciteGainMwh: number
  /** Électricité : baisse de la facture des consommateurs T (Md€ courants, jamais négative). */
  electriciteBaisseFacture: number
  /** Électricité : effet direct sur le solde, somme des trois lignes suivantes (−40 % × T). */
  electriciteDirect: number
  electriciteIs: number
  electriciteDividende: number
  electriciteTva: number
  /** Rachat d'Engie : achat de titres de l'année, Md€ (accroît la dette en 2028 et porte intérêt dès 2028). */
  rachatEngie: number
  /** Capital accumulé par les filières à la fin de l'année précédente, Md€ courants. */
  capital: number
  /** Capital accumulé par les filières de biens échangeables (base du report de la demande), Md€ courants. */
  capitalSubstitution: number
  /** Part importée initiale pondérée (32,3 % FBCF vs 22,0 % demande courante), %. */
  partImporteeDepartPct: number
  /** Part importée de la demande créée par le programme cette année après report, %. */
  partImporteePct: number
  /** Vrai si la part importée est bloquée à son plancher. */
  plancherAtteint: boolean
  /** Garde-fou : gain lié au capital écarté parce que l'autre est plus grand. */
  gainEcarte: 'offre' | 'substitution' | null
  /** Prélèvements nouveaux, proportionnels au PIB avec programme. */
  prelevements: number
  /** Recettes publiques sur le surcroît d'activité : taux × surcroît de PIB. */
  recettesInduites: number
  coutsEvites: number
  /** Stock Eurosystème amorti restant cette année, Md€. */
  stockBce: number
  /** Économie d'intérêts du gel BCE (sur stock amorti + OATi), Md€ courants. */
  gelBce: number
  /** Économie d'intérêts du financement primaire BCE, Md€ courants. */
  primaireBce: number
  /** Économie d'intérêts du circuit du Trésor, Md€ courants. */
  circuitTresor: number
  /** Réaffectation CADES comptée dans le solde (0 par défaut en norme Maastricht), Md€ courants. */
  cades: number
  /** Somme des leviers comptés (cades + gelBce + primaireBce + circuitTresor). */
  leviers: number
  /** Dépenses nouvelles primaires (montant positif, retranché). */
  depenses: number
  /** Frictions hors spread et fuite FBCF (bonification restante, montant positif, retranché). */
  frictions: number
  /** Charge d'intérêts brute de marché avant leviers monétaires, Md€ courants. */
  interetsMarche: number
  /** Charge d'intérêts nette payée (après leviers monétaires), Md€ courants. */
  interets: number
  /** Charge d'intérêts du scénario tendanciel, Md€ courants. */
  interetsTendanciel: number
  /** Surcoût (positif) ou économie (négatif) d'intérêts de marché vs tendanciel (dette + Engie + spread OAT). */
  deltaInteretsMarche: number
  /** Écart total de charge d'intérêts nette vs tendanciel (`interets − interetsTendanciel`). */
  deltaInteretsNet: number
  /** Taux OAT marginal du programme, %. */
  tauxOatPct: number
  /** Taux OAT marginal du tendanciel, %. */
  tauxOatTendancielPct: number
  /** Emplois directs du programme à pourvoir cette année, avant contrainte de main-d'œuvre. */
  emploisDirectsCrees: number
  /** Emplois directs pourvus par des chômeurs du métier. */
  emploisPourvusChomeurs: number
  /** Emplois induits par le multiplicateur, pourvus par des chômeurs. */
  emploisInduitsPourvusChomeurs: number
  /** Emplois directs pourvus par des travailleurs immigrés (stock). */
  travailleursImmigres: number
  /** Emplois directs non créés, faute de chômeur ni de nouvel arrivant (stock). */
  emploisNonCrees: number
  /** Migrants nets supplémentaires par rapport au scénario central de l'Insee (stock). */
  migrantsSupplementaires: number
  /** Solde migratoire supplémentaire de l'année. */
  soldeMigratoireSupplementaire: number
  /** Dépenses des nouveaux habitants (montant positif, retranché). */
  depensesNouveauxHabitants: number
  /** Recettes de la régularisation (à partir de 2028). */
  recettesRegularisation: number
  /** Effet total sur le solde (`solde_programme − solde_tendanciel`, hors principal rachat d'Engie qui passe en dette mais avec ses intérêts). */
  effet: number
}

/** Croissance réelle tendancielle prévue (Insee 27/11/2026 S53, Commission européenne 17/11/2026 S54), % : 2026 à 2029. */
export const CROISSANCE_PREVUE: Readonly<Record<number, number>> = {
  2026: hv('croissance2026'),
  2027: hv('croissance2027'),
  2028: hv('croissance2028'),
  2029: hv('croissance2029'),
}

/** Déflateur du PIB tendanciel prévu (Commission européenne automne 17/11/2026, S54), % : 2026 à 2028. */
export const DEFLATEUR_PREVU: Readonly<Record<number, number>> = {
  2026: hv('deflateur2026'),
  2027: hv('deflateur2027'),
  2028: hv('deflateur2028'),
}

/** Dépenses primaires tendancielles en % du PIB (Commission européenne S54 : 55,1 % en 2026, 54,6 % dès 2027). */
const DEPENSES_PRIMAIRES_SOCLE_PCT: Readonly<Record<number, number>> = {
  2026: 55.1,
}
const DEPENSES_PRIMAIRES_SOCLE_SUITE = 54.6

/** Charge d'intérêts tendancielle fixée en % du PIB pour 2026-2028 (Commission européenne S54) ; endogène dès 2029 (DSM 2025 / PFL 2026). */
const INTERETS_SOCLE_PCT: Readonly<Record<number, number>> = {
  2026: 2.6,
  2027: 3.0,
  2028: 3.3,
}

/** Taux marginal OAT 10 ans tendanciel (%) : 4,0 % (2026-2027), 3,8 % (2028), 3,7 % (2029), 3,6 % (2030-2035). */
export const TAUX_OAT_SOCLE_PCT: Readonly<Record<number, number>> = {
  2026: 4.0,
  2027: 4.0,
  2028: 3.8,
  2029: 3.7,
}
const TAUX_OAT_SOCLE_SUITE = 3.6

/** Hypothèses macroéconomiques et financières des trajectoires. */
export interface HypothesesMacro {
  /** Croissance réelle tendancielle des années prévues (2026-2029 par défaut). */
  croissancePrevuePct: Readonly<Record<number, number>>
  /** Croissance réelle tendancielle de moyen terme (à partir de 2030 par défaut, +1,05 %/an). */
  croissanceLongTermePct: number
  /** Déflateur du PIB des années prévues (2026-2028 par défaut). */
  deflateurPrevuPct?: Readonly<Record<number, number>>
  /** Déflateur du PIB de moyen terme (à partir de 2029 par défaut, 2,0 %/an cible BCE). */
  inflationPct: number
  /** Écart entre la croissance des dépenses primaires tendancielles et celle du PIB tendanciel, en point par an. */
  ecartDepensesPct: number
  tauxRecettesActivitePct: number
  /** PIB supplémentaire par an par euro de capital productif net accumulé (2 %/an appliqué aux 45 % d'ajout capacitaire). */
  rendementCapitalPct: number
  /** Baisse de la part importée de la demande du programme, en point, par point de PIB de capital des filières de biens échangeables. */
  substitutionImports: number
  /** Durée de montée en charge de l'investissement des filières, en années à partir de 2028 (10 par défaut, S19). */
  dureeMonteeInvestissement: number
  /** Sensibilité de la prime de risque OAT (0..2, 1,0 par défaut : Laubach S56 / Borgy et al. S57). */
  sensibiliteSpread: number
  /** Active l'atténuation conjoncturelle du multiplicateur entre 2029 et 2035 (vrai par défaut). */
  attenuationCycle?: boolean
  /** Active l'écrêtement de surchauffe FBCF au-delà de 1,2 % du PIB (vrai par défaut). */
  ecretementSurchauffeFbcf?: boolean
}

export const MACRO_PAR_DEFAUT: HypothesesMacro = {
  croissancePrevuePct: CROISSANCE_PREVUE,
  croissanceLongTermePct: hv('croissanceLongTerme'),
  deflateurPrevuPct: DEFLATEUR_PREVU,
  inflationPct: hv('inflation'),
  ecartDepensesPct: hv('ecartDepenses'),
  tauxRecettesActivitePct: hv('tauxRetourFiscalPib') * 100,
  rendementCapitalPct: hv('rendementCapital'),
  substitutionImports: hv('substitutionImports'),
  dureeMonteeInvestissement: hv('dureeMonteeInvestissement'),
  sensibiliteSpread: hv('sensibiliteSpread'),
  attenuationCycle: true,
  ecretementSurchauffeFbcf: true,
}

export const macroDepuisParams = (p: SimulationParams): HypothesesMacro => ({
  croissancePrevuePct: CROISSANCE_PREVUE,
  croissanceLongTermePct: p.croissanceLongTermePct,
  deflateurPrevuPct: DEFLATEUR_PREVU,
  inflationPct: p.inflationPct,
  ecartDepensesPct: p.ecartDepensesPct,
  tauxRecettesActivitePct: p.tauxRecettesActivitePct,
  rendementCapitalPct: p.rendementCapitalPct,
  substitutionImports: p.substitutionImports,
  dureeMonteeInvestissement: p.dureeMonteeInvestissement,
  sensibiliteSpread: p.sensibiliteSpread,
  attenuationCycle: true,
  ecretementSurchauffeFbcf: true,
})

export const mesuresDepuisParams = (p: SimulationParams): MesuresHorsMoteur => ({
  ecartPrixElectricite: p.ecartPrixElectricite,
  margeElectricite: p.margeElectricite,
  anneesEcartElectricite: p.anneesEcartElectricite,
  rachatEngie: p.rachatEngie,
})

/** Croissance réelle du PIB tendanciel une année donnée, %. */
export function croissanceTendanciellePct(annee: number, m: HypothesesMacro = MACRO_PAR_DEFAUT): number {
  return m.croissancePrevuePct[annee] ?? m.croissanceLongTermePct
}

/** Déflateur du PIB tendanciel une année donnée, %. */
export function deflateurTendancielPct(annee: number, m: HypothesesMacro = MACRO_PAR_DEFAUT): number {
  return m.deflateurPrevuPct?.[annee] ?? m.inflationPct
}

/** Taux OAT 10 ans marginal du scénario tendanciel pour une année donnée, %. */
export function tauxOatSocleAnneePct(annee: number): number {
  return TAUX_OAT_SOCLE_PCT[annee] ?? TAUX_OAT_SOCLE_SUITE
}

/**
 * Stock de titres publics français détenus par l'Eurosystème (PSPP + PEPP), amorti linéairement
 * en euros nominaux au rythme des tombées annuelles non réinvesties : S_t = max(0 ; 597 − 60 × (t − 2026)).
 */
export function stockBceAnnee(annee: number): number {
  return Math.max(0, hv('stockBce') - hv('tombeesAnnuellesBce') * Math.max(0, annee - 2026))
}

/**
 * Coefficient conjoncturel du multiplicateur keynésien : plein en bas de cycle (2026-2028 : récession technique T3 2026,
 * TUC 81,5 %, épargne 17,9 %), puis décroissant linéairement jusqu'à −25 % en 2035 à mesure que l'écart de production se referme.
 */
export function facteurCycleAnnee(annee: number, actif = true): number {
  if (!actif || annee <= 2028) return 1
  const maxAtten = hv('attenuationCycleMax') / 100
  return 1 - maxAtten * Math.min(1, (annee - 2028) / (2035 - 2028))
}

/**
 * Spread souverain OAT 10 ans symétrique (points de %, ex. 0,35 = +35 pdb) calibré sur Laubach (2009, S56)
 * et Borgy et al. (2011, S57) :
 * - 2,5 bps/pt de dette (4,0 bps/pt au-delà de 130 %, sans discontinuité) ;
 * - 18 bps/pt de déficit ;
 * - Canal 1 (symétrique) : déficit primaire > +0,8 pt (+35 bps/pt, plafond +45 bps) ;
 * - Canal 2 (à traités constants / conflit juridique UE non résolu) : jusqu'à +35 bps (0 en Rupture et 100 %) ;
 * - Atténuation symétrique partMarchePrive = 0,60 lorsque les planchers obligatoires Trésor (Palier D) sont à 100 %.
 */
export function spreadOatAnnuelPct(
  detteLagPct: number,
  detteBaseLagPct: number,
  deficitLagPct: number,
  deficitBaseLagPct: number,
  deficitPrimLagPct: number,
  deficitPrimBaseLagPct: number,
  conflitUeNonResolu: boolean,
  circuitTresorPct: number,
  sensibiliteSpread: number,
): number {
  if (sensibiliteSpread === 0) return 0
  const seuil = hv('seuilDetteSpread')
  const effetDette =
    hv('spreadParPointDette') * (detteLagPct - detteBaseLagPct) +
    hv('spreadSurprime130') * (Math.max(0, detteLagPct - seuil) - Math.max(0, detteBaseLagPct - seuil))
  const effetDeficit = hv('spreadParPointDeficit') * (deficitLagPct - deficitBaseLagPct)
  const deltaDefPrim = deficitPrimLagPct - deficitPrimBaseLagPct
  const chocBudgetaire = Math.min(
    hv('plafondChocDeficitPrimaire'),
    hv('penteChocDeficitPrimaire') * Math.max(0, deltaDefPrim - hv('seuilChocDeficitPrimaire')),
  )
  let chocUe = 0
  if (conflitUeNonResolu) {
    const ratio = Math.min(
      1,
      Math.max(
        hv('plancherRatioConflit'),
        (deficitLagPct - hv('seuilBasDeficitConflit')) /
          (hv('seuilHautDeficitConflit') - hv('seuilBasDeficitConflit')),
      ),
    )
    chocUe = hv('spreadConflitUe') * ratio
  }
  const brut = Math.min(
    hv('spreadMax'),
    Math.max(hv('spreadMin'), effetDette + effetDeficit + chocBudgetaire + chocUe),
  )
  const partMarchePrive = 1 - (1 - hv('partMarchePriveTresorComplet')) * (circuitTresorPct / 100)
  const res = sensibiliteSpread * brut * partMarchePrive
  return res === 0 ? 0 : res
}

/** Taux marginal d'émission OAT 10 ans (%) avec plancher prudentiel à 1,0 %. */
export function tauxOatAnnuelPct(tauxBasePct: number, spreadPct: number): number {
  return Math.max(hv('tauxOatPlancher'), tauxBasePct + spreadPct)
}

/** Montants du programme pour un horizon, en Md€ 2027, tirés du moteur. */
export interface ComposantesProgramme {
  /** Prélèvements nouveaux : recettes An 1 + recettes d'année pleine. */
  prelevements: number
  /** Surcroît de PIB des filières avant ajustement FBCF/cycle : investissement réalisé × montée en charge × multiplicateur. */
  pibFilieres: number
  /** Investissement réalisé des filières de l'année (base du capital accumulé). */
  investissement: number
  /** Part de cet investissement réalisée par les filières de biens échangeables (base du report de la demande). */
  investissementSubstitution: number
  /** Surcroît de PIB des dépenses courantes : retours courants ÷ taux de retour fiscal (0,47). */
  pibDepensesCourantes: number
  /** Perte de PIB due aux prélèvements : effet récessif ÷ taux de retour fiscal (0,47). */
  pibRecessif: number
  coutsEvites: number
  /** Réaffectation CADES comptée dans le solde (ventilée côté recettes publiques ; 0 par défaut). */
  cades: number
  /** Gain du financement primaire BCE à 0 % (euros 2027). */
  primaireBce: number
  /** Gain du circuit du Trésor (euros 2027). */
  circuitTresor: number
  /** Part d'activation du financement primaire BCE (0..100), pour le spread institutionnel. */
  primaireBcePct: number
  /** Part d'activation du circuit du Trésor (0..100), pour l'atténuation du spread. */
  circuitTresorPct: number
  /** Multiplicateur du scénario (sert au partage emplois directs / induits hors module contrainte). */
  multiplicateur: number
  depenses: number
  /** Dont part de l'État dans l'investissement des filières ajoutée en année pleine (suit le rythme de l'investissement). */
  depensesInvestissement: number
  /** Frictions hors spread et fuite FBCF (bonification restante uniquement ; spread dans charge d'intérêts, fuite FBCF dans pibFilieres). */
  frictions: number
  /** Dont bonification des prêts du pôle public bancaire (suit le rythme de l'investissement). */
  bonification: number
  /** Solde calculé par le moteur statique, pour mémoire. */
  soldeMoteur: number
  /** Emplois d'année pleine réalisés de chaque filière (identifiant de filière), avec la part des prêts empruntée. */
  emploisParFiliere: Readonly<Record<string, number>>
}

export const COMPOSANTES_NULLES: ComposantesProgramme = {
  prelevements: 0,
  pibFilieres: 0,
  investissement: 0,
  investissementSubstitution: 0,
  pibDepensesCourantes: 0,
  pibRecessif: 0,
  coutsEvites: 0,
  cades: 0,
  primaireBce: 0,
  circuitTresor: 0,
  primaireBcePct: 0,
  circuitTresorPct: 0,
  multiplicateur: hv('multiplicateurRef'),
  depenses: 0,
  depensesInvestissement: 0,
  frictions: 0,
  bonification: 0,
  soldeMoteur: 0,
  emploisParFiliere: {},
}

/** Filières dont le capital peut remplacer des importations (garde-fou automatique du report de la demande). */
export const FILIERES_SUBSTITUTION: ReadonlySet<string> = new Set(
  Object.entries(SUBSTITUTION_IMPORTS).filter(([, s]) => s.retenue).map(([id]) => id),
)

/**
 * Montants du programme tirés du moteur statique.
 * `partPrets` (0 à 1) : part des prêts du pôle public bancaire effectivement empruntée.
 * Aucune fuite FBCF ni spread forfaitaire n'est mis dans `frictions` : ils sont traités exactement dans la trajectoire
 * (ratio FBCF 32,3 % sur `deltaPibFilieres` et bloc dynamique d'intérêts/spreads OAT), sans double compte.
 */
export function composantesProgramme(
  r: ResultatSimulation,
  multiplicateur: number,
  partPrets?: number,
  leviersPct?: { primaireBcePct: number; circuitTresorPct: number },
): ComposantesProgramme {
  const k = hv('tauxRetourFiscalPib')
  const xMoteur = r.agregat.totalBanque > 0 ? r.banqueRealisee / r.agregat.totalBanque : 1
  const x = Math.min(1, Math.max(0, partPrets ?? xMoteur))
  const realise = (d: (typeof r.agregat.details)[number]) => d.invest - (1 - x) * d.banque
  const ratioReal = (d: (typeof r.agregat.details)[number]) => (d.invest > 0 ? realise(d) / d.invest : 1)
  const somme = (f: (d: (typeof r.agregat.details)[number]) => number, filtre: (id: string) => boolean = () => true) =>
    r.agregat.details.filter((d) => filtre(d.id)).reduce((s, d) => s + f(d), 0)

  const investissement = somme(realise)
  const investSubstitution = somme(realise, (id) => FILIERES_SUBSTITUTION.has(id))
  const partBudgetaire = r.coutsEvitesBruts > 0 ? r.coutsEvites / r.coutsEvitesBruts : 0
  const coutsEvites = somme((d) => d.evites * ratioReal(d)) * r.roiScale * partBudgetaire
  const bonification = xMoteur > 0 ? r.frictions.bonification * (x / xMoteur) : 0

  const primRef = hv('primaireBcePalierD') * (r.horizon === 'anneePleine' ? 1 : hv('leviersAn1Ratio'))
  const planchRef = hv('tresorPlanchersPalierD') * (r.horizon === 'anneePleine' ? 1 : hv('leviersAn1Ratio'))
  const primaireBcePct = leviersPct?.primaireBcePct ?? (primRef > 0 ? (r.leviers.primairePalierD / primRef) * 100 : 0)
  const circuitTresorPct = leviersPct?.circuitTresorPct ?? (planchRef > 0 ? (r.leviers.planchersPalierD / planchRef) * 100 : 0)

  return {
    prelevements: r.recettesAn1 + r.recettesAP,
    pibFilieres: investissement * r.roiScale * multiplicateur,
    investissement: investissement * r.roiScale,
    investissementSubstitution: investSubstitution * r.roiScale,
    pibDepensesCourantes: r.retoursCourants / k,
    pibRecessif: r.effetRecessif / k,
    coutsEvites,
    cades: r.leviers.cadesComptee,
    primaireBce: r.leviers.primaire,
    circuitTresor: r.leviers.tresor,
    primaireBcePct,
    circuitTresorPct,
    multiplicateur,
    depenses: r.depenses.total,
    depensesInvestissement: r.depenses.ajoutEtat,
    frictions: bonification,
    bonification,
    soldeMoteur: r.solde,
    emploisParFiliere: Object.fromEntries(r.agregat.details.map((d) => [d.id, d.emplois * ratioReal(d)])),
  }
}

/** Année pleine de référence du programme. */
export const ANNEE_PLEINE = 2030

/** Montée en charge : 0 en 2026, An 1 en 2027, interpolation linéaire, puis année pleine à partir de 2030. */
export function effetProgramme(annee: number, effetAn1: number, effetAP: number): number {
  if (annee < ANNEE_EUROS) return 0
  if (annee === ANNEE_EUROS) return effetAn1
  if (annee >= ANNEE_PLEINE) return effetAP
  return effetAn1 + ((effetAP - effetAn1) * (annee - ANNEE_EUROS)) / (ANNEE_PLEINE - ANNEE_EUROS)
}

/**
 * Rythme des flux liés à l'investissement des filières : 0 en 2026 et 2027, puis année pleine × min(1, (année − 2027) / D)
 * à partir de 2028, D étant la durée de montée en charge (années).
 */
export function rythmeInvestissement(annee: number, effetAP: number, duree: number): number {
  if (annee <= ANNEE_EUROS) return 0
  return effetAP * Math.min(1, (annee - ANNEE_EUROS) / Math.max(1, duree))
}

/** PIB tendanciel en valeur (Md€ courants) : PIB 2025 porté par la croissance réelle et le déflateur de chaque année. */
export function pibTendanciel(annee: number, m: HypothesesMacro = MACRO_PAR_DEFAUT): number {
  let pib = hv('pib2025')
  for (let a = ANNEE_DEPART + 1; a <= annee; a++) {
    pib *= (1 + croissanceTendanciellePct(a, m) / 100) * (1 + deflateurTendancielPct(a, m) / 100)
  }
  return pib
}

interface SocleAnnuel {
  annee: number
  pib0: number
  deflateur0: number
  inflPct0: number
  recettes0: number
  depenses0: number
  depensesPrimaires0: number
  interets0: number
  solde0: number
  deficitPct0: number
  deficitPrimPct0: number
  dette0: number
  dettePct0: number
  tauxOat0: number
  tauxApparent0: number
}

/**
 * Calcule le socle tendanciel exact 2026-2035 (Commission européenne automne 17/11/2026 S54 + Insee 27/11/2026 S53 + DSM 2025 S58) :
 * - 2026 : recettes 52,2 %, dépenses primaires 55,1 %, intérêts 2,6 % → déficit 5,5 %, dette 119,2 %, OAT 4,0 % ;
 * - 2027 : primaires 54,6 %, intérêts 3,0 % → déficit 5,4 %, dette 122,1 %, OAT 4,0 % ;
 * - 2028 : primaires 54,6 %, intérêts 3,3 % → déficit 5,7 %, dette 123,2 %, OAT 3,8 % ;
 * - 2029-2035 : primaires 54,6 %, déflateur 2,0 % (cible BCE), intérêts endogènes par renouvellement AFT (μ = 0,118)
 *   au taux OAT de marché → déficit 6,12 % (2030), 6,47 % (2032), 6,93 % (2035) et dette 133,0 % (2032), 141,2 % (2035).
 */
function calculerSocleTendanciel(m: HypothesesMacro): SocleAnnuel[] {
  const tauxRecettes = hv('tauxRecettesPubliques') / 100
  const facteurEcart = 1 + m.ecartDepensesPct / 100
  const dette2026Pct = hv('dette2026Pct')
  const mu = hv('muRenouvellement')

  const out: SocleAnnuel[] = []
  let dettePrec = 0
  let deflateur = 1.0

  for (let idx = 0; idx < ANNEES.length; idx++) {
    const annee = ANNEES[idx]
    const inflPct0 = deflateurTendancielPct(annee, m)
    if (idx > 0) deflateur *= 1 + inflPct0 / 100
    const pib0 = pibTendanciel(annee, m)
    const recettes0 = tauxRecettes * pib0
    const depPrimPct = DEPENSES_PRIMAIRES_SOCLE_PCT[annee] ?? DEPENSES_PRIMAIRES_SOCLE_SUITE
    const depensesPrimaires0 = (depPrimPct / 100) * pib0 * Math.pow(facteurEcart, annee - 2026)
    const tauxOat0 = tauxOatSocleAnneePct(annee)
    const interetsFixesPct = INTERETS_SOCLE_PCT[annee]
    let interets0: number
    if (interetsFixesPct !== undefined) {
      interets0 = (interetsFixesPct / 100) * pib0
    } else {
      const prev = out[idx - 1]
      const prev2 = idx >= 2 ? out[idx - 2] : prev
      const partAncienne =
        dettePrec > 0 ? Math.min(1, Math.max(0, ((1 - mu) * prev2.dette0) / dettePrec)) : 0
      const tauxApparentCourant =
        partAncienne * prev.tauxApparent0 + (1 - partAncienne) * tauxOat0
      interets0 = (tauxApparentCourant / 100) * dettePrec
    }
    const depenses0 = depensesPrimaires0 + interets0
    const solde0 = recettes0 - depenses0
    const dette0 = idx === 0 ? (dette2026Pct / 100) * pib0 : dettePrec - solde0
    const tauxApparent0 = idx === 0 ? hv('tauxApparent2026') : dettePrec > 0 ? (interets0 / dettePrec) * 100 : hv('tauxApparent2026')

    out.push({
      annee,
      pib0,
      deflateur0: deflateur,
      inflPct0,
      recettes0,
      depenses0,
      depensesPrimaires0,
      interets0,
      solde0,
      deficitPct0: (-solde0 / pib0) * 100,
      deficitPrimPct0: ((depensesPrimaires0 - recettes0) / pib0) * 100,
      dette0,
      dettePct0: (dette0 / pib0) * 100,
      tauxOat0,
      tauxApparent0,
    })
    dettePrec = dette0
  }
  return out
}

export interface ResultatTrajectoire {
  points: PointTrajectoire[]
  effets: EffetAnnuel[]
}

export function calculerTrajectoire(
  an1: ComposantesProgramme,
  ap: ComposantesProgramme,
  gelPct: number,
  m: HypothesesMacro = MACRO_PAR_DEFAUT,
  mesures: MesuresHorsMoteur = MESURES_NULLES,
  mainOeuvre: ParamsMainOeuvre | null = null,
): ResultatTrajectoire {
  const tauxInduit = m.tauxRecettesActivitePct / 100
  const rendement = m.rendementCapitalPct / 100
  const partProductive = hv('partAjoutCapaciteProductive') / 100
  const partImporteeDemande = hv('partImporteeDemande') / 100
  const partImporteeFbcf = hv('partImporteeFbcf') / 100
  const partImporteeMin = hv('partImporteeMin') / 100
  const seuilSurchauffeFbcf = hv('seuilSurchauffeFbcfPct') / 100
  const retentionSurchauffeFbcf = hv('retentionSurchauffeFbcf') / 100
  const mu = hv('muRenouvellement')
  const stockBce2026 = hv('stockBce')
  const gelBaseNominal = hv('gelBceBase2026Nominal')
  const popActiveDepart = hv('populationActive')
  const chomeursDepart = (hv('tauxChomage2026') / 100) * popActiveDepart
  const thetaMig = hv('elasticitePibMigration')
  const lissageMig = hv('lissageMigration')
  const cycleActif = m.attenuationCycle ?? true
  const ecretementFbcfActif = m.ecretementSurchauffeFbcf ?? true
  const programmeActif = an1.depenses > 0 || ap.depenses > 0 || an1.prelevements > 0 || ap.prelevements > 0 || ap.investissement > 0
  const conflitUeNonResolu = programmeActif && gelPct === 0 && ap.primaireBcePct === 0 && ap.circuitTresorPct === 0

  const socle = calculerSocleTendanciel(m)
  const s2027 = socle.find((x) => x.annee === ANNEE_EUROS)!
  const pibRef = s2027.pib0
  const points: PointTrajectoire[] = []
  const effets: EffetAnnuel[] = []

  let pibPrec = hv('pib2025')
  let dettePrec = socle[0].dette0
  let dettePctPrec = socle[0].dettePct0
  let deficitPctPrec = socle[0].deficitPct0
  let deficitPrimPctPrec = socle[0].deficitPrimPct0
  let deltaTauxApparent = 0
  let capital2027 = 0
  let capitalSubstitution2027 = 0
  let migrantsPrec = 0
  let deltaPopActiveMigLisse = 0

  for (let idx = 0; idx < ANNEES.length; idx++) {
    const annee = ANNEES[idx]
    const s = socle[idx]
    const sPrev = idx > 0 ? socle[idx - 1] : s
    const prix = s.deflateur0 / s2027.deflateur0
    const cyc = facteurCycleAnnee(annee, cycleActif)
    const montant = (f: (c: ComposantesProgramme) => number) => effetProgramme(annee, f(an1), f(ap)) * prix
    const montantInvest = (f: (c: ComposantesProgramme) => number) => rythmeInvestissement(annee, f(ap), m.dureeMonteeInvestissement) * prix
    const rythme = rythmeInvestissement(annee, 1, m.dureeMonteeInvestissement)

    // Main-d'œuvre : soit marché du travail contraint par métiers (+ immigration et régularisation),
    // soit offre de travail élastique (emplois des filières pourvus sans goulot ni flux migratoires supplémentaires).
    let bilan = BILAN_NUL
    if (mainOeuvre) {
      bilan = bilanMainOeuvre(ap.emploisParFiliere, rythme, mainOeuvre)
    } else if (rythme > 0) {
      const totalEmplois = Object.values(ap.emploisParFiliere).reduce((sum, v) => sum + v, 0) * rythme
      if (totalEmplois > 0) {
        const directShare = partDirecteEmplois(ap.multiplicateur)
        bilan = {
          emploisDirectsCrees: totalEmplois * directShare,
          emploisPourvusChomeurs: totalEmplois * directShare,
          emploisInduitsPourvusChomeurs: totalEmplois * (1 - directShare),
          travailleursImmigres: 0,
          emploisNonCrees: 0,
          migrantsSupplementaires: 0,
          partNonRealisee: 0,
        }
      }
    }
    const realisee = 1 - bilan.partNonRealisee

    // Surcroît de PIB : FBCF ajustée du contenu en importations Insee T13 (32,3 % vs 22,0 %), cycle conjoncturel
    // et écrêtement surchauffe capacité/équipements au-delà de 1,2 % du PIB (rétention 68 %).
    const pib0 = s.pib0
    const deltaPibFilieresBrut = montantInvest((c) => c.pibFilieres) * cyc * FACTEUR_FBCF_IMPORT * realisee
    const seuilFbcfMd = seuilSurchauffeFbcf * pib0
    const deltaPibFilieres =
      ecretementFbcfActif && deltaPibFilieresBrut > seuilFbcfMd
        ? seuilFbcfMd + retentionSurchauffeFbcf * (deltaPibFilieresBrut - seuilFbcfMd)
        : deltaPibFilieresBrut
    const deltaPibDepensesCourantes = montant((c) => c.pibDepensesCourantes) * cyc
    const deltaPibRecessif = montant((c) => c.pibRecessif)
    const capital = capital2027 * prix
    const capitalSubstitution = capitalSubstitution2027 * prix

    // Report de la demande : part importée initiale pondérée entre 32,3 % (FBCF, S37) et 22,0 % (demande courante, S18).
    const demPosFilieres = Math.max(0, deltaPibFilieres)
    const demPosCourantes = Math.max(0, deltaPibDepensesCourantes)
    const demPosTotale = demPosFilieres + demPosCourantes
    const partImporteeDepart =
      demPosTotale > 0
        ? (demPosFilieres * partImporteeFbcf + demPosCourantes * partImporteeDemande) / demPosTotale
        : partImporteeDemande

    const partVisee = partImporteeDepart - m.substitutionImports * (capitalSubstitution / pib0)
    const partImportee = Math.max(partImporteeMin, partVisee)
    const facteurSubstitution = (1 - partImportee) / (1 - partImporteeDepart)
    const substitutionBrute = (facteurSubstitution - 1) * (deltaPibFilieres + deltaPibDepensesCourantes + deltaPibRecessif)
    // Rendement net appliqué uniquement à la part d'ajout net de capacité productive (45 %, Pisani-Ferry & Mahfouz S17 / DG Trésor S35).
    const offreBrute = rendement * partProductive * capital
    const lesDeux = offreBrute > 0 && substitutionBrute > 0
    const gainEcarte = !lesDeux ? null : offreBrute >= substitutionBrute ? 'substitution' : 'offre'
    const deltaPibOffre = gainEcarte === 'offre' ? 0 : offreBrute
    const deltaPibSubstitution = gainEcarte === 'substitution' ? 0 : substitutionBrute

    // Électricité à prix régulé
    const elec = effetElectricite(annee, mesures, prix)
    const deltaPibElectricite = elec.deltaPib

    // Canal offre migratoire (Ortega & Peri S62 / FMI Jaumotte et al. S62 / d'Albis et al. S63) :
    // élasticité θ_mig = 0,95 appliquée à l'expansion nette de la population active (lissage rapide 0,85).
    const deltaPopActiveMigCible = bilan.travailleursImmigres / popActiveDepart
    deltaPopActiveMigLisse =
      (1 - lissageMig) * deltaPopActiveMigLisse + lissageMig * deltaPopActiveMigCible
    const deltaPibMigration = thetaMig * deltaPopActiveMigLisse * pib0

    const deltaPib =
      deltaPibFilieres +
      deltaPibDepensesCourantes +
      deltaPibRecessif +
      deltaPibOffre +
      deltaPibSubstitution +
      deltaPibElectricite +
      deltaPibMigration
    const pib = pib0 + deltaPib

    // Recettes & dépenses primaires du programme
    const prelevements = (effetProgramme(annee, an1.prelevements, ap.prelevements) / pibRef) * pib
    const recettesInduites = tauxInduit * deltaPib
    const coutsEvites = montantInvest((c) => c.coutsEvites) * realisee
    const cades = montant((c) => c.cades)
    const depenses = montant((c) => c.depenses - c.depensesInvestissement) + montantInvest((c) => c.depensesInvestissement)
    const frictions = montant((c) => c.frictions - c.bonification) + montantInvest((c) => c.bonification)
    const depensesHabitants = mainOeuvre ? depensesNouveauxHabitants(bilan.migrantsSupplementaires, pib0) : 0
    const recettesRegul = mainOeuvre && annee > ANNEE_EUROS ? recettesRegularisation(mainOeuvre.effectifRegularisation, pib0) : 0

    // Leviers monétaires (économies d'intérêts) avec amortissement linéaire nominal du stock BCE (non indexé sur l'inflation)
    const sBce = stockBceAnnee(annee)
    const rampeGel = effetProgramme(annee, 0, 1)
    const gelBce = rampeGel * gelBaseNominal * (sBce / stockBce2026) * (gelPct / 100)
    const primaireBce = montant((c) => c.primaireBce)
    const circuitTresor = montant((c) => c.circuitTresor)
    const leviersInterets = gelBce + primaireBce + circuitTresor
    const leviers = cades + leviersInterets

    const rachatEngie = mesures.rachatEngie && annee === ANNEE_RACHAT_ENGIE ? COUT_RACHAT_ENGIE : 0

    const recettesTotal = s.recettes0 + prelevements + recettesInduites + elec.soldeDirect + recettesRegul + cades
    const depensesPrimairesTotal = s.depensesPrimaires0 + depenses + depensesHabitants + frictions - coutsEvites

    // Bloc dynamique d'intérêts au taux marginal OAT et spreads souverains symétriques (Laubach S56 / Borgy et al. S57)
    let interetsMarche: number
    let interets: number
    let tauxOatPct: number
    let tauxApparentPct: number
    let dette: number

    if (annee === 2026) {
      interetsMarche = s.interets0
      interets = s.interets0
      tauxOatPct = s.tauxOat0
      tauxApparentPct = s.tauxApparent0
      dette = s.dette0
    } else {
      const spreadSouverain = spreadOatAnnuelPct(
        dettePctPrec,
        sPrev.dettePct0,
        deficitPctPrec,
        sPrev.deficitPct0,
        deficitPrimPctPrec,
        sPrev.deficitPrimPct0,
        conflitUeNonResolu,
        ap.circuitTresorPct,
        m.sensibiliteSpread,
      )
      tauxOatPct = tauxOatAnnuelPct(s.tauxOat0, spreadSouverain)
      deltaTauxApparent = (1 - mu) * deltaTauxApparent + mu * spreadSouverain

      // Écart de dette cumulé + demi-année d'intérêt sur les rachats de titres financiers (Engie) au taux marginal OAT
      const ecartDetteBase = dettePrec - sPrev.dette0 + 0.5 * rachatEngie
      interetsMarche = Math.max(
        0,
        s.interets0 + (tauxOatPct / 100) * ecartDetteBase + (deltaTauxApparent / 100) * sPrev.dette0,
      )
      interets = Math.max(0, interetsMarche - leviersInterets)
      tauxApparentPct = dettePrec > 0 ? (interets / dettePrec) * 100 : hv('tauxApparent2026')

      const solde = recettesTotal - (depensesPrimairesTotal + interets)
      dette = dettePrec - solde + rachatEngie
    }

    const depensesTotal = depensesPrimairesTotal + interets
    const solde = recettesTotal - depensesTotal
    const deltaInteretsMarche = interetsMarche - s.interets0
    const deltaInteretsNet = interets - s.interets0
    const effet = solde - s.solde0

    const horsBce = annee >= 2027 ? ((dette - sBce * (gelPct / 100)) / pib) * 100 : null
    const chomeurs = Math.max(0, chomeursDepart - bilan.emploisPourvusChomeurs - bilan.emploisInduitsPourvusChomeurs)
    const popActive = popActiveDepart + bilan.travailleursImmigres
    const tauxChomagePct = (chomeurs / popActive) * 100
    const dettePct = (dette / pib) * 100
    const deficitPct = (-solde / pib) * 100
    const deficitPrimPct = ((depensesPrimairesTotal - recettesTotal) / pib) * 100

    points.push({
      annee,
      pib,
      croissanceReellePct: (pib / pibPrec / (1 + s.inflPct0 / 100) - 1) * 100,
      recettes: recettesTotal,
      recettesPct: (recettesTotal / pib) * 100,
      depenses: depensesTotal,
      depensesPct: (depensesTotal / pib) * 100,
      chargeInterets: interets,
      chargeInteretsPct: (interets / pib) * 100,
      tauxOatPct,
      tauxApparentPct,
      stockBce: sBce,
      solde,
      soldePct: (solde / pib) * 100,
      dette,
      dettePct,
      detteHorsBcePct: horsBce,
      tauxChomagePct,
    })

    effets.push({
      annee,
      facteurCycle: cyc,
      deltaPib,
      deltaPibFilieres,
      deltaPibDepensesCourantes,
      deltaPibRecessif,
      deltaPibOffre,
      deltaPibSubstitution,
      deltaPibElectricite,
      deltaPibMigration,
      electriciteMinorationVnu: elec.minorationVnu,
      electriciteGainMwh: elec.gainParMwh,
      electriciteBaisseFacture: elec.baisseFacture,
      electriciteDirect: elec.soldeDirect,
      electriciteIs: elec.impotSocietes,
      electriciteDividende: elec.dividende,
      electriciteTva: elec.tva,
      rachatEngie,
      capital,
      capitalSubstitution,
      partImporteeDepartPct: partImporteeDepart * 100,
      partImporteePct: partImportee * 100,
      plancherAtteint: partVisee < partImporteeMin,
      gainEcarte,
      prelevements,
      recettesInduites,
      coutsEvites,
      stockBce: sBce,
      gelBce,
      primaireBce,
      circuitTresor,
      cades,
      leviers,
      depenses,
      frictions,
      interetsMarche,
      interets,
      interetsTendanciel: s.interets0,
      deltaInteretsMarche,
      deltaInteretsNet,
      tauxOatPct,
      tauxOatTendancielPct: s.tauxOat0,
      emploisDirectsCrees: bilan.emploisDirectsCrees,
      emploisPourvusChomeurs: bilan.emploisPourvusChomeurs,
      emploisInduitsPourvusChomeurs: bilan.emploisInduitsPourvusChomeurs,
      travailleursImmigres: bilan.travailleursImmigres,
      emploisNonCrees: bilan.emploisNonCrees,
      migrantsSupplementaires: bilan.migrantsSupplementaires,
      soldeMigratoireSupplementaire: bilan.migrantsSupplementaires - migrantsPrec,
      depensesNouveauxHabitants: depensesHabitants,
      recettesRegularisation: recettesRegul,
      effet,
    })

    migrantsPrec = bilan.migrantsSupplementaires
    pibPrec = pib
    dettePrec = dette
    dettePctPrec = dettePct
    deficitPctPrec = deficitPct
    deficitPrimPctPrec = deficitPrimPct
    capital2027 += rythmeInvestissement(annee, ap.investissement, m.dureeMonteeInvestissement) * realisee
    capitalSubstitution2027 += rythmeInvestissement(annee, ap.investissementSubstitution, m.dureeMonteeInvestissement) * realisee
  }
  return { points, effets }
}

export interface Trajectoires {
  programme: PointTrajectoire[]
  tendanciel: PointTrajectoire[]
  /** Décomposition de l'effet du programme sur le solde, par année (Md€ courants). */
  effets: EffetAnnuel[]
  /** Montants du moteur en An 1 et en année pleine (euros 2027). */
  composantesAn1: ComposantesProgramme
  composantesAP: ComposantesProgramme
}

/** Trajectoires avec le même jeu de curseurs ; montants An 1 et année pleine calculés par le moteur. */
export function trajectoiresPourParams(
  params: SimulationParams,
  options: ModelOptions = OPTIONS_PAR_DEFAUT,
): Trajectoires {
  const partPrets = params.partPretsUtilisesPct / 100
  const leviersPct = { primaireBcePct: params.primaireBcePct, circuitTresorPct: params.circuitTresorPct }
  const composantesAn1 = composantesProgramme(simuler({ ...params, horizon: 'an1' }, options), params.multiplicateur, partPrets, leviersPct)
  const composantesAP = composantesProgramme(simuler({ ...params, horizon: 'anneePleine' }, options), params.multiplicateur, partPrets, leviersPct)
  const m = macroDepuisParams(params)
  const mo = params.modulesMainOeuvreActifs ? mainOeuvreDepuisParams(params) : null
  const programme = calculerTrajectoire(composantesAn1, composantesAP, params.gelBcePct, m, mesuresDepuisParams(params), mo)
  const tendanciel = calculerTrajectoire(COMPOSANTES_NULLES, COMPOSANTES_NULLES, 0, m)
  return { programme: programme.points, tendanciel: tendanciel.points, effets: programme.effets, composantesAn1, composantesAP }
}

export interface AmeliorationDeficit {
  annee: number
  /** Déficit tendanciel, en % du PIB (valeur positive si déficit). */
  deficitTendanciel: number
  /** Déficit avec le programme, en % du PIB (valeur positive si déficit). */
  deficitProgramme: number
  /** Effet du programme sur le solde, Md€ courants. */
  effet: number
  /** Amélioration du solde en points de PIB (solde % avec programme − solde % tendanciel). */
  pointsPib: number
  /** Vrai si le programme supprime le déficit. */
  suffisant: boolean
}

/** Amélioration du déficit une année donnée (2030 par défaut : année pleine du programme, hors investissement des filières). */
export function ameliorationDeficit(t: Trajectoires, annee = 2030): AmeliorationDeficit {
  const prog = t.programme.find((p) => p.annee === annee)!
  const tend = t.tendanciel.find((p) => p.annee === annee)!
  return {
    annee,
    deficitTendanciel: -tend.soldePct,
    deficitProgramme: -prog.soldePct,
    effet: prog.solde - tend.solde,
    pointsPib: prog.soldePct - tend.soldePct,
    suffisant: prog.soldePct >= 0,
  }
}
