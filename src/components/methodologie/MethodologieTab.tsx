import type { ReactNode } from 'react'
import { HYPOTHESES } from '../../data/hypotheses'
import { SCENARIOS } from '../../data/scenarios'
import { DATE_SOCLE_MACRO, DATE_VERIFICATION, PLANS_INVESTISSEMENT_URL, PLANS_THEMATIQUES_URL, SOURCES, STATUTS, type SourceId, type StatutFiabilite } from '../../data/sources'
import { NOTE_BONIFICATION, NOTE_SECTEURS } from '../../data/poleBancaire'
import { fmtMd, fmtNombre, fmtPct, fmtValeurUnite } from '../../lib/format'
import type { CleCorrection } from '../../model/types'
import type { Modele } from '../../state/useModele'
import { MENTION_INDEPENDANCE } from '../layout/PiedDePage'
import { Badge } from '../ui/Badge'
import { Avertissement, Carte } from '../ui/Carte'
import { RefSources } from '../ui/RefSources'

const CORRECTIONS: Record<CleCorrection, { titre: string; texte: string }> = {
  bonification: {
    titre: 'Bonification du Pôle bancaire : double compte supprimé',
    texte: 'Le levier primaire à 0 % comptait 8 Md€ en gain alors que la bonification est déjà une friction évitée. Seuls 6,5 Md€ restent en gain ; la bonification est comptée en friction aussi en An 1 (au prorata de la montée en charge et des prêts effectivement empruntés).',
  },
  cades: {
    titre: 'CADES : neutralité comptable consolidée (SEC 2010 / Maastricht, active par défaut)',
    texte: 'Active par défaut dans les 3 préréglages (0 Md€ dans le solde consolidé APU). La CRDS figurant déjà dans les 52,2 % de recettes publiques de base, sa réaffectation est un transfert interne entre administrations publiques (gain pour la Sécurité sociale, nul pour le déficit consolidé). L’option manuelle reste exposée à titre pédagogique avec l’avertissement « Hors norme Maastricht / double compte consolidé ».',
  },
  coutsEvites: {
    titre: 'Coûts évités : seule une part est budgétaire',
    texte: 'Les coûts évités n’étaient pas tous des recettes publiques (santé sur l’Assurance maladie, factures d’énergie des ménages, importations). Seule une part budgétaire (25 % par défaut) est comptée.',
  },
  effetRecessif: {
    titre: 'Effet récessif des prélèvements nouveaux',
    texte: 'Le modèle d’origine ignorait l’effet sur l’activité des prélèvements nouveaux (hors bascule des mutuelles), alors qu’il comptait les retours de l’investissement. Effet symétrique, avec un taux de retour fiscal recalé à 0,47 (semi-élasticité CE / OCDE / PFL 2026, S59).',
  },
  spreadDynamique: {
    titre: 'Spreads OAT dynamiques (remplacement du forfait de 11 Md€)',
    texte: 'Le forfait linéaire ad hoc de 11 Md€ × (1 − circuit du Trésor) du modèle d’origine est remplacé par une prime de risque souveraine OAT continue calibrée sur Laubach (2009, S56) et Borgy et al. (2011, S57), intégrée à la charge d’intérêts en trajectoire (refinancement AFT 8,5 ans) et sans double compte.',
  },
  fuiteFbcf: {
    titre: 'Contenu en importations de la FBCF (32,3 %, S37) et taux d’emprunt réel (x)',
    texte: 'Remplace la formule ad hoc de fuite commerciale par le surcroît réel de contenu en importations de l’investissement (32,3 % FBCF, Insee T13 S37, contre 22,0 % demande finale, S18 ; ratio domestique 0,868 ; écrêtement surchauffe > 1,2 % PIB à 68 %) et applique la part réellement empruntée des prêts du pôle public bancaire (60 % en Médian/Rupture, 100 % en Programme à 100 %) dès le moteur statique, en cohérence stricte avec la trajectoire.',
  },
}

