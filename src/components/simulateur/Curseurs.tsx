import { LEVIERS, type CleLevier } from '../../data/leviers'
import { fmtMd, fmtMult, fmtNombre, fmtPct } from '../../lib/format'
import type { ResultatSimulation, SimulationParams } from '../../model/types'
import { Badge } from '../ui/Badge'
import { Carte } from '../ui/Carte'
import { Slider } from '../ui/Slider'

type SetParam = <K extends keyof SimulationParams>(c: K, v: SimulationParams[K]) => void

interface Props {
  params: SimulationParams
  r: ResultatSimulation
  setParam: SetParam
}

const BadgeJuridique = ({ id }: { id: CleLevier }) => {
  const b = LEVIERS.find((l) => l.id === id)!.badgeJuridique
  const classes = b.ton === 'bce' ? 'border-negatif/40 bg-negatif-soft text-negatif' : 'border-line bg-neutre-soft text-ink-soft'
  return <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${classes}`}>{b.texte}</span>
}

export function CurseursEconomie({ params, r, setParam }: Props) {
  const pLabel = params.percentile === 50 ? 'P50, central' : `P${params.percentile}`
  const investAffichage =
    params.partPretsUtilisesPct < 100
      ? `${pLabel} (${fmtMd(r.investRealise)} réalisés / ${fmtMd(r.agregat.totalInvest)} annoncés)`
      : `${pLabel} (${fmtMd(r.investRealise)}/an)`
  return (
    <Carte titre="Économie réelle">
      <Slider
        label="Volume d’investissement des filières (percentile)"
        valeur={params.percentile} min={10} max={90} pas={5}
        onChange={(v) => setParam('percentile', v)}
        affichage={investAffichage}
        texteVocal={`${pLabel}, soit ${fmtNombre(r.investRealise)} milliards d'euros réalisés par an`}
        badge={<Badge statut="hypothese-non-sourcee" court />}
        aide={`Même percentile appliqué à chaque filière (avec ${fmtNombre(params.partPretsUtilisesPct, 0)} % des prêts du pôle bancaire empruntés).`}
      />
      <Slider
        label="Multiplicateur de relocalisation"
        valeur={params.multiplicateur} min={0.8} max={1.8} pas={0.05}
        onChange={(v) => setParam('multiplicateur', v)}
        affichage={fmtMult(params.multiplicateur)}
        texteVocal={`${fmtNombre(params.multiplicateur, 2)} fois`}
        badge={<Badge statut="hypothese-modele" court />}
        aide={`Retours indirects : ${fmtMd(r.roiIndirect, { signe: true })}. Calibré à 1,45 en bas de cycle (Gechert 2015/2018 S70–S71, Mésange S72, FMI S15 ; borne basse FR-BDF S73). Dans la trajectoire, ajusté du contenu en importations FBCF (32,3 %, S37, écrêtement surchauffe > 1,2 % PIB) et atténué progressivement de 2029 à 2035 (−25 %).`}
      />
      <Slider
        label="Recettes sociales et fiscales d’année pleine"
        valeur={params.recettesAnneePleinePct} min={0} max={100} pas={1}
        onChange={(v) => setParam('recettesAnneePleinePct', v)}
        affichage={`${fmtPct(params.recettesAnneePleinePct, 0)} (${fmtMd(r.recettesAPNominal)})`}
        texteVocal={`${params.recettesAnneePleinePct} pour cent, soit ${fmtNombre(r.recettesAPNominal)} milliards d'euros avant recouvrement`}
        badge={<Badge statut="hypothese-modele" court />}
        aide={`Après recouvrement : ${fmtMd(r.recettesAP)} (sur 71 Md€ bruts : dividendes 12, patronales 14, mutuelles 23 sourcés S75–S81 ; IR/CSG 22 non sourcé ; 86 % nominal ≈ 83,2 % effectif en Médian/Rupture).`}
      />
      <Slider
        label="Recouvrement des recettes du cadrage"
        valeur={params.recouvrementPct} min={55} max={100} pas={0.5}
        onChange={(v) => setParam('recouvrementPct', v)}
        affichage={`${fmtPct(params.recouvrementPct, 1)} (${fmtMd(r.recettesAn1)})`}
        texteVocal={`${fmtNombre(params.recouvrementPct, 1)} pour cent, soit ${fmtNombre(r.recettesAn1)} milliards d'euros`}
        badge={<Badge statut="officiel" court />}
        aide="Part des 106,4 Md€ annoncés effectivement perçue (78,5 % en Médian/Rupture : moyenne empirique pondérée par assiette, dont 78 % sur très hauts patrimoines/capital, 50 % sur TTF Capelle-Blancard 2024 S60 et 45 % sur fraude fiscale DGFiP 2025 S61)."
      />
      <Slider
        label="Multiplicateur récessif des prélèvements nouveaux"
        valeur={params.multiplicateurPrelevements} min={0} max={0.7} pas={0.02}
        onChange={(v) => setParam('multiplicateurPrelevements', v)}
        affichage={`${fmtNombre(params.multiplicateurPrelevements, 2)} (${fmtMd(r.effetRecessif, { signe: true })})`}
        texteVocal={`${fmtNombre(params.multiplicateurPrelevements, 2)}, soit ${fmtNombre(r.effetRecessif)} milliards d'euros sur le solde`}
        badge={<Badge statut="hypothese-modele" court />}
        aide="Effet sur le PIB de chaque Md€ prélevé, converti en recettes perdues (0,22 par défaut : moyenne pondérée du panier fiscal dominé par le capital/patrimoine)."
      />
      <Slider
        label="Part budgétaire des coûts évités"
        valeur={params.partBudgetaireCoutsEvitesPct} min={0} max={100} pas={5}
        onChange={(v) => setParam('partBudgetaireCoutsEvitesPct', v)}
        affichage={`${fmtPct(params.partBudgetaireCoutsEvitesPct, 0)} (${fmtMd(r.coutsEvites, { signe: true })})`}
        texteVocal={`${params.partBudgetaireCoutsEvitesPct} pour cent, soit ${fmtNombre(r.coutsEvites)} milliards d'euros comptés`}
        badge={<Badge statut="hypothese-modele" court />}
        aide="Santé, factures d’énergie et importations ne sont pas toutes des recettes publiques."
      />
    </Carte>
  )
}

