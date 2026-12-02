import { hv } from '../data/hypotheses'
import { SCENARIOS, type CleScenario } from '../data/scenarios'
import type { SimulationParams } from './types'

export const CLES_SCENARIOS: readonly CleScenario[] = ['median', 'rupture', 'complet']

export const estCleScenario = (v: string | null): v is CleScenario =>
  v !== null && (CLES_SCENARIOS as readonly string[]).includes(v)

/** Retourne le jeu de paramètres de référence d'un préréglage, en marché du travail contraint par métiers (défaut) ou en offre élastique. */
export function paramsPreset(cle: CleScenario, offreElastique = false): SimulationParams {
  const base = SCENARIOS.find((s) => s.cle === cle)!.params
  return { ...base, modulesMainOeuvreActifs: !offreElastique }
}

/** Égalité stricte de tous les paramètres (y compris hypothèses macro, spreads, énergie et main-d'œuvre). */
export const memeParamsStrict = (a: SimulationParams, b: SimulationParams): boolean =>
  (Object.keys(a) as (keyof SimulationParams)[]).every((k) => a[k] === b[k])

/** Compare tous les paramètres sauf le régime du marché du travail (`modulesMainOeuvreActifs`). */
export const memeParamsHorsMarcheTravail = (a: SimulationParams, b: SimulationParams): boolean =>
  (Object.keys(a) as (keyof SimulationParams)[]).every((k) => k === 'modulesMainOeuvreActifs' || a[k] === b[k])

export interface PresetReconnu {
  cle: CleScenario
  offreElastique: boolean
}

/**
 * Retrouve le préréglage de référence correspondant exactement aux paramètres, ou null dès qu'un curseur
 * (économique, levier, macro, spread, énergie, main-d'œuvre, CADES ou Engie) s'en écarte.
 */
export function reconnaitrePreset(params: SimulationParams): PresetReconnu | null {
  for (const s of SCENARIOS) {
    if (memeParamsHorsMarcheTravail(s.params, params)) {
      return { cle: s.cle, offreElastique: !params.modulesMainOeuvreActifs }
    }
  }
  return null
}

export interface ReglagesReference {
  cle: CleScenario
  offreElastique: boolean
  params: SimulationParams
  rho: number
}

/**
 * Réglages de référence pour la réinitialisation : le dernier préréglage choisi (« median » à défaut),
 * avec le régime de marché du travail courant et toutes les hypothèses avancées à leurs valeurs par défaut.
 */
export function parametresDeReinitialisation(
  dernierPreset: CleScenario | null | undefined,
  offreElastique = false,
): ReglagesReference {
  const cle = dernierPreset ?? 'median'
  return { cle, offreElastique, params: paramsPreset(cle, offreElastique), rho: hv('rho') }
}
