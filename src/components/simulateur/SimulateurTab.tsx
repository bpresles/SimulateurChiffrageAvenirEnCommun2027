import { fmtMd, fmtNombre, fmtPct } from '../../lib/format'
import type { Modele } from '../../state/useModele'
import type { useSimulationParams } from '../../state/useSimulationParams'
import { Cascade } from '../charts/Cascade'
import { Courbes } from '../charts/Courbes'
import { BoutonReinitialiser } from '../ui/BoutonReinitialiser'
import { Carte } from '../ui/Carte'
import { CurseursEconomie, CurseursLeviers } from './Curseurs'
import { HypothesesAvancees } from './HypothesesAvancees'
import { KpiCards } from './KpiCards'
import { Presets } from './Presets'
import { ANNEES, ameliorationDeficit, type Trajectoires } from '../../model/trajectoire'
import type { SimulationParams } from '../../model/types'
import { hv } from '../../data/hypotheses'

type Etat = ReturnType<typeof useSimulationParams>

function NoteDeficit({ t }: { t: Trajectoires }) {
  const { deficitTendanciel, effet, pointsPib, suffisant } = ameliorationDeficit(t)
  const z = fmtNombre(Math.abs(pointsPib), 1)
  const unite = Math.abs(pointsPib) < 2 ? 'point' : 'points'
  const debut = (
    <>
      Le solde du programme est mesuré par rapport à la trajectoire sans réforme, charge d’intérêts et spreads OAT inclus. En 2030, le déficit tendanciel est de {fmtPct(deficitTendanciel)} du PIB ; dans le scénario actif, le programme{' '}
    </>
  )
  if (suffisant)
    return <>{debut}l’améliore de {z} {unite} de PIB, soit plus que le déficit tendanciel : le solde public devient excédentaire.</>
  return (
    <>
      {debut}
      {pointsPib >= 0 ? 'l’améliore' : 'le dégrade'} de {z} {unite} de PIB ({fmtMd(effet, { signe: true, decimales: 1 })} en 2030, en euros courants).
    </>
  )
}

function NoteReport({ t }: { t: Trajectoires }) {
  const fin = t.effets[t.effets.length - 1]
  return (
    <>
      {' '}Report de la demande vers des produits français : la part importée pondérée (32,3 % sur la FBCF, S37 ; 22,0 % sur la demande courante, S18)
      passe de {fmtPct(fin.partImporteeDepartPct, 1)} à {fmtPct(fin.partImporteePct, 1)} en {fin.annee}
      {fin.plancherAtteint ? ' (plancher de 11 % atteint)' : ''}
      {fin.gainEcarte === 'substitution' ? (
        '. Ce gain n’est pas compté : l’effet durable des investissements, plus grand, décrit en partie la même production.'
      ) : (
        <>
          , soit {fmtMd(fin.deltaPibSubstitution, { signe: true, decimales: 1 })} de PIB cette année-là.
          {fin.gainEcarte === 'offre' && ' L’effet durable des investissements, plus petit, n’est alors pas compté.'}
        </>
      )}
    </>
  )
}

function NoteCroissance({ t, rendementPct, substitution, dureeInvest }: { t: Trajectoires; rendementPct: number; substitution: number; dureeInvest: number }) {
  const effet = t.effets.find((e) => e.annee === 2030)!
  const tend = t.tendanciel.find((p) => p.annee === 2030)!
  const ecart = (effet.deltaPib / tend.pib) * 100
  const fin = ANNEES[ANNEES.length - 1]
  const moyProg = t.programme.filter((p) => p.annee >= 2027).reduce((s, p) => s + p.croissanceReellePct, 0) / 9
  const moyTend = t.tendanciel.filter((p) => p.annee >= 2027).reduce((s, p) => s + p.croissanceReellePct, 0) / 9
  return (
    <>
      Moyenne 2027-{fin} : {fmtPct(moyProg, 2)} par an avec le programme, contre {fmtPct(moyTend, 2)} en tendanciel. En 2030, le PIB s’écarte de {fmtPct(ecart, 1, true)} du tendanciel ({fmtMd(effet.deltaPib, { signe: true, decimales: 1 })}).
      Le multiplicateur reflète le bas de cycle fin 2026 (TUC 81,5 %, épargne 17,9 %) en 2027-2028 puis s’atténue jusqu’à −25 % en {fin} ; l’investissement des filières démarre en 2028 sur {dureeInvest} ans et intègre le contenu en importations de la FBCF (32,3 %, S37, avec écrêtement surchauffe &gt; 1,2 % PIB).{' '}
      {rendementPct > 0
        ? `Le capital productif net accumulé (45 % d’ajout capacitaire) ajoute ${fmtNombre(rendementPct, 0)} %/an au PIB potentiel.`
        : 'L’effet durable du capital productif est réglé à 0.'}
      {substitution > 0 && <NoteReport t={t} />}
    </>
  )
}

