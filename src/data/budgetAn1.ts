import type { SourceId, StatutFiabilite } from './sources'

export interface Fourchette {
  min: number | null
  max: number | null
}

export interface LigneBudget {
  id: string
  pole: string
  libelle: string
  montant: number
  fourchette?: Fourchette
  statut: StatutFiabilite
  refs: SourceId[]
  /** Statut de la fourchette quand elle existe. */
  statutFourchette?: StatutFiabilite
  /** Sources des fourchettes d’évaluation externe, si disponibles. */
  refsFourchette?: SourceId[]
  commentaire?: string
}

export interface PoleBudget {
  nom: string
  /** Total annoncé pour le pôle (S1). */
  totalAnnonce: number
  lignes: LigneBudget[]
}

const dep = (
  id: string, pole: string, libelle: string, montant: number,
  refsExtra: SourceId[] = [], commentaire?: string,
): LigneBudget => ({
  id, pole, libelle, montant, statut: 'officiel', refs: ['S1', ...refsExtra], commentaire,
})
const rec = (
  id: string, pole: string, libelle: string, montant: number,
  min: number | null, max: number | null, refsFourchette: SourceId[], commentaire?: string,
): LigneBudget => ({
  id, pole, libelle, montant, statut: 'officiel', refs: ['S1'],
  fourchette: { min, max }, statutFourchette: 'hypothese-modele', refsFourchette, commentaire,
})

export const DEPENSES_AN1: PoleBudget[] = [
  {
    nom: 'Pouvoir d’achat et revenus populaires', totalAnnonce: 37.5,
    lignes: [
      dep('d-indice', 'Pouvoir d’achat et revenus populaires', 'Point d’indice +10 %', 17.0),
      dep('d-jeunes', 'Pouvoir d’achat et revenus populaires', 'Garantie d’autonomie pour les jeunes', 9.5, ['S86'], 'Garantie d’autonomie au seuil de pauvreté à 60 % du niveau de vie médian (1 337 €/mois personne seule ; plan « Abolir la pauvreté », S86).'),
      dep('d-indexation', 'Pouvoir d’achat et revenus populaires', 'Indexation de 10 % des pensions, allocations et APL', 8.0),
      dep('d-logement', 'Pouvoir d’achat et revenus populaires', 'Plan zéro sans-abri et réquisition de logements vacants', 3.0),
    ],
  },
  {
    nom: 'Services publics', totalAnnonce: 22.2,
    lignes: [
      dep('d-coupes', 'Services publics', 'Annulation des coupes 2026 et indexation des ministères', 7.0),
      dep('d-cantine', 'Services publics', 'Gratuité de la cantine', 3.6),
      dep('d-parcoursup', 'Services publics', 'Fin de Parcoursup/MonMaster et 250 000 places', 3.5, ['S93'], 'Création de 250 000 places dans l’enseignement supérieur et la recherche publics reprise dans le plan ESR (S93).'),
      dep('d-hopital', 'Services publics', 'Plan d’urgence hôpital (+10 000 postes)', 3.0, ['S5'], 'Précisé par le plan Santé (S5).'),
      dep('d-vss', 'Services publics', 'Violences sexistes et sexuelles', 2.6, ['S87'], '2,6 Md€ supplémentaires dans le cadrage An 1 (S1) ; le plan Féminisme (S87) annonce « a minima 3 Md€ » dès le budget rectificatif (incluant ou complétant les crédits existants).'),
      dep('d-enfance', 'Services publics', 'Protection de l’enfance', 2.0, ['S87', 'S88'], 'Confirmé à 2 Md€ complémentaires contre les violences faites aux enfants (S87, S88) ; les 500 000 places d’accueil petite enfance sur 5 ans (S87, S88) restent sans chiffrage global.'),
      dep('d-education', 'Services publics', 'Éducation nationale (+10 000 postes)', 0.5),
    ],
  },
  {
    nom: 'Sécurité sociale', totalAnnonce: 12.0,
    lignes: [
      dep('d-retraite', 'Sécurité sociale', 'Abrogation de la réforme Borne (64 → 62 ans)', 9.0),
      dep('d-chomage', 'Sécurité sociale', 'Abrogation des réformes de l’assurance chômage', 3.0),
    ],
  },
  {
    nom: 'Planification écologique', totalAnnonce: 10.0,
    lignes: [dep('d-ecologie', 'Planification écologique', 'Fonds d’adaptation au dérèglement climatique', 10.0)],
  },
]

