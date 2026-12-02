import { useDeferredValue, useMemo } from 'react'
import { SCENARIOS, type CleScenario } from '../data/scenarios'
import { paramsPreset } from '../model/presets'
import { monteCarlo } from '../model/monteCarlo'
import { impactCorrections, simuler } from '../model/simulate'
import { trajectoiresPourParams } from '../model/trajectoire'
import type { SimulationParams } from '../model/types'

export interface ResumePreset {
  soldeAP: number
  deficit2035Pct: number
  dette2035Pct: number
}

function construireResumes(offreElastique: boolean): Record<CleScenario, ResumePreset> {
  return Object.fromEntries(
    SCENARIOS.map((s) => {
      const p = paramsPreset(s.cle, offreElastique)
      const r = simuler(p)
      const t = trajectoiresPourParams(p)
      const p35 = t.programme[t.programme.length - 1]
      return [s.cle, { soldeAP: r.solde, deficit2035Pct: p35.soldePct, dette2035Pct: p35.dettePct }]
    }),
  ) as Record<CleScenario, ResumePreset>
}

const RESUMES_CONTRAINT = construireResumes(false)
const RESUMES_ELASTIQUE = construireResumes(true)

/** Tous les calculs dérivés des curseurs. Le Monte-Carlo est différé pour éviter les saccades. */
export function useModele(params: SimulationParams, rho: number) {
  const resultat = useMemo(() => simuler(params), [params])
  const trajectoires = useMemo(() => trajectoiresPourParams(params), [params])
  const trajectoiresMarcheContraint = useMemo(
    () => (params.modulesMainOeuvreActifs ? trajectoires : trajectoiresPourParams({ ...params, modulesMainOeuvreActifs: true })),
    [params, trajectoires],
  )
  const trajectoiresOffreElastique = useMemo(
    () => (!params.modulesMainOeuvreActifs ? trajectoires : trajectoiresPourParams({ ...params, modulesMainOeuvreActifs: false })),
    [params, trajectoires],
  )
  const impacts = useMemo(() => impactCorrections(params), [params])

  const paramsDifferes = useDeferredValue(params)
  const rhoDiffere = useDeferredValue(rho)
  const mc = useMemo(() => monteCarlo(paramsDifferes, { rho: rhoDiffere }), [paramsDifferes, rhoDiffere])
  const mcAJour = paramsDifferes === params && rhoDiffere === rho

  return {
    resultat,
    trajectoires,
    trajectoiresMarcheContraint,
    trajectoiresOffreElastique,
    impacts,
    mc,
    mcAJour,
    resumesPresets: params.modulesMainOeuvreActifs ? RESUMES_CONTRAINT : RESUMES_ELASTIQUE,
  }
}

export type Modele = ReturnType<typeof useModele>
