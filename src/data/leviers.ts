import type { Fourchette } from './budgetAn1'
import { HYPOTHESES } from './hypotheses'
import type { SourceId, StatutFiabilite } from './sources'

export type CleLevier = 'gelBce' | 'primaireBce' | 'circuitTresor' | 'cades'

export interface ComposanteLevier {
  libelle: string
  /** Montant en Md€/an, ou null si non chiffré. */
  montant: number | null
  texte?: string
  /** Valeur calculée par le moteur selon le scénario actif (affichée à la place du montant). */
  dynamique?: 'bonification'
}

export interface OrdreGrandeur {
  libelle: string
  valeur: string
  /** Sources officielles ; sans référence, l'ordre de grandeur reste à vérifier. */
  refs?: SourceId[]
}

export interface BadgeJuridique {
  texte: string
  /** « bce » : décision ou modification institutionnelle requise ; « programme » : simple mesure du programme. */
  ton: 'bce' | 'programme'
}

export interface Levier {
  id: CleLevier
  numero: number
  titre: string
  /** Montant brut avant correction, Md€/an. */
  montantBrut: number
  fourchette: Fourchette
  statutMontant: StatutFiabilite
  mecanisme: string
  /** Limites propres au levier, affichées sur sa carte. */
  limites?: string[]
  decomposition: ComposanteLevier[]
  cadreJuridique: string
  badgeJuridique: BadgeJuridique
  /** Sources officielles du montant brut. */
  refsMontant?: SourceId[]
  /** Façon dont le moteur compte ce levier après correction. */
  comptageMoteur: string
  /** Comptage du modèle d'origine, pour comparaison. */
  comptageOrigine: string
  ordresGrandeur: OrdreGrandeur[]
}


