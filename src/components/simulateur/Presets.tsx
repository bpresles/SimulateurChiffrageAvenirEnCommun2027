import { SCENARIOS, type CleScenario } from '../../data/scenarios'
import { fmtMd, fmtPct } from '../../lib/format'
import type { ResumePreset } from '../../state/useModele'
import { BoutonReinitialiser } from '../ui/BoutonReinitialiser'
import { Segmented } from '../ui/Segmented'

interface Props {
  actif: CleScenario | 'personnalise'
  offreElastique: boolean
  resumes: Record<CleScenario, ResumePreset>
  onChoisir: (c: CleScenario) => void
  onChangerMarcheTravail: (offreElastique: boolean) => void
  onReinitialiser: () => void
  reinitialisable: boolean
}

const ton = (v: number) => (v >= 0 ? 'text-positif' : 'text-negatif')

export function Presets({
  actif,
  offreElastique,
  resumes,
  onChoisir,
  onChangerMarcheTravail,
  onReinitialiser,
  reinitialisable,
}: Props) {
  const libelleActif = (() => {
    if (actif === 'personnalise') return null
    const base = SCENARIOS.find((s) => s.cle === actif)!.libelle
    return offreElastique ? `${base} (offre de travail élastique)` : base
  })()

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="text-sm font-bold">Préréglages</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-ink-soft" id="switch-marche-travail">Marché du travail</span>
          <Segmented<'contraint' | 'elastique'>
            legende="Hypothèse de marché du travail : contraint par métiers ou offre élastique"
            valeur={offreElastique ? 'elastique' : 'contraint'}
            onChange={(v) => onChangerMarcheTravail(v === 'elastique')}
            options={[
              { valeur: 'contraint', label: 'Contraint par métiers' },
              { valeur: 'elastique', label: 'Offre élastique' },
            ]}
          />
        </div>
        {actif === 'personnalise' ? (
          <span className="rounded-full border border-attention/40 bg-attention-soft px-2.5 py-0.5 text-xs font-bold text-attention">
            Personnalisé
          </span>
        ) : (
          <span className="text-xs text-ink-soft">
            Actif : <strong className="text-ink">{libelleActif}</strong>
          </span>
        )}
        <BoutonReinitialiser onClick={onReinitialiser} actif={reinitialisable} />
      </div>
      <p className="mb-3 text-xs text-ink-soft">
        Les trois préréglages appliquent la comptabilité consolidée (SEC 2010 / Maastricht, sans double compte de transferts internes entre administrations publiques),
        l’amortissement linéaire du stock BCE (−60 Md€/an en nominal) et la dynamique d’intérêts / spreads OAT. « Contraint par métiers » modélise les goulots par famille de métiers (DARES),
        l’immigration de travail associée (canal offre θ_mig = 0,95), les dépenses publiques des nouveaux habitants et la régularisation ; « Offre élastique » suppose les emplois pourvus sans tension sectorielle ni flux migratoire supplémentaire.
        Déplacer un curseur manuel bascule automatiquement en mode <strong>Personnalisé</strong>.
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {SCENARIOS.map((s) => {
          const sel = s.cle === actif
          const res = resumes[s.cle]
          return (
            <button
              key={s.cle}
              type="button"
              aria-pressed={sel}
              onClick={() => onChoisir(s.cle)}
              className={`flex flex-col justify-between rounded-lg border-2 p-3.5 text-left transition-colors ${
                sel ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-brand/50'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-sm font-bold text-ink">{s.libelle}</span>
                  {s.cle === 'median' && (
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-brand">
                      Par défaut
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-semibold text-brand">{s.legende}</p>
                <p className="mt-1.5 text-xs text-ink-soft">{s.description}</p>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line/70 pt-2 text-xs">
                <div>
                  <span className="block text-[11px] text-ink-soft">Solde AP</span>
                  <strong className={`nombre ${ton(res.soldeAP)}`}>{fmtMd(res.soldeAP, { signe: true })}</strong>
                </div>
                <div>
                  <span className="block text-[11px] text-ink-soft">Solde 2035</span>
                  <strong className={`nombre ${ton(res.deficit2035Pct)}`}>{fmtPct(res.deficit2035Pct)}</strong>
                </div>
                <div>
                  <span className="block text-[11px] text-ink-soft">Dette 2035</span>
                  <strong className="nombre text-ink">{fmtPct(res.dette2035Pct)}</strong>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
