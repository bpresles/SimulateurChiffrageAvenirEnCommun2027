import type { SimulationParams } from '../model/types'
import { hv } from './hypotheses'

/** Les 3 préréglages macroéconomiques de référence. */
export type CleScenario = 'median' | 'rupture' | 'complet'

/** Valeurs par défaut communes des paramètres macroéconomiques, financiers et modules spécifiques. */
export const NOUVEAUX_PARAMS_DEFAUT = {
  multiplicateurPrelevements: 0.22,
  partBudgetaireCoutsEvitesPct: 25,
  retoursCourantsBase: 28,
  cadesCompteDansSolde: false,
  croissanceLongTermePct: hv('croissanceLongTerme'),
  inflationPct: hv('inflation'),
  ecartDepensesPct: hv('ecartDepenses'),
  tauxRecettesActivitePct: hv('tauxRetourFiscalPib') * 100,
  rendementCapitalPct: hv('rendementCapital'),
  substitutionImports: hv('substitutionImports'),
  tauxBonificationPct: 0,
  dureeMonteeInvestissement: hv('dureeMonteeInvestissement'),
  ecartPrixElectricite: hv('ecartPrixElectricite'),
  margeElectricite: hv('margeElectricite'),
  anneesEcartElectricite: hv('anneesEcartElectricite'),
  rachatEngie: true,
  sensibiliteSpread: hv('sensibiliteSpread'),
  modulesMainOeuvreActifs: true,
  partChomeursMobilisablesPct: hv('partChomeursMobilisables'),
  partEmploisManquantsImmigrationPct: hv('partEmploisManquantsImmigration'),
  effectifRegularisation: hv('effectifRegularisation'),
} as const

export interface Scenario {
  cle: CleScenario
  libelle: string
  /** Légende UI de synthèse du préréglage. */
  legende: string
  description: string
  params: SimulationParams
}

const base = (
  p: Omit<SimulationParams, keyof typeof NOUVEAUX_PARAMS_DEFAUT>,
): SimulationParams => ({ ...NOUVEAUX_PARAMS_DEFAUT, ...p })

/**
 * 3 préréglages macroéconomiques de référence :
 * 1. Scénario médian (par défaut) : à traités européens constants (Palier D = 0 % strict : gel BCE, primaire BCE art. 123 TFUE,
 *    planchers obligatoires Trésor art. 63 TFUE ; Palier B : fléchage épargne 20 % sur 3,5 Md€, BCE secondaire 15 % sur 1,0 Md€),
 *    comptabilité consolidée SEC 2010 (transferts internes APU neutres = 0 Md€), recouvrement empirique pondéré par assiette
 *    (78,5 % An 1 intégrant TTF 50 % et fraude 45 % / 86 % AP nominal soit ~83,2 % effectif), prêts du pôle bancaire à 60 %, montée en charge D = 10 ans.
 * 2. Rupture / Révision des traités : strictement identique au Médian sur le réalisme économique, fiscal, x = 60 %,
 *    D = 10 ans et la comptabilité consolidée (Maastricht), mais débloque les Paliers B et D à 100 % de leur plafond technique
 *    (stock BCE amorti linéairement à −60 Md€/an en nominal, primaire BCE, planchers Trésor avec partMarchePrive = 0,60).
 * 3. Programme à 100 % : exécution intégrale des mesures annoncées (recouvrement 100 %, AP 100 %, x = 100 %,
 *    multiplicateur 1,45, Paliers B et D débloqués sur stock BCE amorti), en comptabilité consolidée (Maastricht).
 */
export const SCENARIOS: Scenario[] = [
  {
    cle: 'median',
    libelle: 'Scénario médian',
    legende: 'À traités européens constants, réalisme économique et comptabilité consolidée (Maastricht)',
    description:
      'Palier D = 0 % strict (gel BCE, primaire BCE, planchers obligatoires), Palier B = 20 % fléchage épargne / 15 % BCE secondaire, recouvrement empirique pondéré (78,5 % An 1, 86 % AP), prêts du pôle bancaire à 60 %, montée en charge 10 ans, comptabilité consolidée SEC 2010.',
    params: base({
      horizon: 'anneePleine',
      percentile: 50,
      multiplicateur: 1.3,
      recettesAnneePleinePct: 86,
      recouvrementPct: 78.5,
      gelBcePct: 0,
      cadesPct: 100,
      primaireBcePct: 0,
      bceSecondairePct: 15,
      flechageEpargnePct: 20,
      circuitTresorPct: 0,
      partPretsUtilisesPct: 60,
    }),
  },
  {
    cle: 'rupture',
    libelle: 'Rupture / Révision des traités',
    legende: 'Leviers européens et monétaires débloqués, réalisme économique maintenu',
    description:
      'Strictement identique au Scénario médian sur le réalisme fiscal (78,5 % / 86 %), les prêts du pôle (60 %), la montée en charge (10 ans) et la comptabilité consolidée, avec Paliers B et D débloqués à 100 % (stock BCE amorti linéairement −60 Md€/an, spreads atténués sur part privée 60 %).',
    params: base({
      horizon: 'anneePleine',
      percentile: 50,
      multiplicateur: 1.3,
      recettesAnneePleinePct: 86,
      recouvrementPct: 78.5,
      gelBcePct: 100,
      cadesPct: 100,
      primaireBcePct: 100,
      bceSecondairePct: 100,
      flechageEpargnePct: 100,
      circuitTresorPct: 100,
      partPretsUtilisesPct: 60,
    }),
  },
  {
    cle: 'complet',
    libelle: 'Programme à 100 %',
    legende: 'Exécution intégrale des mesures annoncées, en comptabilité consolidée (Maastricht)',
    description:
      'Recouvrement à 100 %, recettes d’année pleine à 100 %, prêts du pôle bancaire à 100 %, multiplicateur de référence (1,45) et Paliers B et D débloqués sur stock BCE amorti, en comptabilité consolidée SEC 2010 (sans double compte de transferts internes APU).',
    params: base({
      horizon: 'anneePleine',
      percentile: 50,
      multiplicateur: 1.45,
      recettesAnneePleinePct: 100,
      recouvrementPct: 100,
      gelBcePct: 100,
      cadesPct: 100,
      primaireBcePct: 100,
      bceSecondairePct: 100,
      flechageEpargnePct: 100,
      circuitTresorPct: 100,
      partPretsUtilisesPct: 100,
    }),
  },
]

export const PARAMS_PAR_DEFAUT: SimulationParams = SCENARIOS.find((s) => s.cle === 'median')!.params