function Tableau({ colonnes, children, legende }: { colonnes: string[]; children: ReactNode; legende: string }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${legende}, défilement horizontal possible`}>
      <table className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">{legende}</caption>
        <thead>
          <tr className="border-b-2 border-line bg-surface-alt">
            {colonnes.map((c) => <th key={c} scope="col" className="px-2 py-2 font-bold">{c}</th>)}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

const Eq = ({ children }: { children: ReactNode }) => <pre className="nombre overflow-x-auto rounded-lg bg-surface-alt p-3 text-xs leading-relaxed">{children}</pre>

export function MethodologieTab({ modele }: { modele: Modele }) {
  const { impacts, resultat } = modele
  const totalCorr = impacts.filter((i) => i.active).reduce((s, i) => s + i.marginal, 0)
  return (
    <div className="space-y-5">
      <Carte>
        <h2 className="text-xl font-extrabold">Méthodologie et sources</h2>
        <p className="mt-2 max-w-4xl text-sm text-ink-soft">
          Cette page décrit le moteur de calcul, les trois préréglages de référence, toutes les hypothèses,
          les six corrections apportées au modèle d’origine et les limites. Les affirmations rapportées sont attribuées au programme ; l’outil n’en garantit pas l’exactitude.{' '}
          <strong>{MENTION_INDEPENDANCE}</strong>
        </p>
      </Carte>

      <Avertissement titre="Origine des chiffres et statut de fiabilité">
        <p>
          Vérification des documents du programme effectuée le {DATE_VERIFICATION} sur melenchon2027.fr ; socle macroéconomique mis à niveau le {DATE_SOCLE_MACRO}.
          <strong> Sources officielles :</strong> cadrage budgétaire 2027 (S1), livrets d’investissement BTP/logement (S2), automobile (S3) et textile (S85), plans thématiques (Santé S5, Abolir la pauvreté S86, Féminisme S87, Enfance S88, Mer S89, Handicap S90, Eau S91, Ruralités S92, ESR S93), ressources du pôle public bancaire (S4),
          montant de la CADES (S6), titres publics français détenus par l’Eurosystème (S8, S9, 597,0 Md€ au 31/10/2026 ; S7 Banque de France et taux fixe moyen officiel des titres de politique monétaire à 0,68 %, S64), comptes nationaux Insee 2025 (S10, S11, dividendes reçus par les ménages S78),
          comptes nationaux trimestriels détaillés T3 2026 du 27/11/2026 (S53 : T3 révisé à −0,2 %, récession technique, acquis 2026 à +0,1 %), prévisions d’automne 2026 de la Commission européenne (S54 : 2026-2028) et Debt Sustainability Monitor 2025 (S58 : déflateur cible BCE 2,0 %/an dès 2029 et intérêts tendanciels endogènes),
          PLF 2027 (S14), maturité moyenne AFT de 8,5 ans (S55) et programme d’émissions/OATi (S65), chômage BIT T3 2026 à 8,2 % et population active (S51, S52), contenu en importations de la demande finale (22 %, S18) et de la FBCF (32,3 %, S37), demandeurs d’emploi DARES (S38).
          <strong> Hypothèses de modélisation sourcées :</strong> bloc dynamique d’intérêts au taux marginal OAT et spreads symétriques calibrés sur Laubach 2009 (S56) et Borgy et al. 2011 (S57), stabilisateurs automatiques recalés sur le Public Finance Lab 2026 (~0,57 pt de solde par pt de PIB, 47 centimes par euro, S59), multiplicateurs en bas de cycle (Gechert 2015/2018 S70–S71, Mésange S72, FR-BDF S73, FMI S15), recouvrement An 1 et fourchettes institutionnelles (S60, S61, Cour des comptes / IPP / France Stratégie / Kleven / DGFiP S80–S83), recettes AP recalibrées à 71 Md€ (dividendes 12, exonérations 14, mutuelles 23 sourcés S75–S81) et dépenses AP à 85 Md€ (S74–S77), leviers BCE/Trésor (S64–S69), amortissement linéaire nominal du stock BCE (−60 Md€/an),
          neutralité comptable consolidée SEC 2010 / Maastricht (CADES = 0 Md€), séparation juridique Paliers B et D, taux d’emprunt réel du pôle bancaire (60 % en Médian/Rupture, repère Funcas S19), montée en charge 10 ans, frontière investissement productif vs substitution (45 % à 2 %/an net, Pisani-Ferry &amp; Mahfouz S17 / DG Trésor S35),
          atténuation conjoncturelle du multiplicateur (−25 % de 2029 à 2035), écrêtement surchauffe FBCF (&gt; 1,2 % PIB, S37), électricité régulée (S20–S30), rachat d’Engie portant intérêt (S28, S29) et module main-d’œuvre/immigration/régularisation incluant le canal offre migratoire (θ_mig = 0,95, S40–S50, S62, S63).
          <strong> Hypothèses non sourcées conservées avec transparence :</strong> enveloppes (et emplois) des 8 filières sans livret LFI (repères I4CE/ADEME S84), coûts évités sectoriels, IR à 14 tranches + CSG progressive 2027 (22 Md€), répartition sectorielle par métiers (ROME) et constantes d’origine inactives dans le modèle corrigé.
        </p>
      </Avertissement>

      <Carte titre="Les 3 préréglages de référence">
        <Tableau
          legende="Paramètres clés des 3 préréglages de référence"
          colonnes={['Préréglage', 'Légende UI', 'Paliers D (Gel / Prim. / Planch.) & B (Sec. / Fléch.)', 'Recouvrement / AP', 'Prêts x / D / Mult.']}
        >
          {SCENARIOS.map((s) => (
            <tr key={s.cle} className="border-b border-line/70 align-top">
              <th scope="row" className="px-2 py-2 font-semibold">{s.libelle}</th>
              <td className="px-2 py-2 text-xs text-brand">{s.legende}</td>
              <td className="nombre px-2 py-2 text-xs">
                D : {fmtPct(s.params.gelBcePct, 0)} / {fmtPct(s.params.primaireBcePct, 0)} / {fmtPct(s.params.circuitTresorPct, 0)} · B : {fmtPct(s.params.bceSecondairePct, 0)} / {fmtPct(s.params.flechageEpargnePct, 0)}
              </td>
              <td className="nombre px-2 py-2 text-xs">
                {fmtPct(s.params.recouvrementPct, 1)} / {fmtPct(s.params.recettesAnneePleinePct, 0)}
              </td>
              <td className="nombre px-2 py-2 text-xs">
                {fmtPct(s.params.partPretsUtilisesPct, 0)} / {s.params.dureeMonteeInvestissement} ans / {fmtNombre(s.params.multiplicateur, 2)}x
              </td>
            </tr>
          ))}
        </Tableau>
        <p className="mt-2 text-xs text-ink-soft">
          Support URL direct : <code>?scenario=median</code> (par défaut), <code>?scenario=rupture</code> ou <code>?scenario=complet</code> (ajouter <code>&amp;mo=0</code> pour passer en offre de travail élastique, sans contraintes par métiers ni migrations).
          Déplacer un curseur manuel bascule automatiquement sur le badge <strong>Personnalisé</strong>.
        </p>
      </Carte>

      <Carte titre="Registre des sources officielles">
        <ul className="space-y-2 text-sm">
          {(Object.keys(SOURCES) as SourceId[]).map((id) => {
            const so = SOURCES[id]
            return (
              <li key={id} className="flex flex-wrap items-baseline gap-x-2">
                <RefSources refs={[id]} />
                <span>{so.titre}, {so.date}</span>
                <a href={so.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-brand underline">{so.url}</a>
                {so.precision && <span className="basis-full text-xs text-ink-soft">{so.precision}</span>}
                {so.urlHistorique && (
                  <span className="basis-full text-xs text-ink-soft">
                    Historique (CSV) : <a href={so.urlHistorique} target="_blank" rel="noopener noreferrer" className="break-all text-brand underline">{so.urlHistorique}</a>
                  </span>
                )}
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-xs text-ink-soft">
          Plans d’investissement productif (3 publiés : BTP/logement S2, automobile S3, textile S85) :{' '}
          <a href={PLANS_INVESTISSEMENT_URL} target="_blank" rel="noopener noreferrer" className="break-all text-brand underline">{PLANS_INVESTISSEMENT_URL}</a>.{' '}
          Plans thématiques (9 publiés : Santé S5, Abolir la pauvreté S86, Féminisme S87, Enfance S88, Mer S89, Handicap S90, Eau S91, Ruralités S92, ESR S93 ; sans tableau d’investissement global, utilisés pour les précisions de cibles et de périmètre) :{' '}
          <a href={PLANS_THEMATIQUES_URL} target="_blank" rel="noopener noreferrer" className="break-all text-brand underline">{PLANS_THEMATIQUES_URL}</a>.{' '}
          Vérification programme : {DATE_VERIFICATION} ; socle macroéconomique : {DATE_SOCLE_MACRO}.
        </p>
      </Carte>

      <Carte titre="Statuts de fiabilité">
        <ul className="space-y-2 text-sm">
          {(Object.keys(STATUTS) as StatutFiabilite[]).map((s) => (
            <li key={s} className="flex flex-wrap items-start gap-2"><Badge statut={s} /><span className="text-ink-soft">{STATUTS[s].description}</span></li>
          ))}
        </ul>
      </Carte>

      <Carte titre="Équations du moteur">
        <p className="mb-2 text-sm text-ink-soft">
          Unités : Md€/an. Le solde est la variation du solde des administrations publiques (consolidé, norme SEC 2010 / Maastricht) par rapport à la trajectoire sans réforme. Aucun arrondi intermédiaire.
          Le moteur statique affiche l’année pleine (référence 2030 en euros 2027) ; les composantes de première année (2027) alimentent la trajectoire 2026-2035. mult = multiplicateur ; ratio = mult / 1,45 ; x = part des prêts du pôle bancaire effectivement empruntée (60 % en Médian/Rupture, 100 % en Programme à 100 %).
        </p>
        <Eq>{`Invest. réalisé  = Σ (invest_f − (1 − x) × banque_f)       (subventions État inchangées à 100 %)
Dépenses         = 81,7 + (AP ? max(0 ; État_filières − 10) + 85 : 0)
Recettes cadrage = 106,4 × recouvrement                     (78,5 % en Médian/Rupture : TTF 50 %, fraude 45 %)
Recettes AP      = AP ? 71 × recettesAP% × (0,85 + 0,15 × recouvrement) : 0  (86 % → ~83,2 % effectif)
Retours courants = base × (AP ? 1 : 0,75) × ratio            (base = 28 Md€ : ~0,55 An 1 / 0,36 AP à 47 %)
ROI direct       = Invest. réalisé × échelle × min(1 ; mult) × 0,47 + retours courants  (échelle = AP ? 1 : 0,27)
ROI indirect     = Invest. réalisé × échelle × max(0 ; mult − 1) × 0,47
Coûts évités     = Σ (évités_f × réalisé_f/invest_f) × échelle × part budgétaire
Effet récessif   = − 0,22 × (Recettes cadrage + Recettes AP × 48/71) × 0,47
Stock BCE(t)     = max(0 ; 597,0 − 60 × (t − 2026))         (357,0 Md€ en 2030 ; 237,0 en 2032 ; 57,0 en 2035)
Gel BCE(t)       = rampeAP × (597,0 × 0,68 %) × (Stock BCE(t) ÷ 597,0) × gel   (nominal, non indexé ; ~2,4 Md€ en 2030, ~0,4 Md€ en 2035)
CADES consolidée = 0 par défaut (SEC 2010 / Maastricht) ; 19 × cades si option pédagogique cochée
BCE hors gel     = (5,5 × primaire_D + 1,0 × secondaire_B) × (AP ? 1 : 0,5)
Circuit Trésor   = (3,5 × fléchage_B + 5,0 × planchers_D) × (AP ? 1 : 0,5)
Fuite & surch.   = (Invest. réalisé × échelle × mult − PIB_FBCF_effectif) × 0,47  (FBCF 32,3 % S37 + surchauffe > 1,2 % PIB à 68 %)
Bonification     = Banque réalisée × taux × (1 − primaire_D) × échelle   (taux : 0 % par défaut)
Spread OAT (pts) = sensSpread × clamp(0,025×Δdette + 0,015×Δ(dette−130)+ + 0,18×Δdéf + Canal1 + Canal2 ; −0,35 ; 2,50) × partMarchePrive
                   Canal 1 (> +0,8 pt déf. prim.) : min(0,45 ; 0,35×(ΔdéfPrim−0,8)) ; Canal 2 (conflit UE en Médian) : ≤ +0,35 ;
                   partMarchePrive = 1 − 0,40 × planchers_D (0,60 symétrique en Rupture/100 %), plancher OAT = 1,0 %
Solde (statique) = Recettes − Dépenses + ROI direct + ROI indirect + Coûts évités
                   + Effet récessif + Leviers − (Bonification + Fuite & surch. + Spread OAT 2030)`}</Eq>

        <p className="mt-3 text-sm text-ink-soft">
          <strong>Socle tendanciel 2026-2035 (référence {DATE_SOCLE_MACRO}).</strong> PIB⁰<sub>t</sub> = PIB⁰<sub>t−1</sub> × (1 + g<sub>t</sub>)(1 + π<sub>t</sub>), avec
          PIB⁰<sub>2025</sub> = 2 991,1 Md€ (Insee, S10), g<sub>2026</sub> = +0,1 % (acquis après T3 révisé à −0,2 %, récession technique, Insee S53),
          g<sub>2027</sub> = +0,6 %, g<sub>2028</sub> = +1,4 % (Commission européenne automne 17/11/2026, S54), g<sub>2029</sub> = +1,0 % puis g<sub>t</sub> = +1,05 %/an de 2030 à 2035 (réglable ; moyenne 2027-2035 : +1,03 %/an),
          et déflateur du PIB π<sub>t</sub> = 1,66 % (2026), 1,53 % (2027), 2,48 % (2028, déduit des ratios CE S54), puis cible officielle BCE de 2,0 %/an dès 2029 (réglable, S58).
          Recettes⁰ = 52,2 % du PIB (S11) ; dépenses primaires⁰ = 55,1 % (2026) puis 54,6 % dès 2027 ; intérêts⁰ = 2,6 % (2026), 3,0 % (2027), 3,3 % (2028) puis endogènes dès 2029 par renouvellement du stock (maturité 8,5 ans, μ = 0,118) au taux OAT de marché → déficit tendanciel de −5,5 % (2026), −5,4 % (2027), −5,7 % (2028), puis −6,12 % (2030), −6,47 % (2032) et −6,93 % (2035, cohérent avec DSM 2025 S58 et PFL 2026 S59).
          Dette⁰ fin 2026 = 119,2 % du PIB (CE S54), passant à 133,0 % en 2032 et 141,2 % du PIB en 2035 sans réforme ; chômage BIT = 8,2 % (S51), taux d’épargne = 17,9 % et TUC = 81,5 % (S53).
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          <strong>Bloc dynamique d’intérêts au taux marginal OAT et spreads symétriques (sans double compte).</strong> En tendanciel, le taux OAT 10 ans part de 4,0 % (2026-2027) et reflue vers 3,8 % (2028), 3,7 % (2029) et 3,6 % (2030-2035),
          pour un taux apparent initial de 2,11 % fin 2026. Chaque année t ≥ 2027, la prime de risque OAT réagit symétriquement aux écarts de dette (+2,5 pdb/pt, portés continûment à +4,0 pdb au-delà de 130 %, Laubach S56 / Borgy et al. S57),
          de déficit (+18 pdb/pt), au Canal 1 de déficit primaire (&gt; +0,8 pt : +35 pdb/pt, max +45 pdb) et au Canal 2 de bras de fer juridique UE (jusqu’à +35 pdb en Médian à traités constants, 0 en Rupture et Programme à 100 % où l’obstacle juridique est levé par hypothèse).
          Sous planchers obligatoires complets du Trésor (Palier D = 100 %), la part exposée aux marchés privés vaut 0,60 (détention non-résidente ~53 %, BdF S7), atténuant symétriquement les spreads positifs et négatifs.
          Les écarts de dette cumulés et les rachats de titres hors déficit (Engie ~47,9 Md€ en 2028, demi-année d’intérêt à l’émission) sont valorisés au taux marginal OAT de marché r<sup>OAT</sup><sub>t</sub>,
          tandis que le spread se transmet au stock de base au rythme du renouvellement AFT (μ = 0,118, maturité 8,5 ans S55).
          En trajectoire, le forfait ad hoc de 11 Md€ est supprimé : tout le risque de spread passe par ce bloc d’intérêts, sans aucun double compte.
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          <strong>Amortissement linéaire du stock BCE (PSPP + PEPP).</strong> Le stock Eurosystème de 597,0 Md€ au 31/10/2026 (S8, S9, en baisse observée de 66,1 Md€ sur 10 mois en 2026)
          décroît linéairement en euros nominaux au rythme de 60 Md€/an : S<sub>BCE</sub>(t) = max(0 ; 597,0 − 60 × (t − 2026)), soit ~357,0 Md€ en 2030, ~237,0 Md€ en 2032 et ~57,0 Md€ en 2035.
          Lorsque le levier « Gel BCE » est activé, son gain nominal au taux fixe moyen officiel BdF de 0,68 % (S64) (non indexé sur l’inflation, 0 Md€ en espérance sur nouvelles OATi S65) reflète exactement le stock encore détenu (~2,4 Md€ en 2030, ~1,6 Md€ en 2032, ~0,4 Md€ en 2035).
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          <strong>Investissement productif vs substitution, contenu en importations FBCF (32,3 %) et sensibilité conjoncturelle.</strong> Conformément au tableau Insee T13 (S37 : 32,3 % d’importations sur la FBCF contre 22,0 % sur la demande finale totale, S18),
          le surcroît de PIB des investissements des filières intègre le ratio domestique (1 − 32,3 %) ÷ (1 − 22,0 %) ≈ 0,868 ainsi qu’un écrêtement de surchauffe capacité/équipements au-delà de 1,2 % du PIB (rétention domestique 68 % sur la tranche excédentaire).
          Pour refléter la sortie progressive du bas de cycle 2026 (TUC 81,5 %, épargne 17,9 %), le multiplicateur joue pleinement en 2027-2028 puis s’atténue linéairement jusqu’à −25 % en 2035 à mesure que l’écart de production se referme.
          Selon la frontière de Pisani-Ferry &amp; Mahfouz (2023, S17) et de la DG Trésor (2025, S35), le rendement net du capital productif (r = 2 %/an par défaut) porte uniquement sur la part d’ajout net de capacité productive (45 % des investissements des filières ; rendement net nul sur les 55 % de substitution d’actifs),
          avec garde-fou de non-cumul face au report de la demande (α = 0,45, S18, S31).
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          <strong>Identités comptables et bouclage (trajectoire).</strong> Chaque année t :
          Recettes<sub>t</sub> = Recettes⁰<sub>t</sub> + prélèvements nouveaux + θ × ΔPIB<sub>t</sub> + effet direct électricité + régularisation + CADES (si cochée) ;
          Dépenses<sub>t</sub> = (Dépenses⁰<sub>t</sub> − Intérêts⁰<sub>t</sub>) + dépenses nouvelles + nouveaux habitants + bonification − coûts évités + Intérêts<sub>t</sub> ;
          Solde<sub>t</sub> = Recettes<sub>t</sub> − Dépenses<sub>t</sub> ; Dette<sub>t</sub> = Dette<sub>t−1</sub> − Solde<sub>t</sub> + Engie<sub>t</sub>.
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          <strong>Monte-Carlo (5 000 tirages reproductibles).</strong> Générateur mulberry32 à graine fixe (20270). Chaque filière suit une loi split-normale calée sur ses P10/P50/P90 avec corrélation par facteur commun (ρ = 0,5 par défaut),
          en appliquant la part réalisée des prêts du pôle bancaire (x) et les 6 corrections du moteur statique.
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          <strong>Main-d’œuvre, immigration de travail, régularisation et chômage (BIT).</strong> Départ à 8,2 % de chômage BIT (Insee T3 2026, S51) sur 31,83 millions d’actifs (S52).
          Lorsque le module propre au simulateur est actif (par défaut), les emplois directs des filières soumis à contrainte par groupe de métiers (18 groupes ROME, DARES 09/2026 S38, k = 25 % mobilisables)
          que les chômeurs du métier ne pourvoient pas sont couverts par une immigration de travail (φ = 100 %, 0,7 actif par migrant net S42 ; dépense publique variable de 21 300 € par habitant en euros 2025, OCDE S45–S46),
          tandis que l’expansion nette de population active alimente le canal offre migratoire sur le PIB potentiel (θ<sub>mig</sub> = 0,95, lissage 0,85, Ortega &amp; Peri / FMI S62, d’Albis et al. S63 : ΔPIB<sub>mig</sub> = 0,95 × ΔpopActiveLissée × PIB⁰, générant 47 % de recettes publiques induites),
          et la régularisation de 410 000 personnes à partir de 2028 rapporte 61,9 % × 55 % × 14 570 € par personne (S44, S45, S48–S50).
          Le sélecteur « Marché du travail : Offre élastique » désactive ce bloc (goulot métiers, canal offre migratoire, dépenses nouveaux habitants et régularisation) afin d’isoler le pur effet budgétaire et macroéconomique sans tension sectorielle sur la main-d’œuvre.
        </p>
      </Carte>

      <Carte titre="Corrections par rapport au modèle d’origine (impact sur le scénario actif, année pleine)">
        <Tableau legende="Corrections et impact chiffré" colonnes={['Correction', 'Justification', 'Impact marginal sur le solde', 'Impact isolé']}>
          {impacts.map((i) => (
            <tr key={i.cle} className="border-b border-line/70 align-top">
              <th scope="row" className="px-2 py-2 font-semibold">{CORRECTIONS[i.cle].titre}</th>
              <td className="px-2 py-2 text-xs text-ink-soft">{CORRECTIONS[i.cle].texte}</td>
              <td className="nombre px-2 py-2 text-right">
                {fmtMd(i.marginal, { signe: true })}
                {!i.active && <div className="font-sans text-xs font-normal text-ink-soft">désactivée manuellement</div>}
              </td>
              <td className="nombre px-2 py-2 text-right">{fmtMd(i.isole, { signe: true })}</td>
            </tr>
          ))}
          <tr className="bg-surface-alt font-bold">
            <th scope="row" className="px-2 py-2" colSpan={2}>Somme des impacts des corrections actives · solde affiché</th>
            <td className="nombre px-2 py-2 text-right">{fmtMd(totalCorr, { signe: true })}</td>
            <td className="nombre px-2 py-2 text-right">{fmtMd(resultat.solde, { signe: true })}</td>
          </tr>
        </Tableau>
        <p className="mt-2 text-xs text-ink-soft">
          Impact marginal : solde avec toutes les corrections − solde en retirant celle-ci. Impact isolé : solde avec cette seule correction − solde du modèle d’origine (Gemini).
          Les valeurs se recalculent dynamiquement selon le préréglage et les curseurs actifs.
        </p>
      </Carte>

      <Carte titre="Toutes les hypothèses du modèle">
        <Tableau legende="Hypothèses du modèle" colonnes={['Hypothèse', 'Valeur', 'Statut', 'Source', 'Note']}>
          {Object.entries(HYPOTHESES).map(([k, h]) => (
            <tr key={k} className="border-b border-line/70 align-top">
              <th scope="row" className="px-2 py-2 font-medium">{h.libelle}</th>
              <td className="nombre px-2 py-2 whitespace-nowrap">
                {fmtValeurUnite(h.valeur, h.unite)}
                {'calcule' in h && h.calcule && <div className="font-sans text-xs font-normal text-ink-soft">calculé</div>}
              </td>
              <td className="px-2 py-2"><Badge statut={h.statut} /></td>
              <td className="px-2 py-2 text-xs text-ink-soft">
                {h.source}
                {'refs' in h && h.refs && <div className="mt-1"><RefSources refs={[...h.refs]} /></div>}
              </td>
              <td className="px-2 py-2 text-xs text-ink-soft">{h.note}</td>
            </tr>
          ))}
        </Tableau>
      </Carte>

      <Carte titre="Principales mises à niveau par rapport au modèle d’origine">
        <Tableau legende="Mises à niveau par rapport au modèle d’origine et à la version précédente" colonnes={['Domaine', 'Avant', 'Après (mise à niveau du 27/11/2026)']}>
          {[
            ['Socle macro 2026-2035', 'Croissance 0,4 / 0,9 / 1,2 % ; dette 2026 à 119,3 % (08/11/2026)', 'T3 2026 à −0,2 % (Insee 27/11/2026, S53), acquis 2026 +0,1 %, +0,6 % (2027), +1,4 % (2028), +1,0 % (2029), +1,05 %/an dès 2030 (+1,03 %/an moy.), déflateur cible BCE 2,0 % dès 2029 (S58), intérêts tendanciels endogènes dès 2029 (déficit 6,5 % en 2032, 6,9 % en 2035), dette 119,2 % fin 2026 → 133,0 % (2032) et 141,2 % (2035)'],
            ['Comptabilité consolidée (CADES)', 'Comptée (+19 Md€) par défaut dans le solde public', 'Neutralité SEC 2010 / Maastricht (0 Md€) par défaut dans les 3 préréglages ; option pédagogique marquée « Hors norme Maastricht / double compte consolidé »'],
            ['Intérêts et spreads OAT', 'dette_t = dette_{t−1} − solde_t sans intérêts sur les écarts + forfait spread 11 Md€', 'Écarts de dette et Engie (demi-année à l’émission) au taux marginal OAT (4,0 % → 3,6 %), renouvellement AFT (μ = 0,118, S55) et spreads symétriques Laubach (S56) / Borgy et al. (S57) avec partMarchePrive = 0,60'],
            ['Stock détenu par la BCE', 'Gain constant jusqu’en 2035 sur stock figé (597 Md€ ou 750 Md€)', 'Amortissement linéaire nominal (−60 Md€/an, non indexé sur l’inflation) : 357,0 Md€ en 2030, 237,0 Md€ en 2032 et 57,0 Md€ en 2035'],
            ['Préréglages, Paliers B/D et prêts x', '5 scénarios, x = 100 % par défaut, défaut = Programme complet', '3 préréglages canoniques (Scénario médian par défaut, Rupture / Révision des traités, Programme à 100 %) ; Paliers B/D séparés ; x = 60 % en Médian/Rupture ; recouvrement pondéré (78,5 % / 86 %, dont TTF 50 % S60 et fraude 45 % S61) ; support ?scenario='],
            ['Stabilisateurs, FBCF et cycle', 'Retour fiscal 35 % ; fuite commerciale ad hoc (1,85 − mult) × 8 ; multiplicateur fixe', 'Stabilisateurs recalés à 47 centimes/€ de PIB (semi-élasticité ~0,57 pt, PFL 2026 S59) ; contenu importé FBCF 32,3 % (S37) + écrêtement surchauffe > 1,2 % PIB (68 %) ; 45 % d’ajout capacitaire net à 2 %/an (S17, S35) ; atténuation conjoncturelle (−25 % vers 2035)'],
            ['Cadrage An 1 et livrets (04/12/2026)', 'Quotient conjugal 10 Md€ en trop ; écarts BTP/auto', 'Sommes exactes S1 (81,7 dépenses, 106,4 recettes), S2 (BTP 48,46 Md€, 300k emplois), S3 (Auto 4,47 Md€, 40k emplois), S85 (Textile 0,69 Md€, 55k emplois) et inventaire des 9 plans thématiques (S5, S86–S93)'],
            ['Audit et sourçage des hypothèses', '2,47 % implicite + 3,5 Md€ OATi ; 84 Md€ AP et retours sectoriels IA', 'Taux officiel BdF 0,68 % (S64) et 0 Md€ en espérance sur nouvelles OATi (S65) ; recettes AP recalibrées à 71 Md€ (dividendes 12, exonérations 14, mutuelles 23 sourcés S75–S81) ; fourchettes An 1 sourcées S80–S83 ; retours filières alignés sur 47 % PFL S59 + FBCF 32,3 % S37 ; multiplicateurs sourcés S70–S73'],
          ].map(([a, b, c]) => (
            <tr key={a} className="border-b border-line/70 align-top">
              <th scope="row" className="px-2 py-2 font-medium">{a}</th>
              <td className="px-2 py-2 text-ink-soft">{b}</td>
              <td className="px-2 py-2">{c}</td>
            </tr>
          ))}
        </Tableau>
        <p className="mt-2 text-xs text-ink-soft">{NOTE_BONIFICATION}</p>
        <p className="mt-2 text-xs text-ink-soft">{NOTE_SECTEURS}</p>
      </Carte>

      <Carte titre="Portée du cadrage officiel et mesures sans chiffrage">
        <p className="text-sm text-ink-soft">
          Selon S1, le document « ne constitue pas un chiffrage complet du programme L’Avenir en Commun qui s’étalera sur plusieurs années ». Il vise un ajustement de 25 Md€ et
          de « stabiliser notre dette par rapport au PIB en un quinquennat ».
        </p>
        <p className="mt-2 text-sm font-semibold">Mesures citées sans chiffrage officiel :</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
          <li>fin des exonérations de cotisations au-dessus de 2 SMIC (S1) ;</li>
          <li>impôt sur le revenu à 14 tranches « au cours du mandat » (S1) ;</li>
          <li>SMIC à 1 700 € net (S1, S86) ;</li>
          <li>blocage du carburant à 1,70 €/l (S1, S86) ;</li>
          <li>fin du quotient conjugal/familial remplacé par un crédit d’impôt par enfant (S6, S87, hors budget 2027) ;</li>
          <li>garantie d’autonomie au seuil de pauvreté à 60 % (1 337 €/mois personne seule) versée automatiquement sans non-recours (S86) ;</li>
          <li>service public de la petite enfance : 500 000 places en crèche/modes de garde sur 5 ans, gratuité des crèches publiques et congé d’accueil de 20 semaines par parent (S87, S88) ;</li>
          <li>fin du plafond mordant des agences de l’eau (100 % des redevances à l’eau) et doublement du renouvellement des canalisations à 1,2 %/an (S91) ;</li>
          <li>fléchage d’au moins 150 M€/an de l’ETS vers la décarbonation maritime dès 2027 et flotte stratégique d’environ 1 Mt (S89) ;</li>
          <li>compensation intégrale du handicap (PCH sans limite d’âge à 60 ans) et titularisation des AESH à temps plein (S90).</li>
        </ul>
      </Carte>

      <Carte titre="Limites">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>Quatre composantes restent des hypothèses de travail non sourcées : les enveloppes (et emplois) des 8 filières sans livret LFI (repères globaux I4CE 102–103 Md€/an S84), les coûts évités sectoriels (ramenés à 25 % budgétaire), le rendement net de l’IR à 14 tranches + CSG progressive 2027 (22 Md€, absent de S1/S6) et la répartition par métiers (18 groupes ROME). Les résultats en héritent et ne constituent pas une prévision.</li>
          <li>Bloc d’intérêts et spreads OAT : la courbe des taux est résumée par un taux OAT marginal unique et une durée de vie moyenne constante (8,5 ans), sans structure par terme détaillée ni boucle endogène inflation / taux directeurs de la BCE ; en cas de rupture des traités, la réaction réelle des marchés financiers pourrait être non linéaire au-delà de la prime calibrée sur Borgy et al. (S57).</li>
          <li>Déflateur du PIB exogène réglable (2,0 %/an dès 2029, cible BCE) : l’outil ne modélise pas de courbe de Phillips ni de boucle prix-salaires endogène (qui, dans un modèle macroéconométrique complet, dilue légèrement le ratio dette/PIB nominal en cas de surcroît d’inflation) et n’intègre pas non plus le stabilisateur automatique des dépenses d’indemnisation chômage (Unédic) ni de rétroaction des taux d’intérêt sur la demande.</li>
          <li>Électricité à prix régulé : gratuité des premiers kWh, recettes d’exportation (~92 TWh, S23), risque juridique UE et indemnisation éventuelle des fournisseurs alternatifs non chiffrés ; aucune baisse du prix du gaz modélisée.</li>
          <li>Rachat d’Engie (~47,9 Md€ en 2028) : désormais porteur d’intérêts au taux OAT courant, mais évalué hors prime de contrôle (sources de marché secondaires S28, S29) et sans comptabilisation des dividendes futurs d’Engie.</li>
          <li>Main-d’œuvre, immigration et chômage : emplois hors livrets BTP/auto/textile (8 filières) et répartition par métiers (18 groupes ROME) non sourcés, réserve de chômeurs figée au stock 09/2026 sans mobilité inter-métiers ni halo du chômage ; droits sociaux nouvellement ouverts par la régularisation non chiffrés faute de source.</li>
          <li>Le Monte-Carlo (5 000 tirages) n’explore que l’incertitude sur le volume d’investissement des 11 filières ; les autres paramètres restent fixés aux curseurs.</li>
          <li>Une conversion de dette détenue par la BCE en dette perpétuelle ne réduit pas la dette au sens de Maastricht (indicateur hors stock BCE amorti affiché à part). La faisabilité juridique des leviers requiert une expertise dédiée.</li>
        </ul>
      </Carte>
    </div>
  )
}