export const LEVIERS: Levier[] = [
  {
    id: 'gelBce', numero: 1,
    titre: 'Gel ou conversion en dette perpétuelle à 0 % du stock détenu par la BCE, et fin des OATi',
    montantBrut: HYPOTHESES.gelBce.valeur, fourchette: { min: 0, max: HYPOTHESES.gelBceBase2026Nominal.valeur }, statutMontant: 'hypothese-modele', refsMontant: ['S8', 'S9', 'S64', 'S65'],
    mecanisme:
      'Selon le programme (S1, S6), la BCE serait invitée à annuler ou transformer en dettes perpétuelles à taux nul la part de dette publique française qu’elle détient, et l’émission d’OATi (titres indexés sur l’inflation) prendrait fin. L’économie d’intérêts porte sur le stock encore détenu par l’Eurosystème au taux fixe moyen officiel des titres de politique monétaire à l’actif de la Banque de France (0,68 %, S64). La fin des nouvelles OATi économise 0 Md€/an en espérance à inflation ancrée à 2,0 % (parité de Fisher, S65), tout en supprimant le risque asymétrique de choc inflationniste.',
    decomposition: [
      { libelle: 'Intérêts économisés sur le stock Eurosystème amorti en 2030 (~357,0 Md€ sur 597,0 Md€ fin 2026 au taux moyen officiel BdF 0,68 %, S8, S9, S64)', montant: HYPOTHESES.gelBceInterets.valeur },
      { libelle: 'Fin des nouvelles émissions d’OATi (0 Md€/an en espérance à inflation 2,0 %, suppression du risque asymétrique, S65)', montant: HYPOTHESES.gelBce.valeur - HYPOTHESES.gelBceInterets.valeur },
      { libelle: 'Effet sur le ratio dette/PIB comptable en cas d’extinction du stock', montant: null, texte: 'Voir remarque sur la dette au sens de Maastricht (indicateur hors stock BCE amorti).' },
    ],
    limites: [
      'Le stock décroît linéairement chaque année en euros nominaux au rythme des tombées non réinvesties (S_t = max(0 ; 597 − 60 × (t − 2026)), repère −66,1 Md€ en 10 mois en 2026) : dans la trajectoire 2026-2035, le gain du gel reflète exactement le stock encore détenu (~357,0 Md€ en 2030, ~237,0 Md€ en 2032, ~57,0 Md€ en 2035), sans indexation sur l’inflation.',
      'Hypothèse du modèle (non présente dans les sources S1, S4, S6) : les réserves bancaires créées par les rachats de la BCE sont converties en réserves obligatoires non rémunérées. La Banque de France cesse à la fois de percevoir les intérêts des titres gelés (0,68 %) et de rémunérer ces réserves : l’opération est neutre pour elle et l’État conserve le gain brut. Le coût est supporté par les banques, qui perdent cette rémunération. Décision relevant de la BCE.',
    ],
    cadreJuridique:
      'Palier D (révision des traités UE / décision BCE) : 0 % strict dans le Scénario médian (à traités constants), 100 % en Rupture / Révision des traités et en Programme à 100 %. Une conversion en dette perpétuelle ne réduit pas la dette au sens de Maastricht.',
    badgeJuridique: { texte: 'Palier D : décision BCE / rupture traités (0 % en Médian)', ton: 'bce' },
    comptageMoteur: 'Compté au taux fixe moyen officiel BdF de 0,68 % (S64) sur le stock BCE amorti linéairement en nominal (~2,43 Md€ bruts en 2030, contre ~4,06 Md€ à stock plein fin 2026 et 22 Md€ dans le modèle d’origine), et décroissant chaque année (~1,61 Md€ en 2032, ~0,39 Md€ en 2035) ; 0 Md€ en espérance sur nouvelles OATi (S65).',
    comptageOrigine: '22 Md€/an constants sur la période.',
    ordresGrandeur: [
      { libelle: 'Titres publics français détenus par l’Eurosystème', valeur: '597,0 Md€ au 31/10/2026 (PSPP 359,5 + PEPP 237,5), contre 663,1 Md€ au 31/12/2025', refs: ['S8', 'S9'] },
      { libelle: 'Taux fixe moyen des titres de politique monétaire à l’actif (BdF 2025)', valeur: '0,68 % (contre 2,26 % au passif ; charge nette −5,2 Md€ en 2025)', refs: ['S64'] },
      { libelle: 'Banque de France, ses seuls avoirs, en coût amorti', valeur: '488 Md€ au 30/06/2026', refs: ['S7'] },
      { libelle: 'Titres indexés (OATi / OAT€i, ~10 % des 310 Md€ d’émissions MLT nettes 2026)', valeur: 'Provision stock : 15,8 Md€ (2023), 4,9 Md€ (2025) ; surcoût +15,5 Md€ en 2022 vs nominales, mais 0 Md€ en espérance à 2 %', refs: ['S65'] },
      { libelle: 'Dette détenue selon le programme (S1)', valeur: '600 Md€ (18 % de la dette), diminués de 80 Md€ en 2026, soit 13 % de la dette en 2027 ; ces 600 Md€ correspondent à la série BCE au 30/06/2026 (600,6 Md€)', refs: ['S1'] },
      { libelle: 'Charge d’intérêts de la dette publique', valeur: '2,9 % du PIB en 2027', refs: ['S1'] },
      { libelle: 'Dette publique', valeur: '3 595 Md€ en 2026', refs: ['S1'] },
    ],
  },
  {
    id: 'primaireBce', numero: 2,
    titre: 'Financement direct des États par la banque centrale (sans passer par les banques privées)',
    montantBrut: HYPOTHESES.primaireBceCorrige.valeur, fourchette: { min: 0, max: HYPOTHESES.primaireBceCorrige.valeur }, statutMontant: 'hypothese-modele', refsMontant: ['S6', 'S54', 'S55', 'S65', 'S66'],
    mecanisme:
      'Selon le programme (S6), il s’agit de proposer la modification du TFUE et du statut de la BCE pour lui permettre d’acheter de la dette publique sans passer par les banques privées, en mettant notamment en place une autorisation de découvert des États. Selon S4, le pôle public bancaire se refinancerait auprès de la BCE « comme le font toutes les banques dans le cadre des traités ». Calibré sur le programme AFT (310 Md€/an d’émissions MLT au taux tendanciel OAT de 4,0 % → 3,6 %, S54, S55, S65) pour le Palier D (5,5 Md€ ≈ ~153 Md€ monétisés sur 4 ans) et sur l’élasticité empirique d’Altavilla et al. (S66 : ~65 pdb pour 10 % du PIB d’achats) pour le soutien secondaire Palier B (1,0 Md€ ≈ ~6 pdb sur ~1 707 Md€ refinancés).',
    decomposition: [
      { libelle: 'Suppression du coût de bonification des prêts du pôle (friction évitée selon le taux réglé ; 0 % par défaut, S4)', montant: null, dynamique: 'bonification' },
      { libelle: 'Achat direct BCE sur le marché primaire à 0 % (Palier D, art. 123 TFUE ; 0 % en Médian)', montant: 5.5 },
      { libelle: 'Soutien BCE sur le marché secondaire / TPI (Palier B ; 15 % en Médian)', montant: 1.0 },
      { libelle: 'Escompte à taux zéro pour les TPE-PME par le pôle public bancaire (S6)', montant: null, texte: 'Mesure du programme, non chiffrée.' },
    ],
    cadreJuridique:
      'Palier D (5,5 Md€) : achat primaire interdit par l’art. 123 TFUE (0 % strict en Scénario médian, 100 % en Rupture et Programme à 100 %). Palier B (1,0 Md€) : soutien BCE sur le marché secondaire (15 % en Médian, 100 % en Rupture et Programme à 100 %).',
    badgeJuridique: { texte: 'Palier D (5,5 Md€ art. 123) + Palier B (1,0 Md€ secondaire)', ton: 'bce' },
    comptageMoteur:
      'Les 6,5 Md€ sont ventilés entre achat primaire Palier D (5,5 Md€, 0 % en Médian) et soutien secondaire Palier B (1,0 Md€, 15 % en Médian), soit 0,15 Md€ en Médian et 6,5 Md€ en Rupture / Programme à 100 %. La bonification reste une friction évitée, jamais un double gain.',
    comptageOrigine: '14,5 Md€ comptés en gain, et la bonification également comptée en friction quand le levier est partiel.',
    ordresGrandeur: [
      { libelle: 'Programme d’émissions MLT 2026 (AFT)', valeur: '310 Md€/an au taux OAT tendanciel de 4,0 % → 3,6 % (5,5 Md€ ≈ ~153 Md€ monétisés sur 4 ans)', refs: ['S54', 'S55', 'S65'] },
      { libelle: 'Compression de taux des achats BCE (Altavilla et al. 2021)', valeur: '~65 pdb à 10 ans pour 10 % du PIB (~1,0 Md€/an pour ~6 pdb sur ~1 707 Md€ refinancés)', refs: ['S66'] },
      { libelle: 'Pôle public bancaire', valeur: 'Équilibre financier affirmé par le programme : le coût de bonification est une hypothèse de modélisation', refs: ['S4'] },
    ],
  },
  {
    id: 'circuitTresor', numero: 3,
    titre: 'Rétablissement d’un « circuit du Trésor » (modèle d’après-guerre modernisé)',
    montantBrut: 8.5, fourchette: { min: 4, max: 10 }, statutMontant: 'hypothese-modele', refsMontant: ['S6', 'S7', 'S55', 'S67', 'S68', 'S69'],
    mecanisme:
      'Selon le programme, il s’agit de « réinstaurer un circuit du Trésor pour sortir la dette publique de la main des marchés financiers » (S6), dans une « version modernisée en s’appuyant sur le pôle public bancaire et les acteurs financiers qui opèrent en France » (S1). Le fléchage incitatif (3,5 Md€, Palier B) s’appuie sur l’encours d’assurance-vie (2 036,8 Md€, S67) ; les planchers obligatoires (5,0 Md€, Palier D) reprennent les ordres de grandeur de la répression financière d’après-guerre (Reinhart & Sbrancia S68, Monnet S69), ramenés à la contrainte d’une détention non-résidente d’environ 53 % en zone euro ouverte (BdF S7).',
    decomposition: [
      { libelle: 'Planchers obligatoires d’effets publics (Palier D, art. 63 TFUE ; 0 % en Médian)', montant: 5.0 },
      { libelle: 'Fléchage incitatif de l’épargne et de l’assurance-vie vers les OAT (Palier B ; 20 % en Médian)', montant: 3.5 },
      { libelle: 'Centralisation accrue du Livret A', montant: null, texte: 'Ressource du pôle public bancaire (S4), non comptée comme gain budgétaire.' },
      { libelle: 'Atténuation symétrique des spreads OAT (partMarchePrive = 0,60)', montant: null, texte: 'Sous planchers obligatoires complets (100 % Palier D), 60 % de la dette reste exposée aux marchés privés (détention non-résidente ~53 %, BdF S7) : atténuation symétrique de 40 % des spreads positifs et négatifs.' },
    ],
    cadreJuridique:
      'Palier B (3,5 Md€) : fléchage incitatif compatible art. 63 TFUE et Bâle III / CRD-CRR retenu à 20 % en Scénario médian (0,70 Md€). Palier D (5,0 Md€) : planchers obligatoires contraires à l’art. 63 TFUE (0 % strict en Médian, 100 % en Rupture et Programme à 100 %).',
    badgeJuridique: { texte: 'Palier B (3,5 Md€ à 20 %) + Palier D (5,0 Md€ à 0 % en Médian)', ton: 'programme' },
    comptageMoteur: 'Ventilé entre fléchage incitatif Palier B (3,5 Md€ × part activée) et planchers obligatoires Palier D (5,0 Md€ × part activée, moitié en An 1). Le forfait linéaire ad hoc de 11 Md€ du modèle d’origine est remplacé par la prime de risque OAT symétrique (Laubach S56, Borgy et al. S57) intégrée à la charge d’intérêts, sans double compte.',
    comptageOrigine: 'Identique.',
    ordresGrandeur: [
      { libelle: 'Épargne des ménages', valeur: '6 600 Md€ selon S1 (6 500 Md€ selon S4)', refs: ['S1', 'S4'] },
      { libelle: 'Encours d’assurance-vie fin 2025 (France Assureurs)', valeur: '2 036,8 Md€ (collecte nette +52,5 Md€, ~24 % en obligations souveraines)', refs: ['S67'] },
      { libelle: 'Détention non-résidente de la dette publique française', valeur: '~53 % (contrainte absente du circuit français d’après-guerre 1948–1973)', refs: ['S7', 'S68', 'S69'] },
    ],
  },
  {
    id: 'cades', numero: 4,
    titre: 'Arrêt de l’amortissement accéléré de la dette sociale par la CADES',
    montantBrut: 19, fourchette: { min: 9.5, max: 19 }, statutMontant: 'officiel', refsMontant: ['S6'],
    mecanisme:
      'Selon le programme (S6), il faut « réformer la Caisse d’amortissement de la dette sociale (Cades), qui prive la Sécurité sociale de 19 milliards d’euros par an ». Hypothèse du modèle (non sourcée) : ce flux de CRDS et de CSG serait réaffecté à l’Assurance maladie et aux retraites.',
    decomposition: [
      { libelle: 'Montant que la Cades prélève sur la Sécurité sociale (S6) ; réaffectation à l’Assurance maladie et aux retraites : hypothèse du modèle', montant: 19.0 },
    ],
    cadreJuridique:
      'Relève de la loi organique relative aux lois de financement de la Sécurité sociale, votée par le Parlement.',
    badgeJuridique: { texte: 'Transfert interne APU : 0 Md€ en solde consolidé (SEC 2010)', ton: 'programme' },
    comptageMoteur:
      'Désactivé par défaut (0 Md€ dans le solde consolidé APU) dans les 3 préréglages : la CRDS figure déjà dans les 52,2 % de recettes publiques de base (norme SEC 2010 / Maastricht). Sa réaffectation améliore le compte de la Sécurité sociale mais reste neutre sur le déficit consolidé des administrations publiques. L’option manuelle reste accessible en lecture pédagogique avec avertissement explicite « Hors norme Maastricht / double compte consolidé ».',
    comptageOrigine: '19 Md€ comptés comme gain du solde public consolidé.',
    ordresGrandeur: [
      { libelle: 'Montant que la CADES prélève sur la Sécurité sociale', valeur: '19 Md€/an', refs: ['S6'] },
    ],
  },
]
