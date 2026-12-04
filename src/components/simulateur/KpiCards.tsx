import type { ReactNode } from 'react'
import { LIBELLE_POLE } from '../../data/filieres'
import { fmtEmplois, fmtMd, fmtPct } from '../../lib/format'
import type { Modele } from '../../state/useModele'
import type { StatutFiabilite } from '../../data/sources'
import { Badge } from '../ui/Badge'

function Kpi({ titre, valeur, ton, children, statut }: { titre: string; valeur: string; ton?: 'positif' | 'negatif'; children: ReactNode; statut: StatutFiabilite }) {
  const couleur = ton === 'positif' ? 'text-positif' : ton === 'negatif' ? 'text-negatif' : 'text-ink'
  return (
    <article className="flex flex-col gap-1.5 rounded-xl border border-line bg-surface p-4 shadow-sm">
      <h3 className="text-xs font-bold uppercase tracking-wide text-ink-soft">{titre}</h3>
      <p className={`nombre break-words text-xl font-bold xl:text-lg 2xl:text-xl ${couleur}`}>{valeur}</p>
      <div className="space-y-1 text-xs text-ink-soft">{children}</div>
      <div className="mt-auto pt-1"><Badge statut={statut} /></div>
    </article>
  )
}

export function KpiCards({ modele }: { modele: Modele }) {
  const { resultat: r, trajectoires: t, mc, mcAJour } = modele
  const p30 = t.programme.find((p) => p.annee === 2030)!
  const t30 = t.tendanciel.find((p) => p.annee === 2030)!
  const p32 = t.programme.find((p) => p.annee === 2032)!
  const t32 = t.tendanciel.find((p) => p.annee === 2032)!
  const p35 = t.programme.find((p) => p.annee === 2035)!
  const t35 = t.tendanciel.find((p) => p.annee === 2035)!
  const interv = (a: number, b: number, d = 1) => `${fmtMd(a, { decimales: d, signe: true, unite: false })} à ${fmtMd(b, { decimales: d, signe: true })}`
  const stale = mcAJour ? '' : ' (mise à jour…)'
  const estReduit = r.investRealise < r.agregat.totalInvest - 0.05
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <Kpi titre="Solde (année pleine)" valeur={fmtMd(r.solde, { signe: true })} ton={r.solde >= 0 ? 'positif' : 'negatif'} statut="hypothese-modele">
        <p>Variation du solde APU consolidé (Maastricht / SEC 2010), euros 2027.</p>
        <p>Monte-Carlo P10–P90 : <strong className="nombre text-ink">{interv(mc.solde.p10, mc.solde.p90)}</strong>{stale}</p>
        <p>
          Solde 2030 : <strong className="nombre text-ink">{fmtPct(p30.soldePct)}</strong> (2035 : <strong className="nombre text-ink">{fmtPct(p35.soldePct)}</strong>, tendanciel <span className="nombre">{fmtPct(t30.soldePct)}</span>).
        </p>
      </Kpi>
      <Kpi titre="Investissements réalisés" valeur={fmtMd(r.investRealise)} statut="hypothese-non-sourcee">
        <p>
          {fmtMd(r.agregat.totalEtat)} État + {fmtMd(r.banqueRealisee)} {LIBELLE_POLE}
          {estReduit ? ` (sur ${fmtMd(r.agregat.totalInvest)} annoncés)` : ''}
        </p>
        <p>Monte-Carlo P10–P90 : <strong className="nombre text-ink">{fmtMd(mc.investissement.p10)} à {fmtMd(mc.investissement.p90)}</strong>{stale}</p>
      </Kpi>
      <Kpi titre="Retours des filières" valeur={fmtMd(r.retoursFilieres, { signe: true })} statut="hypothese-modele">
        <p>Direct {fmtMd(r.roiDirectFilieres, { decimales: 0 })} · indirect {fmtMd(r.roiIndirect, { decimales: 0 })} · évités {fmtMd(r.coutsEvites, { decimales: 0 })}</p>
        <p>Autofinancement : <strong className="nombre text-ink">{fmtPct(r.autofinancementPct, 0)}</strong> · fuite FBCF &amp; surchauffe : <span className="nombre">{fmtMd(-r.frictions.importations, { signe: true })}</span></p>
      </Kpi>
      <Kpi titre="Leviers et charge d’intérêts" valeur={fmtMd(r.leviersNets, { signe: true })} statut="hypothese-modele">
        <p>Leviers {fmtMd(r.leviers.total, { signe: true })} − frictions {fmtMd(r.frictions.total)}</p>
        <p>BCE {fmtMd(r.leviers.gelBce, { decimales: 1 })} · CADES {fmtMd(r.leviers.cadesComptee, { decimales: 0 })} · prim. {fmtMd(r.leviers.primaire, { decimales: 1 })} · Trésor {fmtMd(r.leviers.tresor, { decimales: 1 })}</p>
        <p>Intérêts 2035 : <strong className="nombre text-ink">{fmtMd(p35.chargeInterets)}</strong> (OAT <span className="nombre">{fmtPct(p35.tauxOatPct, 2)}</span>)</p>
      </Kpi>
      <Kpi titre="Dette/PIB 2035 & emplois" valeur={fmtPct(p35.dettePct)} statut="hypothese-modele">
        <p>Tendanciel 2035 : <span className="nombre">{fmtPct(t35.dettePct)}</span> · 2032 : <strong className="nombre text-ink">{fmtPct(p32.dettePct)}</strong> (tend. <span className="nombre">{fmtPct(t32.dettePct)}</span>)</p>
        <p>Emplois filières (AP) : <strong className="nombre text-ink">{fmtEmplois(r.emploisRealises, true)}</strong> · BIT 2035 : <span className="nombre">{fmtPct(p35.tauxChomagePct)}</span></p>
      </Kpi>
    </div>
  )
}
