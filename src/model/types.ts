import type { Filiere } from '../data/filieres'

export type Horizon = 'an1' | 'anneePleine'

export interface SimulationParams {
  horizon: Horizon
  /** Même percentile appliqué à chaque filière, 10..90. */
  percentile: number
  /** 0,80..1,80 */
  multiplicateur: number
  /** 0..100, sans effet en An 1. */
  recettesAnneePleinePct: number
  /** 55..100 */
  recouvrementPct: number
  /** 0..0,7 : multiplicateur récessif des prélèvements nouveaux. */
  multiplicateurPrelevements: number
  /** 0..100 : part des coûts évités qui est une recette budgétaire. */
  partBudgetaireCoutsEvitesPct: number
  /** 0..40 : retours sur dépenses courantes (année pleine). */
  retoursCourantsBase: number
  gelBcePct: number
  cadesPct: number
  /** Palier D : achat primaire BCE à 0 % (5,5 Md€, art. 123 TFUE ; 0 % en Médian, 100 % en Rupture et 100 %). */
  primaireBcePct: number
  /** Palier B : soutien BCE marché secondaire / TPI (1,0 Md€ ; 15 % en Médian, 100 % en Rupture et 100 %). */
  bceSecondairePct: number
  /** Palier B : fléchage incitatif épargne / assurance-vie vers les OAT (3,5 Md€, compatible art. 63 TFUE ; 20 % en Médian, 100 % en Rupture et 100 %). */
  flechageEpargnePct: number
  /** Palier D : planchers obligatoires de bons du Trésor (5,0 Md€, art. 63 TFUE ; 0 % en Médian, 100 % en Rupture et 100 %). */
  circuitTresorPct: number
  cadesCompteDansSolde: boolean
  /** −1..3 : croissance réelle tendancielle du PIB sans le programme à moyen terme (2030-2035, %/an), trajectoires seulement ; 2026-2029 suivent le socle. */
  croissanceLongTermePct: number
  /** 0..4 : inflation, hausse du déflateur du PIB dès 2029 (%/an), trajectoires seulement. */
  inflationPct: number
  /** −2..2 : écart entre la croissance des dépenses publiques et celle du PIB sans le programme (point/an), trajectoires seulement. */
  ecartDepensesPct: number
  /** 20..55 : recettes publiques par euro de PIB supplémentaire dû au programme (%), trajectoires seulement. */
  tauxRecettesActivitePct: number
  /** 0..20 : PIB supplémentaire par an par euro d'investissement des filières cumulé (%), trajectoires seulement. */
  rendementCapitalPct: number
  /** 0..2 : baisse de la part importée de la demande créée par le programme, en point, par point de PIB de capital des filières de biens échangeables, trajectoires seulement. */
  substitutionImports: number
  /** 0..8 : coût de bonification du pôle public bancaire (% des prêts du pôle), 0 par défaut. */
  tauxBonificationPct: number
  /** 0..100 : part des prêts du pôle public bancaire effectivement empruntée (%), trajectoires seulement. */
  partPretsUtilisesPct: number
  /** 10..30 : durée (années) de montée en charge de l'investissement des filières, nul en 2026-2027 puis linéaire à partir de 2028, trajectoires seulement. */
  dureeMonteeInvestissement: number
  /** 0..100 : écart entre le prix de marché tendanciel et le coût complet du nucléaire historique (€/MWh, euros 2027, indexé sur les prix), trajectoires seulement. */
  ecartPrixElectricite: number
  /** 0..25 : marge du monopole public au-dessus du coût complet (€/MWh, euros 2027), 16,5 par défaut ; elle reste à EDF, trajectoires seulement. */
  margeElectricite: number
  /** 1..8 : nombre d'années concernées par cet écart, à partir de 2028, trajectoires seulement. */
  anneesEcartElectricite: number
  /** Rachat en 2028 des actions d'Engie non détenues par l'État : accroît la dette, pas le déficit, trajectoires seulement. */
  rachatEngie: boolean
  /** 0..2 : multiplicateur de sensibilité de la prime de risque OAT (Borgy et al. 2011 / Laubach 2009), 1,0 par défaut. */
  sensibiliteSpread: number
  /** Active les contraintes de main-d'œuvre par métiers, les dépenses des nouveaux habitants et la régularisation ; décocher = offre de travail élastique. */
  modulesMainOeuvreActifs: boolean
  /** 10..50 : part des demandeurs d'emploi ABC de chaque groupe de métiers mobilisables pour les emplois créés (%), trajectoires seulement. */
  partChomeursMobilisablesPct: number
  /** 0..100 : part des emplois manquants pourvus par une nouvelle immigration de travail (%) ; le reste n'est pas créé, trajectoires seulement. */
  partEmploisManquantsImmigrationPct: number
  /** 0..700 000 : personnes régularisées à partir de 2028, trajectoires seulement. */
  effectifRegularisation: number
}