function NoteChomage({ t, modulesActifs }: { t: Trajectoires; modulesActifs: boolean }) {
  const debut = t.programme[0]
  const fin = t.programme[t.programme.length - 1]
  const effetFin = t.effets[t.effets.length - 1]
  const ecart = fin.tauxChomagePct - t.tendanciel[t.tendanciel.length - 1].tauxChomagePct
  const unite = Math.abs(ecart) < 2 ? 'point' : 'points'
  const pourvusChomeurs = Math.round((effetFin.emploisPourvusChomeurs + effetFin.emploisInduitsPourvusChomeurs) / 1000) * 1000
  const immigres = Math.round(effetFin.travailleursImmigres / 1000) * 1000
  return (
    <>
      Départ au niveau du 3<sup>e</sup> trimestre 2026 ({fmtPct(debut.tauxChomagePct)}, Insee S51) sur {fmtNombre(hv('populationActive') / 1e6, 2)} M d’actifs (S52).
      En {fin.annee}, les filières pourvoient {fmtNombre(pourvusChomeurs, 0)} emplois par des chômeurs
      {modulesActifs
        ? ` et ${fmtNombre(immigres, 0)} par des travailleurs immigrés (qui s’ajoutent à la population active et soutiennent le PIB potentiel, θ_mig = 0,95)`
        : ' (offre de travail élastique : sans goulot par métier ni immigration supplémentaire)'}
      , ramenant le taux de chômage BIT à {fmtPct(fin.tauxChomagePct)} ({fmtNombre(ecart, 1, true)} {unite}).
    </>
  )
}

function NoteRecettes({ t }: { t: Trajectoires }) {
  const p30 = t.programme.find((p) => p.annee === 2030)!
  const t30 = t.tendanciel.find((p) => p.annee === 2030)!
  const ecart = p30.recettesPct - t30.recettesPct
  const unite = Math.abs(ecart) < 2 ? 'point' : 'points'
  return (
    <>
      Tendanciel constant à {fmtPct(t30.recettesPct)} du PIB (Insee, S11). En 2030, le programme porte les recettes publiques à{' '}
      {fmtPct(p30.recettesPct)} du PIB ({fmtNombre(ecart, 1, true)} {unite}) : prélèvements nouveaux, recettes induites, régularisation (si active),
      effet direct électricité et CADES uniquement si l’option hors norme Maastricht est cochée.
    </>
  )
}

function NoteDepenses({ t }: { t: Trajectoires }) {
  const p30 = t.programme.find((p) => p.annee === 2030)!
  const t30 = t.tendanciel.find((p) => p.annee === 2030)!
  const ecart = p30.depensesPct - t30.depensesPct
  const unite = Math.abs(ecart) < 2 ? 'point' : 'points'
  return (
    <>
      Départ à {fmtPct(t.tendanciel[0].depensesPct)} du PIB en 2026 (52,2 % recettes + 5,5 % déficit ; {fmtPct(t30.depensesPct)} en tendanciel 2030 avec refinancement endogène de la dette). En 2030, les dépenses totales atteignent{' '}
      {fmtPct(p30.depensesPct)} du PIB ({fmtNombre(ecart, 1, true)} {unite}) : dépenses primaires (nouvelles, nouveaux habitants, bonification, nettes des coûts évités)
      plus la charge d’intérêts nette dynamique (Recettes − Dépenses = Solde).
    </>
  )
}

function NoteInterets({ t }: { t: Trajectoires }) {
  const p35 = t.programme[t.programme.length - 1]
  const t35 = t.tendanciel[t.tendanciel.length - 1]
  const ecart = p35.chargeInterets - t35.chargeInterets
  return (
    <>
      Refinancement progressif sur la maturité moyenne AFT ({fmtNombre(hv('maturiteDetteAft'), 1)} ans, S55) + financement du déficit annuel + rachat d’Engie (~48 Md€ en 2028),
      net des économies d’intérêts des leviers monétaires (dont le gel BCE sur stock Eurosystème amorti : {fmtMd(p35.stockBce)} restants en {p35.annee}).
      En {p35.annee} : {fmtMd(p35.chargeInterets)} ({fmtPct(p35.chargeInteretsPct)} du PIB), soit {fmtMd(ecart, { signe: true })} par rapport au tendanciel ({fmtMd(t35.chargeInterets)}).
    </>
  )
}

