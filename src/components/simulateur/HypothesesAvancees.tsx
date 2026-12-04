import { HYPOTHESES } from '../../data/hypotheses'
import { NOTE_BONIFICATION } from '../../data/poleBancaire'
import { fmtMd, fmtNombre, fmtPct, fmtValeurUnite } from '../../lib/format'
import type { SimulationParams } from '../../model/types'
import { Badge } from '../ui/Badge'
import { Slider } from '../ui/Slider'

interface Props {
  params: SimulationParams
  rho: number
  setRho: (v: number) => void
  setParam: <K extends keyof SimulationParams>(c: K, v: SimulationParams[K]) => void
  /** Bonification comptée dans le solde (Md€), pour affichage. */
  bonificationMd: number
}

export function HypothesesAvancees({ params, rho, setRho, setParam, bonificationMd }: Props) {
  const lecture = [
    'pib2025',
    'croissanceT3_2026',
    'croissance2026',
    'croissance2027',
    'croissance2028',
    'croissance2029',
    'tauxRecettesPubliques',
    'deficitTendanciel',
    'dette2026Pct',
    'dette2026',
    'chargeInterets2026Pct',
    'tauxOatBase',
    'maturiteDetteAft',
    'tauxChomage2026',
    'tauxEpargne2026',
    'tuc2026',
    'populationActive',
    'elasticitePibMigration',
    'lissageMigration',
    'stockBce',
    'tombeesAnnuellesBce',
    'stockBce2030',
    'partImporteeDemande',
    'partImporteeFbcf',
    'partAjoutCapaciteProductive',
  ] as const
  return (
    <details className="rounded-xl border border-line bg-surface p-4 shadow-sm">
      <summary className="cursor-pointer text-base font-bold">Hypothèses avancées</summary>
      <div className="mt-3 grid gap-x-8 gap-y-2 md:grid-cols-2">
        <div>
          <Slider
            label="Retours sur dépenses courantes (année pleine)"
            valeur={params.retoursCourantsBase} min={0} max={40} pas={1}
            onChange={(v) => setParam('retoursCourantsBase', v)}
            affichage={`${fmtNombre(params.retoursCourantsBase, 0)} Md€`}
            texteVocal={`${params.retoursCourantsBase} milliards d'euros`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Calibré à 28 Md€ (multiplicateur moyen pondéré ~0,36 AP / 0,55 An 1 sur 166,7 Md€ de dépenses courantes avec stabilisateur à 47 centimes ; valeur d’origine Gemini : 14 Md€). Proportionnel au multiplicateur."
          />
          <Slider
            label="Croissance réelle du PIB sans le programme, à moyen terme (dès 2030)"
            valeur={params.croissanceLongTermePct} min={-1} max={3} pas={0.05}
            onChange={(v) => setParam('croissanceLongTermePct', v)}
            affichage={`${fmtPct(params.croissanceLongTermePct, 2, true)} par an`}
            texteVocal={`${fmtNombre(params.croissanceLongTermePct, 2)} pour cent par an`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Croissance en volume tendancielle à partir de 2030 (+1,05 % par défaut ; moyenne 2027-2035 : +1,03 %/an). Les années 2026 à 2029 suivent le socle (+0,1 %, +0,6 %, +1,4 %, +1,0 %), non réglables."
          />
          <Slider
            label="Inflation (déflateur du PIB dès 2029)"
            valeur={params.inflationPct} min={0} max={4} pas={0.1}
            onChange={(v) => setParam('inflationPct', v)}
            affichage={`${fmtPct(params.inflationPct)} par an`}
            texteVocal={`${fmtNombre(params.inflationPct)} pour cent par an`}
            badge={<Badge statut="officiel" court />}
            aide="Déflateur du PIB à moyen terme (2,0 % par défaut dès 2029, cible officielle BCE S58 ; 1,66 % / 1,53 % / 2,48 % en 2026-2028 selon CE S54) : conduit avec les intérêts endogènes à une dette tendancielle de 133,0 % en 2032 et 141,2 % du PIB en 2035."
          />
          <Slider
            label="Sensibilité des spreads OAT (Borgy et al. / Laubach)"
            valeur={params.sensibiliteSpread} min={0} max={2} pas={0.1}
            onChange={(v) => setParam('sensibiliteSpread', v)}
            affichage={`${fmtNombre(params.sensibiliteSpread, 1)} x`}
            texteVocal={`sensibilité des spreads OAT égale à ${fmtNombre(params.sensibiliteSpread, 1)}`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Multiplicateur de la prime de risque souveraine OAT : à 1,0 (défaut), +2,5 pdb/pt dette (+4,0 pdb au-delà de 130 %), +18 pdb/pt déficit, Canal 1 déficit primaire > +0,8 pt (+35 pdb/pt, max +45 pdb), Canal 2 conflit juridique UE jusqu’à +35 pdb à traités constants (0 en Rupture/100 %), atténuation symétrique partMarchePrive = 0,60 sous planchers Trésor complets."
          />
          <Slider
            label="Croissance des dépenses publiques primaires par rapport au PIB (hors programme)"
            valeur={params.ecartDepensesPct} min={-2} max={2} pas={0.1}
            onChange={(v) => setParam('ecartDepensesPct', v)}
            affichage={`${fmtNombre(params.ecartDepensesPct, 1, true)} point par an`}
            texteVocal={`${fmtNombre(params.ecartDepensesPct)} point par an`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Écart entre la croissance des dépenses primaires tendancielles et celle du PIB. À 0, les dépenses primaires restent à leur part 2028 (54,6 % du PIB) tandis que les intérêts évoluent de façon endogène dès 2029 (déficit tendanciel de 6,5 % en 2032 et 6,9 % en 2035) ; négatif, il se réduit ; positif, il se creuse."
          />
          <Slider
            label="Recettes publiques par euro de PIB supplémentaire"
            valeur={params.tauxRecettesActivitePct} min={20} max={55} pas={1}
            onChange={(v) => setParam('tauxRecettesActivitePct', v)}
            affichage={`${fmtNombre(params.tauxRecettesActivitePct, 0)} centimes par euro`}
            texteVocal={`${fmtNombre(params.tauxRecettesActivitePct, 0)} centimes par euro de PIB`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Impôts et cotisations rapportés par le surcroît d’activité créé par le programme (et perdus sur l’activité freinée par les prélèvements nouveaux). Valeur par défaut : 47 centimes (semi-élasticité totale ~0,57–0,58 pt de solde par pt de PIB, PFL 2026 S59)."
          />
          <Slider
            label="Effet durable des investissements sur le PIB"
            valeur={params.rendementCapitalPct} min={0} max={20} pas={1}
            onChange={(v) => setParam('rendementCapitalPct', v)}
            affichage={`${fmtNombre(params.rendementCapitalPct, 0)} %/an sur 45 % d’ajout capacitaire`}
            texteVocal={`${fmtNombre(params.rendementCapitalPct, 0)} pour cent par an sur la part d'ajout de capacité productive`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Rendement net de dépréciation (2 %/an par défaut) appliqué uniquement à la part d’ajout net de capacité productive (45 %, Pisani-Ferry & Mahfouz S17 / DG Trésor S35 ; rendement net nul sur les 55 % de substitution d’actifs), non cumulé avec le report de la demande."
          />
          <Slider
            label="Report de la demande vers des produits français"
            valeur={params.substitutionImports} min={0} max={2} pas={0.05}
            onChange={(v) => setParam('substitutionImports', v)}
            affichage={`${fmtNombre(params.substitutionImports, 2)} point d’importations en moins par point de PIB investi`}
            texteVocal={`${fmtNombre(params.substitutionImports, 2)} point de part importée en moins par point de PIB de capital`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Baisse de la part importée de la demande du programme par point de PIB de capital des filières échangeables (0,45 par défaut, dérivé de S18 et S31). Part importée initiale pondérée entre 32,3 % sur la FBCF (Insee T13, S37) et 22,0 % sur la demande courante (S18), avec plancher à 11 % et non-cumul avec l’effet durable."
          />
          <Slider
            label="Part des prêts du pôle public bancaire effectivement empruntée (x)"
            valeur={params.partPretsUtilisesPct} min={0} max={100} pas={1}
            onChange={(v) => setParam('partPretsUtilisesPct', v)}
            affichage={`${fmtNombre(params.partPretsUtilisesPct, 0)} %`}
            texteVocal={`${fmtNombre(params.partPretsUtilisesPct, 0)} pour cent des prêts empruntés`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Fixé à 60 % en Scénario médian et en Rupture (taux réaliste entre prêts européens NGEU Funcas S19 et banque publique nationale CDC/Bpifrance sous contraintes Bâle III) et à 100 % en Programme à 100 %. Agit à la fois sur le moteur et les trajectoires : investissement, emplois et coûts évités s’ajustent au volume réellement décaissé."
          />
          <Slider
            label="Durée de montée en charge de l’investissement des filières (D)"
            valeur={params.dureeMonteeInvestissement} min={10} max={30} pas={1}
            onChange={(v) => setParam('dureeMonteeInvestissement', v)}
            affichage={`${fmtNombre(params.dureeMonteeInvestissement, 0)} ans (rythme complet en ${2027 + params.dureeMonteeInvestissement})`}
            texteVocal={`${params.dureeMonteeInvestissement} ans de montée en charge, à partir de 2028`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="L’investissement des filières est nul en 2026 et 2027, puis monte linéairement à partir de 2028 sur D ans (10 ans par défaut dans les 3 préréglages, soit 50 % du rythme en 2032 et 80 % en 2035 ; repère Funcas S19)."
          />
          <Slider
            label="Coût de bonification du pôle public bancaire"
            valeur={params.tauxBonificationPct} min={0} max={8} pas={0.5}
            onChange={(v) => setParam('tauxBonificationPct', v)}
            affichage={`${fmtPct(params.tauxBonificationPct)} (${fmtMd(-bonificationMd, { signe: true })})`}
            texteVocal={`${fmtNombre(params.tauxBonificationPct)} pour cent des prêts du pôle, soit ${fmtNombre(bonificationMd)} milliards d'euros de friction`}
            badge={<Badge statut="hypothese-modele" court />}
            aide={NOTE_BONIFICATION}
          />
          <Slider
            label="Corrélation entre filières (Monte-Carlo, ρ)"
            valeur={rho} min={0} max={0.95} pas={0.05}
            onChange={setRho}
            affichage={fmtNombre(rho, 2)}
            texteVocal={`ρ égal à ${fmtNombre(rho, 2)}`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="0 : filières indépendantes ; proche de 1 : elles évoluent ensemble (5 000 tirages reproductibles)."
          />
          <h3 className="mb-1 mt-4 text-sm font-bold">Énergie (trajectoires seulement)</h3>
          <Slider
            label="Écart entre prix de marché (tendanciel) et coût complet du nucléaire"
            valeur={params.ecartPrixElectricite} min={0} max={100} pas={1}
            onChange={(v) => setParam('ecartPrixElectricite', v)}
            affichage={`${fmtNombre(params.ecartPrixElectricite, 0)} €/MWh (euros 2027)`}
            texteVocal={`${params.ecartPrixElectricite} euros par mégawattheure, en euros 2027`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="Électricité vendue par un monopole public au coût complet du nucléaire historique (61,5 €/MWh courants en 2026-2028, S20) plus une marge, net du VNU (S30). 0 €/MWh par défaut : aucun effet."
          />
          <Slider
            label="Marge du monopole public au-dessus du coût complet"
            valeur={params.margeElectricite} min={0} max={25} pas={0.5}
            onChange={(v) => setParam('margeElectricite', v)}
            affichage={`${fmtNombre(params.margeElectricite, 1)} €/MWh (euros 2027)`}
            texteVocal={`${params.margeElectricite} euros par mégawattheure, en euros 2027`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="16,5 €/MWh par défaut (seuil de taxation VNU de 78 €/MWh moins coût complet de 61,5 €/MWh, S20, S30). Sans effet tant que l’écart est nul."
          />
          <Slider
            label="Nombre d’années concernées à partir de 2028"
            valeur={params.anneesEcartElectricite} min={1} max={8} pas={1}
            onChange={(v) => setParam('anneesEcartElectricite', v)}
            affichage={`${fmtNombre(params.anneesEcartElectricite, 0)} an${params.anneesEcartElectricite > 1 ? 's' : ''} (2028-${2027 + params.anneesEcartElectricite})`}
            texteVocal={`${params.anneesEcartElectricite} années à partir de 2028`}
            badge={<Badge statut="hypothese-modele" court />}
            aide="L’écart de prix s’applique de 2028 à 2028 + n − 1 ; 2 par défaut. Sans effet tant que l’écart est nul."
          />
          <div className="pb-1">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={params.rachatEngie}
                onChange={(e) => setParam('rachatEngie', e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Rachat d’Engie en 2028 ({fmtMd(HYPOTHESES.coutRachatEngie.valeur)}, portant intérêt)
            </label>
            <p className="ml-6 mt-1 text-xs text-ink-soft">
              Achat des actions non détenues par l’État : (1 − 22,7 %) × 62 Md€ de capitalisation, soit ~47,9 Md€ hors prime de contrôle (S28, S29).
              N’entre pas dans le déficit primaire, mais accroît la dette en 2028 et porte désormais intérêt au taux OAT courant (demi-année en 2028 puis année pleine jusqu’en 2035).
            </p>
          </div>
          <h3 className="mb-1 mt-4 text-sm font-bold">Main-d’œuvre, immigration de travail et régularisation (trajectoires seulement)</h3>
          <div className="pb-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={params.modulesMainOeuvreActifs}
                onChange={(e) => setParam('modulesMainOeuvreActifs', e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Modéliser les contraintes par métiers, l’immigration de travail et la régularisation (décocher = offre de travail élastique)
            </label>
          </div>
          <p className="text-xs text-ink-soft">
            Les travailleurs immigrés rendent possibles les emplois que les chômeurs du métier ne suffisent pas à pourvoir et alimentent le canal offre migratoire sur le PIB potentiel (θ_mig = 0,95, Ortega &amp; Peri / FMI S62, d’Albis et al. S63).
            Décocher la case ci-dessus (ou basculer le sélecteur « Marché du travail » sur « Offre élastique ») neutralise les goulots sectoriels, le canal offre migratoire, les dépenses des nouveaux habitants et les cotisations de régularisation.
          </p>
          <Slider
            label="Part des demandeurs d’emploi du métier mobilisables"
            valeur={params.partChomeursMobilisablesPct} min={10} max={50} pas={1}
            onChange={(v) => setParam('partChomeursMobilisablesPct', v)}
            affichage={`${fmtNombre(params.partChomeursMobilisablesPct, 0)} %`}
            texteVocal={`${fmtNombre(params.partChomeursMobilisablesPct, 0)} pour cent des demandeurs d'emploi mobilisables`}
            badge={<Badge statut="hypothese-modele" court />}
            disabled={!params.modulesMainOeuvreActifs}
            aide="Part des demandeurs d’emploi ABC par groupe de métiers (DARES 09/2026, S38) mobilisables pour les emplois directs créés. 25 % par défaut."
          />
          <Slider
            label="Emplois manquants pourvus par une nouvelle immigration de travail"
            valeur={params.partEmploisManquantsImmigrationPct} min={0} max={100} pas={1}
            onChange={(v) => setParam('partEmploisManquantsImmigrationPct', v)}
            affichage={`${fmtNombre(params.partEmploisManquantsImmigrationPct, 0)} %`}
            texteVocal={`${fmtNombre(params.partEmploisManquantsImmigrationPct, 0)} pour cent des emplois manquants pourvus par une nouvelle immigration de travail`}
            badge={<Badge statut="hypothese-modele" court />}
            disabled={!params.modulesMainOeuvreActifs}
            aide="100 % par défaut (0,7 actif par migrant net, S42 ; élasticité PIB potentiel θ_mig = 0,95, S62-S63 ; 21 300 € de dépense publique variable par habitant en euros 2025, OCDE S45-S46). Le reste n’est pas créé."
          />
          <Slider
            label="Personnes régularisées"
            valeur={params.effectifRegularisation} min={0} max={700000} pas={10000}
            onChange={(v) => setParam('effectifRegularisation', v)}
            affichage={`${fmtNombre(params.effectifRegularisation, 0)} personnes`}
            texteVocal={`${fmtNombre(params.effectifRegularisation, 0)} personnes régularisées à partir de 2028`}
            badge={<Badge statut="hypothese-modele" court />}
            disabled={!params.modulesMainOeuvreActifs}
            aide="410 000 personnes par défaut à partir de 2028 (~58 % de 700 000, S48-S50) : 61,9 % en emploi (S44) × 55 % d’un cotisant moyen (S48) × 14 570 € (S45), soit ~2,0 Md€ en euros 2025."
          />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold">Paramètres en lecture seule (socle 27/11/2026)</h3>
          <ul className="space-y-1.5 text-sm">
            {lecture.map((k) => (
              <li key={k} className="flex flex-wrap items-center justify-between gap-2">
                <span>{HYPOTHESES[k].libelle}</span>
                <span className="flex items-center gap-2">
                  <span className="nombre font-medium">
                    {fmtValeurUnite(HYPOTHESES[k].valeur, HYPOTHESES[k].unite)}
                  </span>
                  <Badge statut={HYPOTHESES[k].statut} court />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  )
}