export interface ModelOptions {
  /** Jeu de filières alternatif (tests de non-régression). Par défaut : données actuelles. */
  filieres?: readonly Filiere[]
  /** Gain brut du gel BCE (Md€/an) alternatif, pour figer le modèle d'origine (22). */
  gelBceBrut?: number
  /** Taux de bonification alternatif (ratio, ex. 0,08), pour figer le modèle d'origine. Sinon : paramètre des curseurs. */
  tauxBonification?: number
  /** Recettes d'année pleine brutes (Md€/an) alternatives, pour figer le modèle d'origine (84). */
  recettesAPBrut?: number
  /** Part des recettes AP soumise à l'effet récessif alternative, pour figer le modèle d'origine (61/84). */
  basePrelevementsAP?: number
  /** Ratio de montée en charge des retours en An 1 alternatif, pour figer le modèle d'origine (0,42). */
  roiScaleAn1?: number
  corrections: {
    bonification: boolean
    cades: boolean
    coutsEvites: boolean
    effetRecessif: boolean
    spreadDynamique: boolean
    fuiteFbcf: boolean
  }
}

export type CleCorrection = keyof ModelOptions['corrections']

export interface FiliereCalculee {
  id: string
  invest: number
  etat: number
  banque: number
  direct: number
  indirect: number
  evites: number
  emplois: number
}

export interface Agregat {
  totalInvest: number
  totalEtat: number
  totalBanque: number
  totalDirect: number
  totalIndirect: number
  totalEvites: number
  totalEmplois: number
  details: FiliereCalculee[]
}

export interface ResultatSimulation {
  horizon: Horizon
  roiScale: number
  agregat: Agregat
  /** Investissement annuel réalisé des filières (compte tenu de partPretsUtilisesPct). */
  investRealise: number
  /** Prêts du pôle public bancaire effectivement empruntés (Md€/an). */
  banqueRealisee: number
  /** Emplois réalisés au prorata de l'investissement réalisé. */
  emploisRealises: number
  depenses: { base: number; ajoutEtat: number; sociales: number; total: number }
  recettesAn1: number
  recettesAP: number
  /** Montant nominal des recettes AP au curseur, avant recouvrement. */
  recettesAPNominal: number
  retoursCourants: number
  /** Retours directs des filières + retours courants (mis à l'échelle). */
  roiDirect: number
  roiDirectFilieres: number
  roiIndirect: number
  coutsEvitesBruts: number
  coutsEvites: number
  basePrelevements: number
  effetRecessif: number
  leviers: {
    gelBce: number
    cadesBrute: number
    cadesComptee: number
    /** Total BCE hors gel : achat primaire Palier D (5,5) + soutien secondaire Palier B (1,0). */
    primaire: number
    primairePalierD: number
    secondairePalierB: number
    /** Total circuit du Trésor : fléchage épargne Palier B (3,5) + planchers obligatoires Palier D (5,0). */
    tresor: number
    flechagePalierB: number
    planchersPalierD: number
    total: number
  }
  frictions: { bonification: number; bonificationSansLevier: number; spread: number; importations: number; total: number }
  /** Spread OAT souverain implicite en année pleine (points de %, ex. 0,33 = +33 pdb). */
  spreadOatPts: number
  leviersNets: number
  /** Retours attribués aux filières comptés dans le solde (direct, indirect, évités budgétaires). */
  retoursFilieres: number
  /** retoursFilieres / (investRealise × montée en charge), en %. */
  autofinancementPct: number
  solde: number
}
