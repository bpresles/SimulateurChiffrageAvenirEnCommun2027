import type { Fourchette } from './budgetAn1'
import type { SourceId, StatutFiabilite } from './sources'

export interface LigneAnneePleine {
  id: string
  libelle: string
  montant: number
  fourchette: Fourchette
  statut: StatutFiabilite
  refs?: SourceId[]
  commentaire?: string
}

const l = (
  id: string,
  libelle: string,
  montant: number,
  min: number,
  max: number,
  statut: StatutFiabilite,
  refs?: SourceId[],
  commentaire?: string,
): LigneAnneePleine => ({
  id, libelle, montant, fourchette: { min, max }, statut, refs, commentaire,
})

export const DEPENSES_ANNEE_PLEINE: LigneAnneePleine[] = [
  l(
    'ap-d-retraite',
    'Retraite à 60 ans et pension au SMIC',
    42,
    35,
    49,
    'hypothese-modele',
    ['S6', 'S74'],
    'En sus des 9 Md€ An 1 (64 → 62 ans, S1) : total 51 Md€, cohérent avec les évaluations Cour des comptes / COR / instituts (50–58 Md€ pour 60 ans + minimum contributif). Aucun chiffrage officiel LFI pour 62 → 60 ans.',
  ),
  l(
    'ap-d-secu',
    '100 % Sécu et 100 000 soignants',
    26,
    22.5,
    31,
    'hypothese-modele',
    ['S5', 'S75', 'S76'],
    'HCAAM 2022 Scénario 3 « Grande Sécu » : 22,5 Md€ finances publiques (5,4 Md€ d’économies de gestion) + ~5,5 Md€ pour 100 000 soignants (S5) hors 3 Md€ An 1 ; DREES 2025 : 36,8 Md€ de prestations complémentaires.',
  ),
  l(
    'ap-d-minima',
    'RSA/ASPA au seuil de pauvreté',
    17,
    14,
    21,
    'hypothese-modele',
    ['S6', 'S77', 'S86', 'S90'],
    'DREES : 31,6 Md€ de minima sociaux (dont 11–13 Md€ RSA) ; non-recours ~1/3 RSA et ~50 % ASPA (~2 Md€ pour la seule ASPA selon le Sénat). Le plan « Abolir la pauvreté » (S86) retient officiellement le seuil à 60 % du niveau de vie médian (1 337 €/mois personne seule, prestations sociales incluses, versement automatique sans non-recours, AAH incluse S90) sans chiffrage budgétaire LFI (risque haussier au-delà de 21 Md€ en cas de suppression totale du non-recours).',
  ),
]

export const RECETTES_ANNEE_PLEINE: LigneAnneePleine[] = [
  l(
    'ap-r-dividendes',
    'Cotisations sur dividendes',
    12,
    6,
    16,
    'hypothese-modele',
    ['S6', 'S78', 'S81'],
    'Assiette Insee 2025 : 64,3 Md€ de dividendes reçus par les ménages (moy. 2023–2025 : 66,7 Md€ ; déjà soumis à 17,2–18,6 % de PS). ~18–20 pts additionnels en statique ≈ 12 Md€ ; fourchette basse 6 Md€ avec forte élasticité de mise en réserve en holding (France Stratégie 2023 / IPP, S81).',
  ),
  l(
    'ap-r-patronales',
    'Cotisations patronales et fin des exonérations',
    14,
    8,
    20,
    'hypothese-modele',
    ['S1', 'S6', 'S79'],
    'Recentrage des exonérations > 2 SMIC (S1) : 7–9 Md€/an (Groupe d’experts SMIC / Sénat) ; extension > 1,6 SMIC (bandeaux maladie 25 Md€ + famille 9,6 Md€, Bozio-Wasmer 2024) ≈ 13–15 Md€, complétée par modulation patronale (S6).',
  ),
  l(
    'ap-r-mutuelles',
    'Bascule des mutuelles',
    23,
    22.5,
    26,
    'hypothese-modele',
    ['S5', 'S75', 'S76'],
    'Remplace des primes privées (46,5 Md€ de cotisations OC en 2024, DREES S76) : calibré sur les 22,5 Md€ du scénario 3 HCAAM 2022 (S75). Exclue de la base de prélèvements nouveaux.',
  ),
  l(
    'ap-r-ir',
    'IR à 14 tranches et CSG progressive',
    22,
    10,
    26,
    'hypothese-non-sourcee',
    ['S1', 'S6'],
    'Barème 14 tranches + CSG progressive annoncé « au cours du mandat » (S1) sans chiffrage officiel : le rendement net dépend fortement du seuil d’allègement (< 4 000 €/mois) et du barème retenu.',
  ),
]