function NoteOat({ t, sensSpread }: { t: Trajectoires; sensSpread: number }) {
  const p35 = t.programme[t.programme.length - 1]
  const t35 = t.tendanciel[t.tendanciel.length - 1]
  const ecartPdb = Math.round((p35.tauxOatPct - t35.tauxOatPct) * 100)
  return (
    <>
      Prime de risque symétrique calibrée sur Laubach 2009 (S56 : +2,5 pdb/pt dette portés à +4,0 pdb au-delà de 130 %, +18 pdb/pt déficit) et Borgy et al. 2011 (S57 : Canal 1 déficit primaire &gt; +0,8 pt, Canal 2 conflit juridique UE jusqu’à +35 pdb à traités constants, atténuation symétrique partMarchePrive = 0,60 sous planchers Trésor complets),
      avec sensibilité à {fmtNombre(sensSpread, 1)}x. En {p35.annee} : {fmtPct(p35.tauxOatPct, 2)} contre {fmtPct(t35.tauxOatPct, 2)} en tendanciel ({ecartPdb >= 0 ? `+${ecartPdb}` : ecartPdb} pdb).
    </>
  )
}

function ImpactMarcheTravail({
  avec,
  sans,
  offreElastique,
  tauxRecettesActivitePct,
  onBasculer,
}: {
  avec: Trajectoires
  sans: Trajectoires
  offreElastique: boolean
  tauxRecettesActivitePct: number
  onBasculer: (offreElastique: boolean) => void
}) {
  const a35 = avec.programme[avec.programme.length - 1]
  const s35 = sans.programme[sans.programme.length - 1]
  const e35 = avec.effets[avec.effets.length - 1]
  const dPib = a35.pib - s35.pib
  const dDef = a35.soldePct - s35.soldePct
  const dDette = a35.dettePct - s35.dettePct
  const dChom = a35.tauxChomagePct - s35.tauxChomagePct
  return (
    <div className="mt-5 rounded-xl border border-line bg-surface-alt p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold">
          Impact isolé des contraintes de main-d’œuvre et des migrations en 2035
        </h3>
        <button
          type="button"
          onClick={() => onBasculer(!offreElastique)}
          className="rounded-lg border border-brand/40 bg-surface px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-soft"
        >
          {offreElastique ? 'Revenir en marché du travail contraint par métiers' : 'Tester en offre de travail élastique'}
        </button>
      </div>
      <p className="mt-1 text-xs text-ink-soft">
        Comparaison à réglages identiques entre un marché du travail contraint par métiers (tensions ROME, canal offre migratoire {fmtMd(e35.deltaPibMigration, { signe: true })} de PIB et {fmtNombre(e35.deltaPibMigration * (tauxRecettesActivitePct / 100), 1, true)} Md€ de recettes induites en 2035,
        dépenses des nouveaux habitants {fmtMd(-e35.depensesNouveauxHabitants, { signe: true })} en 2035, cotisations de régularisation {fmtMd(e35.recettesRegularisation, { signe: true })} en 2035) et une offre de travail élastique (emplois pourvus sans goulot sectoriel ni flux migratoire supplémentaire).
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-lg bg-surface p-2.5">
          <span className="block text-ink-soft">PIB 2035 (écart)</span>
          <strong className="nombre text-sm text-ink">{fmtMd(dPib, { signe: true })}</strong>
          <span className="block text-[11px] text-ink-soft">Contraint {fmtMd(a35.pib, { decimales: 0 })} / Élastique {fmtMd(s35.pib, { decimales: 0 })}</span>
        </div>
        <div className="rounded-lg bg-surface p-2.5">
          <span className="block text-ink-soft">Déficit / PIB 2035</span>
          <strong className="nombre text-sm text-ink">{fmtNombre(dDef, 2, true)} pt</strong>
          <span className="block text-[11px] text-ink-soft">Contraint {fmtPct(a35.soldePct, 2)} / Élastique {fmtPct(s35.soldePct, 2)}</span>
        </div>
        <div className="rounded-lg bg-surface p-2.5">
          <span className="block text-ink-soft">Dette / PIB 2035</span>
          <strong className="nombre text-sm text-ink">{fmtNombre(dDette, 2, true)} pt</strong>
          <span className="block text-[11px] text-ink-soft">Contraint {fmtPct(a35.dettePct)} / Élastique {fmtPct(s35.dettePct)}</span>
        </div>
        <div className="rounded-lg bg-surface p-2.5">
          <span className="block text-ink-soft">Chômage BIT 2035</span>
          <strong className="nombre text-sm text-ink">{fmtNombre(dChom, 2, true)} pt</strong>
          <span className="block text-[11px] text-ink-soft">Contraint {fmtPct(a35.tauxChomagePct)} / Élastique {fmtPct(s35.tauxChomagePct)}</span>
        </div>
      </div>
    </div>
  )
}