export function CurseursLeviers({ params, r, setParam }: Props) {
  const ligne = (v: number) => fmtMd(v, { signe: true })
  const spreadPdb = Math.round(r.spreadOatPts * 100)
  return (
    <Carte titre="Leviers monétaires et financiers">
      <Slider
        label="Gel ou conversion du stock détenu par la BCE"
        valeur={params.gelBcePct} min={0} max={100} pas={5}
        onChange={(v) => setParam('gelBcePct', v)}
        affichage={`${fmtPct(params.gelBcePct, 0)} (${ligne(r.leviers.gelBce)})`}
        texteVocal={`${params.gelBcePct} pour cent, soit ${fmtNombre(r.leviers.gelBce)} milliards d'euros par an à la référence 2030`}
        badge={<BadgeJuridique id="gelBce" />}
        aide="Taux fixe moyen officiel BdF de 0,68 % (S64) sur stock amorti linéairement (−60 Md€/an) : 597,0 Md€ fin 2026 → 357,0 Md€ en 2030 (~2,4 Md€) → 237,0 Md€ en 2032 (~1,6 Md€) → 57,0 Md€ en 2035 (~0,4 Md€), non indexé ; 0 Md€ en espérance sur nouvelles OATi (S65)."
      />
      <Slider
        label="Arrêt de l’amortissement CADES"
        valeur={params.cadesPct} min={0} max={100} pas={5}
        onChange={(v) => setParam('cadesPct', v)}
        badge={<><Badge statut="officiel" court /><BadgeJuridique id="cades" /></>}
        affichage={`${fmtPct(params.cadesPct, 0)} (Sécu : ${fmtMd(r.leviers.cadesBrute)} ; consolidé : ${fmtMd(r.leviers.cadesComptee)})`}
        texteVocal={`${params.cadesPct} pour cent, soit ${fmtNombre(r.leviers.cadesBrute)} milliards d'euros pour la Sécurité sociale et ${fmtNombre(r.leviers.cadesComptee)} comptés dans le solde consolidé`}
        aide="La CRDS figure déjà dans les 52,2 % de recettes publiques de base (SEC 2010 / Maastricht) : sa réaffectation est un transfert interne entre administrations publiques (0 Md€ sur le déficit consolidé par défaut)."
      />
      <div className="pb-2">
        <label className="flex flex-wrap items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={params.cadesCompteDansSolde}
            onChange={(e) => setParam('cadesCompteDansSolde', e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          <span>Compter la réaffectation CADES dans le solde consolidé (option pédagogique)</span>
          <span className="rounded border border-negatif/40 bg-negatif-soft px-1.5 py-0.5 text-[11px] font-semibold text-negatif">
            Hors norme Maastricht / double compte consolidé
          </span>
        </label>
        {params.cadesCompteDansSolde && (
          <p role="note" className="mt-1.5 rounded-lg border border-negatif/40 bg-negatif-soft px-2.5 py-1.5 text-xs text-negatif">
            Avertissement (hors norme Maastricht / double compte consolidé) : la CRDS étant déjà comptabilisée dans les 52,2 % de recettes publiques de base,
            cette option ajoute artificiellement {fmtMd(r.leviers.cadesComptee)} au solde consolidé APU.
          </p>
        )}
      </div>
      <Slider
        label="Achat primaire BCE à 0 % (Palier D, art. 123 TFUE)"
        valeur={params.primaireBcePct} min={0} max={100} pas={5}
        onChange={(v) => setParam('primaireBcePct', v)}
        affichage={`${fmtPct(params.primaireBcePct, 0)} (${ligne(r.leviers.primairePalierD)})`}
        texteVocal={`${params.primaireBcePct} pour cent, soit ${fmtNombre(r.leviers.primairePalierD)} milliards d'euros par an`}
        badge={<span className="rounded border border-negatif/40 bg-negatif-soft px-1.5 py-0.5 text-[11px] font-semibold text-negatif">Palier D : 0 % en Médian</span>}
        aide={`Sur 5,5 Md€ bruts en année pleine. Bonification restante comptée en friction : ${fmtMd(r.frictions.bonification)}.`}
      />
      <Slider
        label="Soutien BCE marché secondaire / TPI (Palier B)"
        valeur={params.bceSecondairePct} min={0} max={100} pas={5}
        onChange={(v) => setParam('bceSecondairePct', v)}
        affichage={`${fmtPct(params.bceSecondairePct, 0)} (${ligne(r.leviers.secondairePalierB)})`}
        texteVocal={`${params.bceSecondairePct} pour cent, soit ${fmtNombre(r.leviers.secondairePalierB)} milliards d'euros par an`}
        badge={<span className="rounded border border-line bg-neutre-soft px-1.5 py-0.5 text-[11px] font-semibold text-ink-soft">Palier B : 15 % en Médian</span>}
        aide="Sur 1,0 Md€ brut en année pleine (soumis au Conseil des gouverneurs indépendant hors crise systémique)."
      />
      <Slider
        label="Fléchage incitatif épargne / assurance-vie (Palier B)"
        valeur={params.flechageEpargnePct} min={0} max={100} pas={5}
        onChange={(v) => setParam('flechageEpargnePct', v)}
        affichage={`${fmtPct(params.flechageEpargnePct, 0)} (${ligne(r.leviers.flechagePalierB)})`}
        texteVocal={`${params.flechageEpargnePct} pour cent, soit ${fmtNombre(r.leviers.flechagePalierB)} milliards d'euros par an`}
        badge={<span className="rounded border border-line bg-neutre-soft px-1.5 py-0.5 text-[11px] font-semibold text-ink-soft">Palier B : 20 % en Médian</span>}
        aide="Sur 3,5 Md€ bruts compatibles art. 63 TFUE et règles prudentielles Bâle III / CRD-CRR."
      />
      <Slider
        label="Planchers obligatoires du Trésor (Palier D, art. 63 TFUE)"
        valeur={params.circuitTresorPct} min={0} max={100} pas={5}
        onChange={(v) => setParam('circuitTresorPct', v)}
        affichage={`${fmtPct(params.circuitTresorPct, 0)} (${ligne(r.leviers.planchersPalierD)})`}
        texteVocal={`${params.circuitTresorPct} pour cent, soit ${fmtNombre(r.leviers.planchersPalierD)} milliards d'euros par an`}
        badge={<span className="rounded border border-negatif/40 bg-negatif-soft px-1.5 py-0.5 text-[11px] font-semibold text-negatif">Palier D : 0 % en Médian</span>}
        aide={`Sur 5,0 Md€ bruts ; à 100 %, atténue symétriquement les spreads OAT (part exposée aux marchés privés = 60 %). Spread OAT estimé : ${spreadPdb >= 0 ? `+${spreadPdb}` : spreadPdb} pdb.`}
      />
    </Carte>
  )
}