export const RECETTES_AN1: PoleBudget[] = [
  {
    nom: 'Retour sur les mesures fiscales des mandats Macron', totalAnnonce: 44.0,
    lignes: [
      rec('r-niches', 'Mesures fiscales des mandats Macron', 'Niches fiscales et sociales', 22.0, 6.0, 22.0, ['S80'], 'Dépenses fiscales totales ~105,6 Md€ en 2025 (Cour des comptes / Voies et moyens t. II) ; rendement dépendant des niches ciblées.'),
      rec('r-isf', 'Mesures fiscales des mandats Macron', 'ISF renforcé climatique', 10.0, 4.2, 10.0, ['S81', 'S82', 'S83'], 'Manque à gagner ISF→IFI ~4,2–4,5 Md€ (France Stratégie 2023 ; IFI 2025 = 2,3 Md€ DGFiP) ; ISF climatique élargi jusqu’à 10 Md€ en statique sous réserve de mobilité patrimoniale (Kleven et al. 2020).'),
      rec('r-flat', 'Mesures fiscales des mandats Macron', 'Suppression de la flat tax', 9.0, 4.0, 9.0, ['S81'], '9,0 Md€ en statique (IPP juin 2025) ; ~4–6 Md€ en dynamique après retour vers la mise en réserve en holding (France Stratégie 2023).'),
      rec('r-cvae', 'Mesures fiscales des mandats Macron', 'CVAE', 3.0, 3.0, 10.4, ['S83'], 'Compensation TVA collectivités ≈ 10,4 Md€ (moy. 2020–2023, Sénat/DGFiP) ; 3,0 Md€ correspond à la part An 1.'),
    ],
  },
  {
    nom: 'Hauts patrimoines', totalAnnonce: 35.0,
    lignes: [
      rec('r-successions', 'Hauts patrimoines', 'Successions et héritage maximum', 20.0, 5.5, 12.5, ['S80'], 'Seule réforme du pacte Dutreil = 5,5 Md€ en 2024 (Cour des comptes & IPP, S80) ; refonte d’ensemble DMTG estimée entre 5,5 et 12,5 Md€ hors évitement.'),
      rec('r-zucman', 'Hauts patrimoines', 'Taxe Zucman 2 % au-delà de 100 M€', 15.0, 3.0, 15.0, ['S59', 'S82'], '15–20 Md€ en statique (Zucman / PFL 2026) ; 3–9 Md€ selon Sénat/DGFiP avec évitement, holdings et mobilité (Kleven et al. 2020 / SSB Norvège).'),
    ],
  },
  {
    nom: 'Grandes entreprises', totalAnnonce: 16.9,
    lignes: [
      rec('r-multi', 'Grandes entreprises', 'Multinationales', 5.0, 0.5, 5.0, ['S80'], 'Pilier 2 OCDE (15 %) ≈ 0,5 Md€/an en France (Cour des comptes / HCFP) ; taxation unitaire nationale juridiquement contrainte par les conventions fiscales en An 1.'),
      rec('r-gafam', 'Grandes entreprises', 'Taxe GAFAM', 3.9, 0.8, 2.5, ['S83'], 'TSN actuelle (3 %) = 0,70–0,79 Md€/an (DGFiP/Sénat 2024–2025) ; triplement du taux ≈ 2,0–2,5 Md€ avant représailles commerciales.'),
      rec('r-is', 'Grandes entreprises', 'Barème de l’impôt sur les sociétés', 3.0, 3.0, 6.3, ['S14', 'S80'], 'Cohérent avec ~2–2,5 Md€ par point d’IS grandes entreprises et les contributions exceptionnelles PLF 2025–2026.'),
      rec('r-superprofits', 'Grandes entreprises', 'Superprofits', 5.0, 1.0, 5.0, ['S80'], 'Assiette très cyclique hors choc énergétique 2022 (retour d’expérience CRIM 2022–2023, Cour des comptes / Sénat).'),
    ],
  },
  {
    nom: 'Spéculation et fraude', totalAnnonce: 10.5,
    lignes: [
      rec('r-ttf', 'Spéculation et fraude', 'Taxe sur les transactions financières (TTF)', 5.0, 1.8, 2.5, ['S60'], 'Rendement empirique optimal ~2,0 Md€/an à 0,6 % avec transactions intrajournalières (Capelle-Blancard 2024, pondéré à 50 % en Médian).'),
      rec('r-rachats', 'Spéculation et fraude', 'Rachats d’actions', 2.5, 0.3, 2.5, ['S83'], 'Taxe de 8 % votée en LF 2025 sur ~30 Md€/an de rachats CAC 40 ≈ quelques centaines de M€ ; jusqu’à 2,5 Md€ si élargie hors substitution vers dividendes.'),
      rec('r-crypto', 'Spéculation et fraude', 'Crypto-actifs', 1.0, 0.2, 1.0, ['S83'], 'Assiette déclarée volatile sous règlement MiCA et portefeuilles auto-hébergés (DGFiP / Sénat).'),
      rec('r-fraude', 'Spéculation et fraude', 'Fraude fiscale', 2.0, 0.9, 2.8, ['S61'], 'Rendement incrémental contrôle fiscal IA/data mining ~2,8 Md€/an (DGFiP 2025), montée partielle en An 1 (~45 %, soit 0,9 Md€).'),
    ],
  },
]

/** Fourchette réaliste totale consolidée pour l'année 1 (somme bornes basses institutionnelles ~34 Md€, 45 Md€ en hypothèse prudente consolidée, jusqu'à ~85 Md€ en médian pondéré à 78,5 %). */
export const FOURCHETTE_REALISTE_RECETTES_AN1: Fourchette = { min: 45, max: 85 }

export const sommeLignes = (poles: PoleBudget[]): number =>
  poles.reduce((s, p) => s + p.lignes.reduce((t, l) => t + l.montant, 0), 0)