const ANNEES_EFFET = ANNEES.filter((a) => a >= 2027)
const DEBUT = ANNEES[0]
const FIN = ANNEES[ANNEES.length - 1]
const PERIODE = `${DEBUT}-${FIN}`

function DecompositionEffet({ t, params }: { t: Trajectoires; params: SimulationParams }) {
  const effets = ANNEES_EFFET.map((a) => t.effets.find((e) => e.annee === a)!)
  const points = ANNEES_EFFET.map((a) => {
    const prog = t.programme.find((p) => p.annee === a)!
    const tend = t.tendanciel.find((p) => p.annee === a)!
    return prog.soldePct - tend.soldePct
  })
  const md = (v: number) => fmtNombre(v, 1, true)
  const theta = fmtNombre(params.tauxRecettesActivitePct, 0)
  const solde: [string, (e: (typeof effets)[number]) => number][] = [
    ['Prélèvements nouveaux (proportionnels au PIB avec programme)', (e) => e.prelevements],
    [`Recettes sur le surcroît d’activité (${theta} centimes par euro de PIB)`, (e) => e.recettesInduites],
    ['Coûts évités', (e) => e.coutsEvites],
    ['Leviers monétaires et financiers (gel BCE amorti, primaire BCE, Trésor, CADES si cochée)', (e) => e.leviers],
    ['Électricité à prix régulé : effet direct (impôt sur les sociétés, dividende d’EDF, TVA)', (e) => e.electriciteDirect],
    ['Dépenses nouvelles primaires', (e) => -e.depenses],
    ['Dépenses des nouveaux habitants (immigration de travail)', (e) => -e.depensesNouveauxHabitants],
    ['Régularisation : cotisations des personnes régularisées en emploi', (e) => e.recettesRegularisation],
    ['Bonification du pôle public bancaire (friction)', (e) => -e.frictions],
    ['Écart de charge d’intérêts de marché et spreads OAT (dette + Engie + Borgy/Laubach)', (e) => -e.deltaInteretsMarche],
  ]
  const pib: [string, (e: (typeof effets)[number]) => number][] = [
    ['dont investissements des filières × multiplicateur × cycle × ratio FBCF (32,3 % importé)', (e) => e.deltaPibFilieres],
    ['dont dépenses courantes (ajustées du cycle)', (e) => e.deltaPibDepensesCourantes],
    ['dont activité freinée par les prélèvements nouveaux', (e) => e.deltaPibRecessif],
    [`dont capacités de production (capital accumulé × ${fmtNombre(params.rendementCapitalPct, 0)} %)`, (e) => e.deltaPibOffre],
    ['dont baisse de la facture d’électricité (+0,14 × baisse de la facture)', (e) => e.deltaPibElectricite],
    [`dont report de la demande vers des produits français (${fmtNombre(params.substitutionImports, 2)} pt/pt PIB)`, (e) => e.deltaPibSubstitution],
    ['dont canal offre population active migratoire (θ_mig = 0,95, Ortega & Peri / FMI)', (e) => e.deltaPibMigration],
  ]
  const finance: [string, (e: (typeof effets)[number]) => string][] = [
    ['Charge d’intérêts nette payée (Md€ courants)', (e) => fmtNombre(e.interets, 1)],
    ['Charge d’intérêts tendancielle (Md€ courants)', (e) => fmtNombre(e.interetsTendanciel, 1)],
    ['Taux d’émission OAT 10 ans marginal (%)', (e) => fmtNombre(e.tauxOatPct, 2)],
    ['Stock Eurosystème (PSPP + PEPP) amorti restant (Md€)', (e) => fmtNombre(e.stockBce, 1)],
  ]
  const personnes: [string, (e: (typeof effets)[number]) => number][] = [
    ['Emplois directs du programme à pourvoir (hors emplois induits)', (e) => e.emploisDirectsCrees],
    ['dont pourvus par des chômeurs du métier', (e) => e.emploisPourvusChomeurs],
    ['dont pourvus par des travailleurs immigrés', (e) => e.travailleursImmigres],
    ['dont non créés, faute de chômeur ni de nouvel arrivant', (e) => e.emploisNonCrees],
    ['Emplois induits par le multiplicateur (supposés pourvus par des chômeurs)', (e) => e.emploisInduitsPourvusChomeurs],
    ['Migrants nets supplémentaires (stock, travailleurs ÷ 0,7)', (e) => e.migrantsSupplementaires],
    ['Solde migratoire supplémentaire de l’année', (e) => e.soldeMigratoireSupplementaire],
  ]
  const arrivees = effets.filter((e) => e.annee >= 2028).reduce((somme, e) => somme + e.soldeMigratoireSupplementaire, 0) / effets.filter((e) => e.annee >= 2028).length
  const ecartes = effets.filter((e) => e.gainEcarte !== null)
  const cellule = 'nombre px-2 py-1 text-right'
  const entete = (
    <tr className="border-b border-line">
      <th scope="col" className="px-2 py-1.5 font-semibold">Md€ courants</th>
      {ANNEES_EFFET.map((a) => (
        <th key={a} scope="col" className="px-2 py-1.5 text-right font-semibold">{a}</th>
      ))}
    </tr>
  )
  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold">D’où vient l’effet du programme sur le solde public</h3>
      <p className="mt-1 text-xs text-ink-soft">
        Chaque ligne s’ajoute au solde tendanciel ; leur somme donne l’effet total (identité exacte Recettes − Dépenses = Solde).
        Les écarts d’intérêts de marché intègrent le refinancement AFT (8,5 ans), le rachat d’Engie et les spreads OAT Borgy/Laubach, sans double compte.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-xs sm:text-sm">
          <caption className="sr-only">Décomposition annuelle de l’effet du programme sur le solde public et du surcroît de PIB, en milliards d’euros courants</caption>
          <thead>{entete}</thead>
          <tbody>
            {solde.map(([libelle, f]) => (
              <tr key={libelle} className="border-b border-line/60">
                <th scope="row" className="px-2 py-1 font-medium">{libelle}</th>
                {effets.map((e) => <td key={e.annee} className={cellule}>{md(f(e))}</td>)}
              </tr>
            ))}
            <tr className="border-b border-line font-bold">
              <th scope="row" className="px-2 py-1">Effet total sur le solde</th>
              {effets.map((e) => <td key={e.annee} className={cellule}>{md(e.effet)}</td>)}
            </tr>
            <tr className="border-b border-line">
              <th scope="row" className="px-2 py-1 font-medium">Amélioration du solde, points de PIB</th>
              {points.map((v, i) => <td key={ANNEES_EFFET[i]} className={cellule}>{fmtNombre(v, 2, true)}</td>)}
            </tr>
            <tr className="border-b border-line/60">
              <th scope="row" className="px-2 pb-1 pt-3 font-semibold">Dette, intérêts et stock BCE</th>
              {effets.map((e) => <td key={e.annee} className={`${cellule} pt-3`} aria-hidden="true" />)}
            </tr>
            {finance.map(([libelle, f]) => (
              <tr key={libelle} className="border-b border-line/60 text-ink-soft">
                <th scope="row" className="py-1 pl-5 pr-2 font-normal">{libelle}</th>
                {effets.map((e) => <td key={e.annee} className={cellule}>{f(e)}</td>)}
              </tr>
            ))}
            <tr className="border-b border-line/60">
              <th scope="row" className="px-2 pb-1 pt-3 font-semibold">Surcroît de PIB dû au programme</th>
              {effets.map((e) => <td key={e.annee} className={`${cellule} pt-3 font-semibold`}>{md(e.deltaPib)}</td>)}
            </tr>
            {pib.map(([libelle, f]) => (
              <tr key={libelle} className="border-b border-line/60 text-ink-soft">
                <th scope="row" className="py-1 pl-5 pr-2 font-normal">{libelle}</th>
                {effets.map((e) => <td key={e.annee} className={cellule}>{md(f(e))}</td>)}
              </tr>
            ))}
            <tr className="border-b border-line/60">
              <th scope="row" className="px-2 pb-1 pt-3 font-semibold">Main-d’œuvre (nombre de personnes)</th>
              {effets.map((e) => <td key={e.annee} className={`${cellule} pt-3`} aria-hidden="true" />)}
            </tr>
            {personnes.map(([libelle, f]) => (
              <tr key={libelle} className="border-b border-line/60 text-ink-soft">
                <th scope="row" className="px-2 py-1 font-normal">{libelle}</th>
                {effets.map((e) => <td key={e.annee} className={cellule}>{fmtNombre(f(e), 0)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {params.modulesMainOeuvreActifs && (
        <p className="mt-2 text-xs text-ink-soft">
          Arrivées nettes supplémentaires : {fmtNombre(Math.round(arrivees / 1000) * 1000, 0)} par an en moyenne de 2028 à {FIN}, en plus des 150 000 par an du scénario central de l’Insee.
        </p>
      )}
      <p className="mt-2 text-xs text-ink-soft">
        Pour mémoire, le moteur statique (cascade ci-dessus, année pleine de référence 2030 en euros 2027) donne {fmtMd(t.composantesAn1.soldeMoteur, { signe: true, decimales: 1 })} en An 1 et{' '}
        {fmtMd(t.composantesAP.soldeMoteur, { signe: true, decimales: 1 })} en année pleine. La trajectoire en diffère par l’étalement de l’investissement sur {params.dureeMonteeInvestissement} ans,
        l’atténuation conjoncturelle du multiplicateur, l’amortissement annuel du stock BCE et la dynamique cumulée d’intérêts et de spreads OAT.
      </p>
      {ecartes.length > 0 && (
        <p className="mt-2 text-xs text-ink-soft">
          Garde-fou : en {ecartes.map((e) => e.annee).join(', ')}, l’effet durable des investissements et le report de la demande sont tous deux positifs ;
          seul le plus grand est retenu, l’autre est mis à 0 dans le tableau.
        </p>
      )}
    </div>
  )
}

function ReperePremiereAnnee({ t, onMethodologie }: { t: Trajectoires; onMethodologie: () => void }) {
  return (
    <aside aria-labelledby="repere-cadrage" className="rounded-xl border border-line bg-surface-alt p-4 text-sm shadow-sm">
      <h2 id="repere-cadrage" className="text-sm font-bold">Repère : cadrage officiel de première année (2027)</h2>
      <p className="mt-1 text-ink-soft">
        À lire avec esprit critique : ce n’est pas un chiffrage du programme sur la durée, que le simulateur évalue jusqu’en 2035.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
        <li>
          Montants du cadrage (S1) : <strong className="nombre text-ink">{fmtMd(hv('depensesAn1'))}</strong> de dépenses et{' '}
          <strong className="nombre text-ink">{fmtMd(hv('recettesAn1'))}</strong> de recettes en première année.
        </li>
        <li>
          Solde calculé par le moteur statique pour la première année avec les réglages actuels :{' '}
          <strong className="nombre text-ink">{fmtMd(t.composantesAn1.soldeMoteur, { signe: true, decimales: 1 })}</strong> (euros 2027).
        </li>
        <li>
          Six corrections structurelles appliquées par rapport au modèle d’origine : bonification du pôle bancaire, neutralité comptable CADES (SEC 2010),
          part budgétaire des coûts évités, effet récessif des prélèvements, spreads OAT dynamiques (Borgy/Laubach) et contenu en importations de la FBCF (32,3 %, S37).
        </li>
      </ul>
      <p className="mt-2">
        <button type="button" onClick={onMethodologie} className="font-semibold text-brand underline">
          Voir la méthodologie et les sources
        </button>
      </p>
    </aside>
  )
}

export function SimulateurTab({ etat, modele }: { etat: Etat; modele: Modele }) {
  const {
    params,
    setParam,
    appliquerScenario,
    rho,
    setRho,
    scenarioActif,
    offreElastique,
    changerMarcheTravail,
    reinitialiser,
    reinitialisable,
    setOnglet,
  } = etat
  const { resultat: r, trajectoires: t, trajectoiresMarcheContraint, trajectoiresOffreElastique, resumesPresets } = modele
  const gel = params.gelBcePct > 0
  return (
    <div className="space-y-5">
      <Carte>
        <h2 className="text-xl font-extrabold">Explorer les effets budgétaires et macroéconomiques du chiffrage AEC 2027</h2>
        <div className="mt-2 max-w-4xl space-y-2 text-sm text-ink-soft">
          <p>
            Ce simulateur s’appuie sur le socle macroéconomique du 27/11/2026 (Insee T3 2026 à −0,2 %, acquis 2026 à +0,1 %, Commission européenne automne 2026 et DSM 2025 : dette fin 2026 à 119,2 % du PIB, 141,2 % en 2035 sans réforme avec déflateur cible BCE 2,0 % et intérêts endogènes)
            et propose trois scénarios de référence en comptabilité consolidée (Maastricht), tout en permettant d’ajuster chaque paramètre :
            11 filières d’investissement, Monte-Carlo (5 000 tirages), électricité régulée, rachat d’Engie portant intérêt, contrainte de main-d’œuvre et régularisation.
          </p>
          <p>
            Chaque curseur correspond à une hypothèse explicite et chaque chiffre est calculé par le moteur.{' '}
            <button type="button" onClick={() => setOnglet('methodologie')} className="font-semibold text-brand underline">
              Lire la méthodologie et les sources
            </button>
            .
          </p>
        </div>
      </Carte>

      <Carte>
        <Presets
          actif={scenarioActif}
          offreElastique={offreElastique}
          resumes={resumesPresets}
          onChoisir={(c) => appliquerScenario(c, offreElastique)}
          onChangerMarcheTravail={changerMarcheTravail}
          onReinitialiser={reinitialiser}
          reinitialisable={reinitialisable}
        />
      </Carte>

      <KpiCards modele={modele} />

      <ReperePremiereAnnee t={t} onMethodologie={() => setOnglet('methodologie')} />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex justify-end lg:col-span-2 lg:-mb-2">
          <BoutonReinitialiser onClick={reinitialiser} actif={reinitialisable} compact />
        </div>
        <CurseursEconomie params={params} r={r} setParam={setParam} />
        <CurseursLeviers params={params} r={r} setParam={setParam} />
      </div>

      <HypothesesAvancees params={params} rho={rho} setRho={setRho} setParam={setParam} bonificationMd={r.frictions.bonification} />

      <Carte titre="Du solde sans réforme au solde avec réforme : décomposition (année pleine, référence 2030)">
        <p className="mb-3 text-sm text-ink-soft">Chaque barre est une composante du solde consolidé APU (Md€/an, euros 2027). Sur mobile, le graphique défile horizontalement.</p>
        <Cascade resultat={r} />
      </Carte>

      <Carte titre={`Trajectoire ${PERIODE}`}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Courbes
            titre="Croissance du PIB en volume, % par an"
            description={`Croissance annuelle du PIB hors inflation de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="% par an"
            note={<NoteCroissance t={t} rendementPct={params.rendementCapitalPct} substitution={params.substitutionImports} dureeInvest={params.dureeMonteeInvestissement} />}
            domaine={[0, 2]}
            decimales={1}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.croissanceReellePct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.croissanceReellePct) },
            ]}
          />
          <Courbes
            titre="Taux de chômage (BIT), % de la population active"
            description={`Taux de chômage au sens du BIT de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="% des actifs"
            note={<NoteChomage t={t} modulesActifs={params.modulesMainOeuvreActifs} />}
            domaine={[5, 9]}
            pasGraduation={1}
            decimales={1}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.tauxChomagePct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.tauxChomagePct) },
            ]}
          />
          <Courbes
            titre="Recettes publiques, % du PIB"
            description={`Recettes des administrations publiques en pourcentage du PIB de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="% du PIB"
            note={<NoteRecettes t={t} />}
            domaine={[50, 62]}
            decimales={1}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.recettesPct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.recettesPct) },
            ]}
          />
          <Courbes
            titre="Dépenses publiques, % du PIB"
            description={`Dépenses des administrations publiques en pourcentage du PIB de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="% du PIB"
            note={<NoteDepenses t={t} />}
            domaine={[52, 66]}
            decimales={1}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.depensesPct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.depensesPct) },
            ]}
          />
          <Courbes
            titre="Déficit public, % du PIB"
            description={`Solde public en pourcentage du PIB de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="% du PIB"
            note={<NoteDeficit t={t} />}
            domaine={[-7, 0]}
            pasGraduation={1}
            decimales={1}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.soldePct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.soldePct) },
            ]}
          />
          <Courbes
            titre="Dette publique, % du PIB"
            description={`Dette publique en pourcentage du PIB de ${DEBUT} à ${FIN}, avec le programme, en tendanciel et hors stock BCE gelé amorti.`}
            annees={ANNEES}
            unite="% du PIB"
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.dettePct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.dettePct) },
              ...(gel
                ? [{ nom: 'Dette hors stock BCE gelé amorti (non Maastricht)', couleur: 'var(--color-negatif)', pointille: true, valeurs: t.programme.map((p) => p.detteHorsBcePct) }]
                : []),
            ]}
          />
          <Courbes
            titre="Charge d’intérêts de la dette, Md€ courants"
            description={`Charge d’intérêts nette payée sur la dette publique de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="Md€"
            note={<NoteInterets t={t} />}
            decimales={1}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.chargeInterets) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.chargeInterets) },
            ]}
          />
          <Courbes
            titre="Taux d’émission OAT 10 ans marginal, %"
            description={`Taux d’émission OAT 10 ans avec prime de risque souveraine de ${DEBUT} à ${FIN}, avec le programme et en tendanciel.`}
            annees={ANNEES}
            unite="%"
            note={<NoteOat t={t} sensSpread={params.sensibiliteSpread} />}
            domaine={[2, 5]}
            decimales={2}
            series={[
              { nom: 'Avec le programme', couleur: 'var(--color-brand)', valeurs: t.programme.map((p) => p.tauxOatPct) },
              { nom: 'Tendanciel', couleur: 'var(--color-ink-soft)', pointille: true, valeurs: t.tendanciel.map((p) => p.tauxOatPct) },
            ]}
          />
        </div>
        <ImpactMarcheTravail
          avec={trajectoiresMarcheContraint}
          sans={trajectoiresOffreElastique}
          offreElastique={offreElastique}
          tauxRecettesActivitePct={params.tauxRecettesActivitePct}
          onBasculer={changerMarcheTravail}
        />
        <DecompositionEffet t={t} params={params} />
        <div className="mt-4 space-y-1 text-xs text-ink-soft">
          <p>
            Socle tendanciel (référence 27/11/2026) : PIB 2025 de {fmtNombre(hv('pib2025'), 1)} Md€ (Insee, S10), T3 2026 révisé à −0,2 % (récession technique),
            acquis 2026 à {fmtPct(hv('croissance2026'))} (Insee, S53), {fmtPct(hv('croissance2027'))} en 2027, {fmtPct(hv('croissance2028'))} en 2028 et {fmtPct(hv('croissance2029'))} en 2029 (Commission européenne, S54),
            puis {fmtPct(params.croissanceLongTermePct, 2)} par an dès 2030 (réglable ; moyenne 2027-2035 : +1,03 %/an), déflateur à {fmtPct(params.inflationPct)} dès 2029 (1,66 % / 1,53 % / 2,48 % en 2026-2028),
            recettes à {fmtPct(hv('tauxRecettesPubliques'))} du PIB (S11), déficit tendanciel de 5,5 % (2026), 5,4 % (2027) et 5,7 % (2028) puis intérêts endogènes dès 2029 ({fmtPct(-t.tendanciel[6].soldePct)} en 2032, {fmtPct(-t.tendanciel[9].soldePct)} en {FIN}),
            dette fin 2026 à {fmtPct(hv('dette2026Pct'))} du PIB (convergeant vers {fmtPct(t.tendanciel[t.tendanciel.length - 1].dettePct)} en {FIN}),
            chômage BIT à {fmtPct(hv('tauxChomage2026'))} (S51), taux d’épargne à {fmtPct(hv('tauxEpargne2026'))} et TUC à {fmtPct(hv('tuc2026'))}.
          </p>
          <p>
            Intérêts, spreads OAT et stock BCE : refinancement au taux marginal OAT (maturité AFT {fmtNombre(hv('maturiteDetteAft'), 1)} ans, S55), prime de risque OAT symétrique calibrée sur Laubach (S56) et Borgy et al. (S57),
            et amortissement linéaire nominal du stock Eurosystème (−60 Md€/an : 597,0 Md€ fin 2026 → {fmtMd(hv('stockBce2030'))} en 2030 → {fmtMd(t.programme[t.programme.length - 1].stockBce)} en {FIN}).
            Rachat d’Engie ({fmtMd(hv('coutRachatEngie'))} en 2028) : {params.rachatEngie ? 'actif et portant intérêt au taux marginal OAT dès 2028 (demi-année à l’émission).' : 'désactivé.'}
          </p>
        </div>
      </Carte>
    </div>
  )
}
