/** Statuts de fiabilité et registre des sources officielles. Aucune logique ici. */
export type StatutFiabilite =
  | 'officiel'
  | 'estimation-externe'
  | 'hypothese-non-sourcee'
  | 'hypothese-modele'

export interface InfoStatut {
  label: string
  description: string
}

export const STATUTS: Record<StatutFiabilite, InfoStatut> = {
  officiel: {
    label: 'Source officielle',
    description:
      'Chiffre repris d’un document officiel : programme (S1 à S6, 3e plan d’investissement productif textile S85 et plans thématiques S86 à S93), Banque de France (S7, S13, S18, S64 dont taux moyen des titres de politique monétaire à 0,68 %), BCE (S8, S9), Insee (S10 à S12, S51 à S53, S78), projet de loi de finances 2027 (S14), Commission européenne (S54, S58) ou Agence France Trésor (S55, S65) ; socle macroéconomique mis à jour le 27/11/2026 (S53, S54, S55) et prolongé 2029-2035 selon S58 et S59. Les études S15 à S17 et S64 à S84 documentent le rendement du capital, les multiplicateurs et stabilisateurs (S59, S70 à S73), les spreads OAT (S56, S57), la TTF (S60), le contrôle fiscal (S61), l’année pleine retraites/santé/minima/cotisations (S74 à S81), les fourchettes du cadrage An 1 (S80 à S83) et les leviers BCE/Trésor (S64 à S69), ainsi que les repères sectoriels climat/emplois (S84). Les sources S20 à S30 documentent l’électricité à prix régulé et le rachat d’Engie ; S38 à S50, S62 et S63 documentent la main-d’œuvre, l’immigration de travail (élasticité offre 0,95) et la régularisation.',
  },
  'estimation-externe': {
    label: 'Estimation externe citée',
    description:
      'Fourchette attribuée à des instituts sans source vérifiée ; les fourchettes du cadrage An 1 ayant été remplacées par des évaluations institutionnelles vérifiées (S60, S61, S80 à S83), ce statut n’est conservé que par compatibilité.',
  },
  'hypothese-non-sourcee': {
    label: 'Hypothèse non sourcée',
    description:
      'Valeur sans source officielle ou académique vérifiable : enveloppes des 8 filières sans livret LFI (et leurs emplois), coûts évités sectoriels, rendement net de l’IR à 14 tranches + CSG progressive 2027 (22 Md€), répartition sectorielle par métiers (ROME), et constantes d’origine inactives dans le modèle corrigé.',
  },
  'hypothese-modele': {
    label: 'Hypothèse de modélisation',
    description: 'Paramètre ajouté, corrigé ou dérivé par cet outil à partir des sources officielles et académiques (S15 à S84) pour compléter ou recalibrer le modèle d’origine.',
  },
}

export type SourceId =
  | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8' | 'S9' | 'S10'
  | 'S11' | 'S12' | 'S13' | 'S14' | 'S15' | 'S16' | 'S17' | 'S18' | 'S19' | 'S20'
  | 'S21' | 'S22' | 'S23' | 'S24' | 'S25' | 'S26' | 'S27' | 'S28' | 'S29' | 'S30'
  | 'S31' | 'S32' | 'S33' | 'S34' | 'S35' | 'S36' | 'S37' | 'S38' | 'S39' | 'S40'
  | 'S41' | 'S42' | 'S43' | 'S44' | 'S45' | 'S46' | 'S47' | 'S48' | 'S49' | 'S50'
  | 'S51' | 'S52' | 'S53' | 'S54' | 'S55' | 'S56' | 'S57' | 'S58' | 'S59' | 'S60'
  | 'S61' | 'S62' | 'S63' | 'S64' | 'S65' | 'S66' | 'S67' | 'S68' | 'S69' | 'S70'
  | 'S71' | 'S72' | 'S73' | 'S74' | 'S75' | 'S76' | 'S77' | 'S78' | 'S79' | 'S80'
  | 'S81' | 'S82' | 'S83' | 'S84' | 'S85' | 'S86' | 'S87' | 'S88' | 'S89' | 'S90'
  | 'S91' | 'S92' | 'S93'

export interface Source {
  id: SourceId
  titre: string
  date: string
  url: string
  /** Tableau cité, définition et réserves, si pertinent. */
  precision?: string
  /** Fichier CSV d'historique, si pertinent. */
  urlHistorique?: string
}

/** Date de vérification des chiffres sur le site du programme. */
export const DATE_VERIFICATION = '04/12/2026'
/** Date de référence du socle macroéconomique tendanciel (comptes nationaux détaillés T3 2026). */
export const DATE_SOCLE_MACRO = '27/11/2026'

export const SOURCES: Record<SourceId, Source> = {
  S1: {
    id: 'S1',
    titre: 'Comment nous allons remettre de l’ordre dans les comptes publics',
    date: '14/10/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/10/Comment-nous-allons-remettre-de-l-ordre-dans-les-comptes-publics.pdf',
  },
  S2: {
    id: 'S2',
    titre: 'Plan d’investissement productif BTP/logement',
    date: '28/09/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/09/M-27-PLAN-BTP-LOGEMENT.pdf',
  },
  S3: {
    id: 'S3',
    titre: 'Plan d’investissement productif automobile',
    date: '14/10/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/10/PLAN-AUTO_Vf_ST.pdf',
  },
  S4: {
    id: 'S4',
    titre: 'Pour un pôle public bancaire au service des besoins',
    date: '27/10/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/10/DP-POLE-PUBLIC-BANCAIRE_ST.pdf',
  },
  S5: {
    id: 'S5',
    titre: 'Plan santé',
    date: '02/11/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/11/plan_SANTE_lowres.pdf',
  },
  S6: {
    id: 'S6',
    titre: 'L’Avenir en commun, chapitre « Une économie au service des besoins », partie 3',
    date: '04/12/2026 (consultation)',
    url: 'https://melenchon2027.fr/programme/livre/une-economie-au-service-des-besoins/chapitre3',
  },
  S7: {
    id: 'S7',
    titre: 'Banque de France, « Précisions sur le programme de détention de la dette publique par la Banque de France » (communiqué)',
    date: '12/09/2026',
    url: 'https://www.banque-france.fr/fr/communiques-de-presse/precisions-sur-le-programme-de-detention-de-la-dette-publique-par-la-banque-de-france',
  },
  S8: {
    id: 'S8',
    titre: 'BCE, « Asset purchase programmes » : tableau « Breakdown of debt securities under the PSPP »',
    date: 'données à fin octobre 2026, mises à jour le 03/11/2026',
    url: 'https://www.ecb.europa.eu/mopo/implement/app/html/index.en.html',
    precision: 'Colonne « Cumulative net purchases as of end October 2026 », ligne France : 359,487 Md€ (M€ dans le tableau). Définition BCE : différence entre le coût d’acquisition de tous les achats et les montants nominaux remboursés. Chiffres provisoires, susceptibles de révision.',
    urlHistorique: 'https://www.ecb.europa.eu/mopo/pdf/PSPP_breakdown_history.csv',
  },
  S9: {
    id: 'S9',
    titre: 'BCE, « Pandemic emergency purchase programme (PEPP) » : tableau « Monthly breakdown of public sector securities under the PEPP »',
    date: 'données à fin octobre 2026, mises à jour le 03/11/2026',
    url: 'https://www.ecb.europa.eu/mopo/implement/pepp/html/index.en.html',
    precision: 'Colonne « Cumulative net purchases as at end-October 26 », ligne France : 237,484 Md€ (M€ dans le tableau). Même définition que S8. Chiffres provisoires, susceptibles de révision.',
    urlHistorique: 'https://www.ecb.europa.eu/mopo/pdf/PEPP_public_sector_securities_breakdown_history.csv',
  },
  S10: {
    id: 'S10',
    titre: 'Insee Première n° 2105, comptes nationaux annuels 2025',
    date: '29/05/2026',
    url: 'https://www.insee.fr/fr/statistiques/8996855',
    precision: '« Le PIB augmente de 0,8 % en 2025 en volume et atteint 2 991,1 milliards d’euros. » Déflateur du PIB 2025 : 1,1 %.',
  },
  S11: {
    id: 'S11',
    titre: 'Insee Première n° 2106, comptes de la Nation 2025 : finances publiques',
    date: '29/05/2026',
    url: 'https://www.insee.fr/fr/statistiques/8997691',
    precision: 'Recettes publiques 1 561,7 Md€ (52,2 % du PIB), dépenses publiques 1 714,2 Md€ (57,3 %), déficit 152,5 Md€ (5,1 %), prélèvements obligatoires 43,6 %, dette 3 460,5 Md€ (115,7 %).',
  },
  S12: {
    id: 'S12',
    titre: 'Insee, note de conjoncture « Vigilance orange sur la croissance »',
    date: '10/09/2026',
    url: 'https://www.insee.fr/fr/statistiques/9050743?sommaire=9050757',
    precision: 'Croissance du PIB prévue à +0,4 % en 2026 ; inflation à 2,9 % sur un an en fin d’année. L’Insee a publié depuis (30/10/2026) une baisse de 0,1 % du PIB au troisième trimestre 2026 (acquis de croissance 2026 : 0,2 %).',
  },
  S13: {
    id: 'S13',
    titre: 'Banque de France, projections macroéconomiques intermédiaires',
    date: '15/09/2026',
    url: 'https://www.banque-france.fr/fr/publications-et-statistiques/publications/projections-macroeconomiques-intermediaires-septembre-2026',
    precision: 'PIB en volume : +0,4 % (2026), +0,9 % (2027), +1,2 % (2028). Déflateur du PIB : 1,4 %, 1,5 %, 1,5 %. Inflation (IPCH) : 2,3 %, 1,9 %, 1,6 %, avec une baisse du prix du gaz supposée à partir de mi-2027.',
  },
  S14: {
    id: 'S14',
    titre: 'Rapport économique, social et financier 2027 (projet de loi de finances 2027), direction générale du Trésor',
    date: '06/10/2026',
    url: 'https://www.tresor.economie.gouv.fr/Articles/2026/10/06/le-rapport-economique-social-et-financier-resf-2027-est-publie',
    precision: 'Hypothèses du gouvernement : PIB en volume +0,5 % (2026) et +1,0 % (2027) ; déflateur 1,5 % et 1,7 % ; PIB nominal 3 051 et 3 135 Md€ ; solde public −5,4 % et −5,0 % du PIB ; dette 119,3 % et 121,7 % du PIB. Le Haut Conseil des finances publiques juge la prévision 2026 « plausible » et celle de 2027 « optimiste » (avis n° 2026-5 du 25/09/2026).',
  },
  S15: {
    id: 'S15',
    titre: 'FMI, blog « Now Is a Good Time to Invest in Infrastructure » (A. Abiad, D. Furceri, P. Topalova), tiré du chapitre 3 des Perspectives de l’économie mondiale d’octobre 2014',
    date: '30/09/2014',
    url: 'https://www.imf.org/en/blogs/articles/2014/09/30/now-is-a-good-time-to-invest-in-infrastructure',
    precision: 'Économies avancées : une hausse de l’investissement public de 1 point de PIB augmente le PIB d’environ 0,4 % la même année et de 1,5 % quatre ans plus tard.',
  },
  S16: {
    id: 'S16',
    titre: 'P. Bom et J. Ligthart, « What have we learned from three decades of research on the productivity of public capital? », Journal of Economic Surveys, 28(5), p. 889-916',
    date: '2014',
    url: 'https://doi.org/10.1111/joes.12037',
    precision: 'Méta-analyse de 578 estimations (68 études) : élasticité de la production au capital public de l’État central de 0,083 à court terme et 0,122 à long terme ; moyenne de 0,106.',
  },
  S17: {
    id: 'S17',
    titre: 'J. Pisani-Ferry et S. Mahfouz, « Les incidences économiques de l’action pour le climat », présentation au Conseil d’orientation des retraites',
    date: '21/12/2023',
    url: 'https://www.cor-retraites.fr/sites/default/files/2023-12/2.%20Pisani%20Ferry%20Mahfouz%20COR_0.pdf',
    precision: 'Les investissements de transition remplacent en partie des équipements existants sans accroître les capacités de production (p. 7) ; la productivité pourrait ralentir d’environ un quart de point par an vers 2030 (p. 10).',
  },
  S18: {
    id: 'S18',
    titre: 'J. Montornès et A. Bourgeois, « Made in France and Reshoring in Multi-Regional Input-Output Tables », Banque de France, document de travail n° 992',
    date: '11/06/2025',
    url: 'https://www.banque-france.fr/en/publications-and-statistics/publications/made-france-and-reshoring-multi-regional-input-output-tables',
    precision: 'Le « made in France », part de la valeur ajoutée française dans la demande intérieure finale, est passé de 89 % en 1965 à 78 % en 2019. La part étrangère (100 − part française) est donc de 22 % en 2019 et de 11 % en 1965.',
  },
  S19: {
    id: 'S19',
    titre: 'M. Á. González Simón (coord.), B. Rodríguez Martínez et G. López Molina, « El impacto de los fondos Next Generation en la economía española », Funcas',
    date: 'avril 2026',
    url: 'https://www.funcas.es/wp-content/uploads/2026/04/Libro_Next-Generation.pdf',
    precision: 'Bilan du plan de relance espagnol fin 2025 : 71 366 M€ reçus, dont 80 % engagés et 55 % dépensés (p. 9) ; 87 % des réformes réalisées contre 35 % des investissements, en jalons et objectifs (p. 23) ; enveloppe de prêts européens ramenée de 83 200 M€ à 22 700 M€, plus de 70 % abandonnés, et 35 mesures jugées inatteignables faute de demande (p. 69) ; ligne 1 du plan de décarbonation de l’industrie : 501,7 M€ de subventions accordées contre 6,9 M€ de prêts (p. 149).',
  },
  S20: {
    id: 'S20',
    titre: 'Commission de régulation de l’énergie (CRE), communiqué de presse sur les coûts complets du nucléaire existant',
    date: '30/09/2025',
    url: 'https://www.cre.fr/fileadmin/Documents/Communiques_de_presse/2025/250930_CP_CRE_Couts_complets_nucleaire.pdf',
    precision: 'Coût complet du nucléaire historique : 60,3 €2026/MWh (61,5 €courants/MWh) en 2026-2028 et 63,4 €2026/MWh (68,4 €courants/MWh) en 2029-2031. Il comprend des « charges de capital tenant compte des amortissements de la valeur nette comptable du parc, de la rémunération des actifs au CMPC » : en 2026-2028, rémunération du capital de 13,8 €2026/MWh et amortissements de 11,7 €2026/MWh. Trajectoire de production retenue : 362 TWh par an en moyenne sur 2026-2028. Il porte sur le seul nucléaire ; le coût moyen de l’ensemble du parc n’est pas publié.',
  },
  S21: {
    id: 'S21',
    titre: 'TotalEnergies, « Point Marché Hebdo »',
    date: '20/10/2026',
    url: 'https://www.totalenergies.fr/fileadmin/Digital/Entreprises/Flash_info_hebdo/261020-flash-info-hebdo.pdf',
    precision: 'Prix à terme de l’électricité, base France, au 19/10/2026 : 109,81 €/MWh pour 2027, 67,98 €/MWh pour 2028 et 61,12 €/MWh pour 2029.',
  },
  S22: {
    id: 'S22',
    titre: 'RTE, Bilan électrique 2025, principaux résultats',
    date: 'février 2026',
    url: 'https://assets.rte-france.com/prod/public/2026-02/Bilan-electrique-2025-principaux-resultats.pdf',
    precision: 'Consommation d’électricité en France en 2025 : 451 TWh.',
  },
  S23: {
    id: 'S23',
    titre: 'RTE, Bilan électrique 2025, premières tendances',
    date: 'janvier 2026',
    url: 'https://assets.rte-france.com/analyse-et-donnees/2026-01/2026-01-02-bilan-electrique-2025-premieres-tendances.pdf',
    precision: 'Solde exportateur de la France en 2025 : environ 92 TWh.',
  },
  S24: {
    id: 'S24',
    titre: 'EDF, communiqué sur l’approbation du dividende par l’assemblée générale',
    date: 'juin 2026',
    url: 'https://www.edf.fr/sites/groupe/files/epresspack/13769/CP-EDF-Approbation-du-dividende-par-lAG-06.2026-1.pdf',
    precision: 'Dividende de 1 Md€ versé à l’État, actionnaire d’EDF.',
  },
  S25: {
    id: 'S25',
    titre: 'AFP (Connaissance des énergies), « EDF annonce ses résultats de 2025 et un ajustement concernant Hinkley Point C »',
    date: 'février 2026',
    url: 'https://www.connaissancedesenergies.org/afp/edf-annonces-ses-resultats-de-2025-et-un-ajustement-concernant-hinkley-point-c-260220',
    precision: 'Résultat net d’EDF en 2025 : 8,4 Md€. Avec le dividende de 1 Md€ (S24), le taux de distribution est d’environ 12 %.',
  },
  S26: {
    id: 'S26',
    titre: 'Enedis, bilan électrique 2025',
    date: '2025',
    url: 'https://www.enedis.fr/media/5085/download',
    precision: 'Consommation du segment résidentiel : 144,2 TWh, soit environ 32 % de 451 TWh (S22). Libellé exact du segment à confirmer dans le document.',
  },
  S27: {
    id: 'S27',
    titre: 'Banque de France, Bulletin n° 253/4, « Le bouclier tarifaire »',
    date: 'juillet 2024',
    url: 'https://banque-france.fr/system/files/2024-07/BDF253_4_Bouclier_tarifaire_web.pdf',
    precision: 'Simulation avec le modèle FR-BDF de la Banque de France de l’effet du bouclier tarifaire sur l’économie : elle sert de repère à un effet sur le PIB égal à 0,14 fois la baisse de la facture d’électricité ; ce n’est pas une mesure.',
  },
  S28: {
    id: 'S28',
    titre: 'ABC Bourse, « Engie lance une augmentation de capital de 3 milliards d’euros sans le soutien de l’État »',
    date: 'février 2026',
    url: 'https://www.abcbourse.com/marches/engie-lance-une-augmentation-de-capital-de-3-milliards-d-euros-sans-le-soutien-d_690518',
    precision: 'Source de marché secondaire : augmentation de capital de 3 Md€ sans l’État ; part de l’État de 22,7 % après l’opération.',
  },
  S29: {
    id: 'S29',
    titre: 'Investing.com, fiche Engie (GDF Suez)',
    date: '06/08/2026',
    url: 'https://fr.investing.com/equities/gdf-suez',
    precision: 'Source de marché secondaire : capitalisation d’environ 64,35 Md€ au 06/08/2026 ; la fourchette retenue est de 61 à 64 Md€.',
  },
  S30: {
    id: 'S30',
    titre: 'CRE, délibération n° 2025-265 portant avis sur le projet d’arrêté relatif à la taxe sur l’utilisation de combustible nucléaire (versement nucléaire universel, VNU)',
    date: '02/12/2025',
    url: 'https://www.cre.fr/fileadmin/Documents/Deliberations/2025/251202_2025-265_Avis_arrete_tarifs_facteur_conversion_nucleaire.pdf',
    precision: 'Depuis le 01/01/2026, 50 % des revenus du parc nucléaire historique d’EDF au-delà du seuil de taxation et 90 % au-delà du seuil d’écrêtement sont taxés puis reversés à tous les consommateurs (minoration des factures). Le projet d’arrêté soumis à la CRE (et non l’arrêté définitif) fixe le tarif de taxation à 78 €/MWh et le tarif d’écrêtement à 110 €/MWh ; la loi impose le coût complet plus 5 à 25 €/MWh pour la taxation et plus 35 à 55 €/MWh pour l’écrêtement. Objectif de la loi : « permettre à EDF de dégager les moyens de financer ses investissements futurs, notamment dans le nouveau nucléaire ».',
  },
  S31: {
    id: 'S31',
    titre: 'Insee, comptes nationaux annuels, base 2020, édition 2025',
    date: '2025',
    url: 'https://www.insee.fr/fr/statistiques/fichier/8574689/T_7101.xlsx',
    precision:
      'Tableaux 7.101 (compte des sociétés non financières), 8.202 et 8.204 (patrimoine), 1.101 (PIB), 6.401 à 6.460 (capital fixe par branche) et 6.201 (valeur ajoutée par branche). Rendement net du capital des sociétés non financières en 2024 : excédent net d’exploitation ÷ actifs fixes nets = 199,6 ÷ 3 083,8 Md€ = 6,5 % (5,5 % en 2022, 7,0 % en 2023). Capital public net : actifs fixes nets des administrations publiques de 1 732,2 Md€ en 2024, pour un PIB de 2 919,9 Md€ (59,3 %). Industrie manufacturière (branches C10 à C33) en 2024 : capital fixe brut de 724,6 Md€, valeur ajoutée de 279,3 Md€ (rapport de 0,385), capital net de 365,2 Md€. 1 point de PIB 2024 = 29,2 Md€. Autres tableaux : https://www.insee.fr/fr/statistiques/fichier/8574720/T_8202.xlsx ; https://www.insee.fr/fr/statistiques/fichier/8574720/T_8204.xlsx ; https://www.insee.fr/fr/statistiques/fichier/8574657/T_1101_1103.xlsx ; https://www.insee.fr/fr/statistiques/fichier/8574685/T_6401_6460.zip ; https://www.insee.fr/fr/statistiques/fichier/8574681/T_6201_6203.xlsx.',
  },
  S32: {
    id: 'S32',
    titre: 'F. Caselli et J. Feyrer, « The Marginal Product of Capital », Quarterly Journal of Economics 122(2) (NBER, document de travail n° 11551)',
    date: '2007',
    url: 'https://www.nber.org/papers/w11551',
    precision:
      'Tableau II. Productivité marginale du capital des pays riches de 7,5 à 12,6 % (brute) selon les corrections, avec une dépréciation de 6 %, soit environ 1,5 à 6,6 % nette. Sert de repère au rendement net du capital privé de 6,5 % (S31).',
  },
  S33: {
    id: 'S33',
    titre: 'V. Ramey, « The Macroeconomic Consequences of Infrastructure Investment », NBER, document de travail n° 27625',
    date: '2020',
    url: 'https://www.nber.org/system/files/working_papers/w27625/w27625.pdf',
    precision:
      'Pages 39 et 41. Élasticité de la production au capital public de 0,065 à 0,12 selon les études ; le bas de la fourchette (0,065) est retenu pour le rail.',
  },
  S34: {
    id: 'S34',
    titre: 'P. Pfeiffer, J. Varga et J. in ’t Veld, « Quantifying Spillovers of Next Generation EU Investment », European Economy Discussion Paper 144, Commission européenne',
    date: 'juillet 2021',
    url: 'https://economy-finance.ec.europa.eu/system/files/2021-07/dp144_en.pdf',
    precision:
      'Pages 17 et 18, tableaux 4.1 et 11.1. Modèle QUEST : l’investissement NGEU (environ 4 % du PIB de l’UE) relève le PIB de l’UE de 0,7 % en 2030 et de 0,4 % en 2040 (0,3 et 0,2 si le capital public est peu productif) ; France : +0,4 % en 2030, dont 0,1 point de retombées des autres pays, et +0,2 % en 2040 ; élasticité de 0,12 et dépréciation de 5 %. Ces chiffres incluent l’effet de demande et ne se convertissent pas directement en rendement du capital.',
  },
  S35: {
    id: 'S35',
    titre: 'DG Trésor, « Les enjeux économiques de la transition vers la neutralité carbone », rapport final',
    date: 'janvier 2025',
    url: 'https://www.tresor.economie.gouv.fr/Articles/fe03c69a-9590-4368-b95e-ed761a023f53/files/5e8fa818-5c7d-48f5-aa60-c9ce4057b6b7',
    precision:
      'Pages 4 et 52 à 54. Le modèle Mésange n’a pas de fonction de production ; les investissements de transition sont analysés « sans qu’ils ne servent a priori à augmenter significativement la production ».',
  },
  S36: {
    id: 'S36',
    titre: 'FIPECO (F. Ecalle), « Le patrimoine des administrations publiques à la fin de 2023 »',
    date: '17/09/2024',
    url: 'https://www.fipeco.fr/pdf/PatrimoineAPU2023.pdf',
    precision:
      'Page 3. Consommation de capital fixe des administrations publiques en 2023 : 108 Md€ (d’après l’Insee), soit 6,3 % de 1 701,8 Md€ d’actifs fixes nets.',
  },
  S37: {
    id: 'S37',
    titre: 'Insee, « made in France », tableau T13 (contenu en importations de la demande finale)',
    date: '2015',
    url: 'https://www.insee.fr/fr/statistiques/fichier/4167487/mif_T13.xls',
    precision:
      'Contenu en importations de l’investissement (formation brute de capital fixe, stocks et objets de valeur) : 32,3 % en 2015, contre 24,6 % pour l’ensemble de la demande finale. Utilisé dans le moteur et la trajectoire pour tenir compte de la fuite commerciale spécifique à la FBCF (32,3 % contre 22,0 % sur la demande finale totale, S18).',
  },
  S38: {
    id: 'S38',
    titre: 'DARES, demandeurs d’emploi par métier recherché (domaines ROME), données mensuelles brutes',
    date: '09/2026',
    url: 'https://data.dares.travail-emploi.gouv.fr/api/explore/v2.1/catalog/datasets/dares_defm_stock_france_brut_mens/exports/csv',
    precision:
      'Catégories A et ABC, France métropolitaine, stock de 09/2026, additionné par groupe de domaines ROME (src/data/metiers.ts). Repère : 53,4 % des inscrits en catégories ABC le sont depuis moins d’un an (DARES, 09/2026).',
  },
  S39: {
    id: 'S39',
    titre: 'France Travail, enquête Besoins en main-d’œuvre (BMO) 2026',
    date: '2026',
    url: 'https://www.francetravail.org/files/live/sites/peorg/files/documents/Statistiques-et-analyses/Open-data/BMO/Base-open-data-BMO-2026.xlsx',
    precision:
      'Projets de recrutement et part de projets jugés difficiles, national, additionnés par famille professionnelle (FAP). Informatif : le modèle ne s’en sert pas.',
  },
  S40: {
    id: 'S40',
    titre: 'France Travail, principaux indicateurs statistiques, novembre 2025',
    date: '11/2025',
    url: 'https://www.francetravail.org/files/live/sites/peorg/files/documents/Statistiques-et-analyses/_Documentation/PRINCIPAUX_INDICATEURS_STATISTIQUES_Novembre_2025.pdf',
    precision:
      'Taux d’accès à l’emploi des demandeurs d’emploi : 36,5 % dans les 6 mois, dont 12,9 % pour un emploi durable. Repère du curseur sur la part de demandeurs d’emploi mobilisables.',
  },
  S41: {
    id: 'S41',
    titre: 'Insee, Informations rapides n° 192, chômage au deuxième trimestre 2026',
    date: '2026',
    url: 'https://www.insee.fr/fr/statistiques/fichier/version-html/9032359/IR192_Chomage_2T2026.pdf',
    precision:
      'Chômage au sens du Bureau international du travail (BIT). Repère : les chômeurs au sens du BIT représentent 45 % des inscrits en catégories ABC, et 75 % d’entre eux ne sont pas chômeurs de longue durée, soit environ 34 %.',
  },
  S42: {
    id: 'S42',
    titre: 'Insee Références, projections de population active',
    date: '30/06/2022',
    url: 'https://www.insee.fr/fr/statistiques/6453758',
    precision:
      'Variante à +50 000 migrants par an : environ 650 000 actifs supplémentaires en 2040, soit 0,68 à 0,72 actif par migrant net (0,7 retenu).',
  },
  S43: {
    id: 'S43',
    titre: 'Insee Première n° 2108, projections de population 2026',
    date: '2026',
    url: 'https://www.insee.fr/fr/statistiques/9004289',
    precision:
      'Scénario central : solde migratoire de +150 000 personnes par an.',
  },
  S44: {
    id: 'S44',
    titre: 'Insee, enquête Emploi 2025 : activité des immigrés',
    date: '2025',
    url: 'https://www.insee.fr/fr/statistiques/4195420',
    precision:
      'Taux d’emploi des immigrés de 15 à 64 ans : 61,9 % ; 71,9 % pour les personnes sans ascendance migratoire.',
  },
  S45: {
    id: 'S45',
    titre: 'Insee, comptes nationaux : tableau 3.301 (dépenses des administrations publiques par fonction, 2024) et tableau 3.217 (cotisations sociales, 2025)',
    date: '2025',
    url: 'https://www.insee.fr/fr/statistiques/fichier/8574707/T_3301.xlsx',
    precision:
      'Tableau 3.301 : fonctions 01 et 02 de la classification COFOG, 10,94 % de la dépense hors intérêts en 2024. Tableau 3.217 (cotisations sociales effectives, 446,3 Md€ en 2025) : https://www.insee.fr/fr/statistiques/8988821',
  },
  S46: {
    id: 'S46',
    titre: 'OCDE, Perspectives des migrations internationales 2021, chapitre 4 (p. 128 ; tableau 4.1)',
    date: '2021',
    url: 'https://doi.org/10.1787/da2bbd99-fr',
    precision:
      'Méthode centrale : les biens publics purs (défense, intérêts de la dette, fonctionnement des organes exécutifs et législatifs) ne varient pas avec la population.',
  },
  S47: {
    id: 'S47',
    titre: 'Banco de España, rapport annuel 2025, § 4.5 ; P. Cuadrado et A. Regil, Boletín Económico 2025/T2',
    date: '2025',
    url: 'https://www.bde.es/f/webbe/SES/Secciones/Publicaciones/PublicacionesAnuales/InformesAnuales/25/InfAnual_2025.pdf',
    precision:
      'Les immigrés expliquent environ la moitié de la croissance du PIB espagnol de 2022 à 2025 (1,7 point) et 0,5 point de la croissance du PIB par habitant ; l’évaluation « requeriría una visión de equilibrio general ». Décomposition comptable, non causale. Boletín Económico : https://www.bde.es/f/webbe/SES/Secciones/Publicaciones/InformesBoletinesRevistas/BoletinEconomico/25/T2/Fich/be2502-art10.pdf',
  },
  S48: {
    id: 'S48',
    titre: 'J. Monras, J. Vázquez-Grenno et F. Elias, « Understanding the Effects of Legalizing Undocumented Immigrants », version de travail',
    date: '08/10/2019',
    url: 'https://crei.cat/wp-content/uploads/2020/06/4-Underst.pdf',
    precision:
      'Régularisation espagnole de 2005 : 578 375 personnes régularisées (691 655 demandes, 83,6 % acceptées ; note 25, p. 11), population irrégulière estimée à « close to 1 million » (p. 3). Les cotisations ont augmenté de 4 189 € par personne régularisée, « only 55 percent of what we would have anticipated » d’un cotisant moyen.',
  },
  S49: {
    id: 'S49',
    titre: 'Funcas, note de presse sur la régularisation',
    date: '01/2026',
    url: 'https://www.funcas.es/wp-content/uploads/2026/01/NOTAPRENSA-7.pdf',
    precision:
      '840 000 personnes en situation irrégulière en Espagne au 01/01/2025. Le gouvernement espagnol prévoyait 500 000 bénéficiaires de la régularisation de 2026 (presse).',
  },
  S50: {
    id: 'S50',
    titre: 'Sénat, avis budgétaire « Immigration, asile et intégration », projet de loi de finances 2026',
    date: '2025',
    url: 'https://www.senat.fr/rap/a25-145-2/a25-145-2-syn.pdf',
    precision:
      'Population en situation irrégulière en France « estimée à 700 000 par le ministère de l’intérieur ».',
  },
  S51: {
    id: 'S51',
    titre: 'Insee, Informations rapides n° 270, « Au troisième trimestre 2026, le taux de chômage s’établit à 8,2 %, en hausse de 0,4 point sur un an »',
    date: '10/11/2026',
    url: 'https://www.insee.fr/fr/statistiques/9118603',
    precision:
      'Chômage au sens du Bureau international du travail (BIT), données CVS en moyenne trimestrielle, champ France (incluant Mayotte), personnes de 15 ans ou plus vivant en logement ordinaire. T3 2026 : 8,2 % de la population active et 2 630 milliers de chômeurs (−47 000 sur le trimestre ; 8,2 % au T1 2026 et 8,3 % au T2 2026).',
  },
  S52: {
    id: 'S52',
    titre: 'Insee Références, « Emploi, chômage, revenus du travail – édition juillet 2026 : Évolution de la population active »',
    date: '02/07/2026',
    url: 'https://www.insee.fr/fr/statistiques/8733063',
    precision:
      'Enquête Emploi 2025, champ France (personnes de 15 ans ou plus vivant en logement ordinaire). Population active au sens du BIT en moyenne 2025 : 31 834 milliers de personnes (15 524 milliers de femmes et 16 310 milliers d’hommes) ; taux d’activité des 15-64 ans de 75,1 %.',
  },
  S53: {
    id: 'S53',
    titre: 'Insee, Informations rapides n° 292, « Comptes nationaux trimestriels – résultats détaillés du troisième trimestre 2026 »',
    date: '27/11/2026',
    url: 'https://www.insee.fr/fr/statistiques/series/102680296',
    precision:
      'Révision à la baisse du PIB en volume au T3 2026 à −0,2 % (contre −0,1 % en première estimation), actant une récession technique en France ; acquis de croissance 2026 ramené à +0,1 %. Contexte de bas de cycle fin 2026 : taux d’épargne des ménages élevé (17,9 % en moyenne 2026, 17,4 % au T3) et taux d’utilisation des capacités à 81,5 %.',
  },
  S54: {
    id: 'S54',
    titre: 'Commission européenne (DG ECFIN), « Autumn 2026 Economic Forecast — France »',
    date: '17/11/2026',
    url: 'https://economy-finance.ec.europa.eu/economic-surveillance-eu-economy/economic-forecast-france_en',
    precision:
      'Prévisions économiques d’automne 2026 pour la France (2026-2028) : croissance +0,6 % en 2027 et +1,4 % en 2028 (0,4 % en 2026 avant la révision Insee du 27/11 à +0,1 %), déficit public à politique inchangée de 5,5 % en 2026, 5,4 % en 2027 et 5,7 % en 2028, charge d’intérêts à 2,6 % du PIB en 2026, 3,0 % en 2027 et 3,3 % en 2028, et dette publique de 119,2 % fin 2026, 122,1 % en 2027 et 123,2 % en 2028 (prolongée 2029-2035 par refinancement endogène au taux OAT et cible BCE 2,0 %, S58-S59).',
  },
  S55: {
    id: 'S55',
    titre: 'Agence France Trésor (AFT), « Principaux chiffres de la dette négociable de l’État »',
    date: 'novembre 2026',
    url: 'https://www.aft.gouv.fr/fr/principaux-chiffres',
    precision:
      'Durée de vie moyenne de la dette négociable de l’État autour de 8,5 ans (8 ans et 154 jours fin novembre 2026), utilisée pour modéliser le refinancement progressif (1 / 8,5 du stock renouvelé chaque année + déficit annuel + opérations hors déficit).',
  },
  S56: {
    id: 'S56',
    titre: 'T. Laubach, « New Evidence on the Interest Rate Effects of Budget Deficits and Debt », Journal of the European Economic Association, 7(4), p. 858-885',
    date: '2009',
    url: 'https://doi.org/10.1162/JEEA.2009.7.4.858',
    precision:
      'Calibration empirique de la sensibilité des taux souverains longs aux fondamentaux budgétaires : +2,5 pdb/pt de dette sous 130 % du PIB (+4,0 pdb/pt au-delà de 130 %, Borgy et al. S57) et +18 pdb/pt de déficit public (fourchette empirique 15 à 30 pdb).',
  },
  S57: {
    id: 'S57',
    titre: 'V. Borgy, T. Laubach, J.-S. Mésonnier et J.-P. Renne, « Fiscal Sustainability, Default Risk and Euro Area Sovereign Bond Spreads », Banque de France, document de travail n° 350',
    date: 'octobre 2011',
    url: 'https://doi.org/10.2139/ssrn.1943516',
    precision:
      'Modélisation jointe des courbes de taux souverains, de la soutenabilité budgétaire et du risque de défaut / institutionnel en zone euro. Sert de repère à la prime de risque OAT continue et à la prime de friction institutionnelle en cas de remise en cause unilatérale des traités européens.',
  },
  S58: {
    id: 'S58',
    titre: 'Commission européenne, « Debt Sustainability Monitor 2025 » — Trajectoire France à politique inchangée',
    date: '2025-2026',
    url: 'https://economy-finance.ec.europa.eu/',
    precision:
      'Convention d’ancrage du déflateur à moyen terme sur la cible officielle d’inflation de la BCE (2,0 %/an dès 2029) et dynamique endogène de charge d’intérêts par refinancement du stock de dette au taux de marché.',
  },
  S59: {
    id: 'S59',
    titre: 'A.-L. Delatte et A. Guillaume (Public Finance Lab), « Rétablir les comptes publics sans sacrifier l’avenir »',
    date: 'décembre 2026',
    url: 'https://publicfinancelab.eu/',
    precision:
      'Semi-élasticité des stabilisateurs automatiques en France (~0,57 pt de solde par point de PIB réel, correspondant à ~47 centimes de recettes par euro de PIB avec effet dénominateur), cohérence DSM 2025 et chiffrage des mesures fiscales et budgétaires.',
  },
  S60: {
    id: 'S60',
    titre: 'G. Capelle-Blancard, « La taxation des transactions financières : optimiser le dispositif français »',
    date: '2024',
    url: 'https://www.parisschoolofeconomics.eu/',
    precision:
      'Rendement empirique estimé à ~2 Md€/an à 0,6 % avec élargissement aux transactions intrajournalières (vs 5 Md€ affichés en An 1 : pondération à 50 % dans les scénarios réalistes).',
  },
  S61: {
    id: 'S61',
    titre: 'DGFiP et Sénat (Commission des finances), bilan du contrôle fiscal 2025',
    date: '2025-2026',
    url: 'https://www.impots.gouv.fr/',
    precision:
      'Rendement incrémental du contrôle fiscal (~2,8 Md€/an via ciblage IA/data mining hors facturation électronique déjà votée) : pondération empirique à 45 % sur la ligne fraude fiscale.',
  },
  S62: {
    id: 'S62',
    titre: 'F. Ortega et G. Peri (2014, JIE) ; F. Jaumotte, K. Koloskova et S. Saxena (FMI, 2016)',
    date: '2014–2016',
    url: 'https://www.imf.org/en/Publications/Spillover-Notes',
    precision:
      'Ortega & Peri (2014, Journal of International Economics 92(2)) et FMI Spillover Note 2016/008 : ajustement du capital physique et complémentarité des compétences lors d’un accroissement de la population active migratoire, fondant l’élasticité du PIB potentiel calibrée à 0,95.',
  },
  S63: {
    id: 'S63',
    titre: 'H. d’Albis, E. Boubtane et D. Coulibaly (2018–2019) ; X. Chojnicki, L. Ragot et N.-P. Sokhna (CEPII, 2022)',
    date: '2018–2022',
    url: 'https://www.science.org/doi/10.1126/sciadv.aaq0883',
    precision:
      'Science Advances 4(6) / JEDC 2019 et Revue économique 73 (CEPII) : absence de hausse du chômage agrégé et contribution macroéconomique et budgétaire nette positive d’actifs immigrés en emploi (solde net comptable de l’ensemble de la population immigrée entre −0,5 % et +0,05 % du PIB).',
  },
  S64: {
    id: 'S64',
    titre: 'Banque de France, « Comprendre les comptes annuels et les équilibres financiers 2025 » (Rapport annuel 2025)',
    date: 'mars 2026',
    url: 'https://www.banque-france.fr/fr/la-banque-de-france/rapport-annuel',
    precision:
      'Taux fixe moyen des titres de politique monétaire (APP/PEPP) portés à l’actif de la Banque de France : 0,68 % en 2025 (contre un coût moyen de refinancement au taux de la facilité de dépôt de 2,26 % au passif ; charge nette de politique monétaire ramenée de −15,3 à −5,2 Md€).',
  },
  S65: {
    id: 'S65',
    titre: 'Agence France Trésor (AFT), Sénat et Cour des comptes, « Programme de financement 2026 et évaluations des titres indexés sur l’inflation (OATi / OAT€i) »',
    date: '2024–2026',
    url: 'https://www.aft.gouv.fr/',
    precision:
      'Émissions MLT nettes 2026 de 310 Md€ (~10 % d’OATi/OAT€i) ; provision d’indexation sur le stock existant : 15,8 Md€ (2023), 7,0 Md€ (2024), 4,9 Md€ (2025), surcoût +15,5 Md€ (2022). Arrêter les nouvelles émissions (précédent allemand fin 2023) économise 0 Md€/an en espérance à inflation ancrée à 2,0 % (parité de Fisher) tout en supprimant un risque budgétaire asymétrique.',
  },
  S66: {
    id: 'S66',
    titre: 'C. Altavilla, G. Carboni et R. Motto, « Asset Purchase Programs and Financial Markets: Lessons from the Euro Area », International Journal of Central Banking, 17(4), p. 1–48 (ECB Working Paper n° 1864)',
    date: 'octobre 2021',
    url: 'https://www.ecb.europa.eu/pub/pdf/scpwps/ecbwp1864.en.pdf',
    precision:
      'Des achats souverains de la BCE de 10 % du PIB compriment les rendements à 10 ans de la zone euro d’environ 65 pdb (~6,5 pdb/pt de PIB) via les canaux de durée et de risque de crédit ; calibre le soutien secondaire Palier B (~6 pdb sur ~1 707 Md€ refinancés en 4 ans ≈ 1,0 Md€/an).',
  },
  S67: {
    id: 'S67',
    titre: 'France Assureurs, « L’assurance vie en 2025 — Bilan annuel »',
    date: '2026',
    url: 'https://www.franceassureurs.fr/',
    precision:
      'Encours total de l’assurance-vie de 2 036,8 Md€ fin 2025 (+5,4 % sur un an), collecte nette de +52,5 Md€ et ~24 % des placements investis en obligations souveraines.',
  },
  S68: {
    id: 'S68',
    titre: 'C. M. Reinhart et M. B. Sbrancia, « The Liquidation of Government Debt », Economic Policy, 30(82), p. 291–333',
    date: 'avril 2015',
    url: 'https://doi.org/10.1093/epolic/eiv003',
    precision:
      'Répression financière dans 12 pays avancés dont la France (1945–1980) : 1 à 5 % du PIB/an de baisse de charge d’intérêts et d’érosion réelle de la dette sous contrôle des capitaux ; ramené au contexte 2026 (~53 % de détention non-résidente, BdF S7), borne l’effet des planchers domestiques Palier D (~5,0 Md€/an).',
  },
  S69: {
    id: 'S69',
    titre: 'É. Monnet, Controlling Credit: Central Banking and the Planned Economy in Postwar France, 1948–1973, Cambridge University Press',
    date: '2018',
    url: 'https://doi.org/10.1017/9781108227322',
    precision:
      'Analyse institutionnelle du « circuit du Trésor » et des planchers de bons du Trésor de l’après-guerre français, et de la rupture structurelle qu’introduit l’ouverture des marchés de capitaux en zone euro.',
  },
  S70: {
    id: 'S70',
    titre: 'S. Gechert, « What fiscal policy is most effective? A meta-regression analysis », Oxford Economic Papers, 67(3), p. 553–580',
    date: 'juillet 2015',
    url: 'https://doi.org/10.1093/oep/gpv027',
    precision:
      'Méta-analyse de 104 études : le multiplicateur de dépense publique est proche de 1,0 (supérieur de 0,3–0,4 aux impôts et transferts) et le multiplicateur d’investissement public le dépasse d’environ +0,5 (ordre de grandeur ~1,4–1,5).',
  },
  S71: {
    id: 'S71',
    titre: 'S. Gechert et A. Rannenberg, « Which Fiscal Multipliers Are Regime-Dependent? A Meta-Regression Analysis », Journal of Economic Surveys, 32(4), p. 1160–1182',
    date: 'septembre 2018',
    url: 'https://doi.org/10.1111/joes.12241',
    precision:
      'Méta-analyse de 98 études (> 1 800 estimations) : en bas de cycle / récession, les multiplicateurs de dépense sont majorés de +0,6 à +0,9 point (et dépassent nettement 1), tandis que les multiplicateurs fiscaux varient peu avec le cycle.',
  },
  S72: {
    id: 'S72',
    titre: 'Insee et DG Trésor (J. Bardaji, B. Campagne, M.-B. Khder, Q. Laffargue et O. Lequien), « Le modèle macroéconométrique Mésange : réestimation et nouveautés », document de travail n° G2017/04',
    date: 'mai 2017',
    url: 'https://www.insee.fr/fr/statistiques/2867879',
    precision:
      'Multiplicateur de l’investissement public de 1,31 dès la 1ère année ; choc composite de dépenses publiques de 0,78 (An 1), 1,06 (An 2) et 1,03 (An 3), soit un ratio An 1 / année pleine d’environ 0,75 (« ¾ / 1 / 1 »).',
  },
  S73: {
    id: 'S73',
    titre: 'P. Aldama et J.-F. Ouvrard (Banque de France), « Variantes analytiques du modèle de prévision et simulation de la Banque de France pour la France (FR-BDF) », document de travail n° 750',
    date: 'janvier 2020',
    url: 'https://publications.banque-france.fr/',
    precision:
      'Borne basse hors bas de cycle : un choc d’investissement public de 1 point de PIB relève le PIB de +0,74 % en 1ère année et +0,85 % en 2e année.',
  },
  S74: {
    id: 'S74',
    titre: 'Cour des comptes, « Situation financière et perspectives du système de retraites », et COR, rapports annuels',
    date: 'février 2025–2026',
    url: 'https://www.ccomptes.fr/',
    precision:
      'Déficit du système de retraites de 5,1 Md€ en 2025 à 12,8 Md€ en 2035 (budget ~422 Md€) ; sensibilité à l’âge légal (64 → 63 ans = 5,8 Md€/an en 2035 ; 64 → 65 ans = 8,4 Md€/an) ; coût total d’un retour à 60 ans (40 annuités) + revalorisation minimum contributif évalué à 50–58 Md€/an (soit 41–49 Md€ au-delà des 9 Md€ d’An 1 S1).',
  },
  S75: {
    id: 'S75',
    titre: 'HCAAM, « L’articulation entre assurance maladie obligatoire et complémentaire » (Scénario 3 « Grande Sécu »)',
    date: 'janvier 2022',
    url: 'https://www.securite-sociale.fr/la-secu-cest-quoi/institution/hcaam',
    precision:
      'Coût complet pour les finances publiques de 22,5 Md€ (18,8 Md€ de transferts de soins + pertes de TSA/taxes) pour ~70 % du périmètre des organismes complémentaires, dégageant ~5,4 Md€ d’économies de frais de gestion.',
  },
  S76: {
    id: 'S76',
    titre: 'DREES, « Situation financière des organismes complémentaires assurant une couverture santé en 2024 »',
    date: 'décembre 2025',
    url: 'https://drees.solidarites-sante.gouv.fr/',
    precision:
      '46,5 Md€ de cotisations collectées en 2024 (+8,2 %), 36,8 Md€ de prestations versées (taux de reversement de 79 %) et 8,8 Md€ de charges de gestion (18,8 %).',
  },
  S77: {
    id: 'S77',
    titre: 'DREES et Sénat, « Minima sociaux et prestations sociales »',
    date: '2024–2025',
    url: 'https://drees.solidarites-sante.gouv.fr/',
    precision:
      'Dépenses totales de minima sociaux de 31,6 Md€/an (dont 11–13 Md€ d’allocations RSA) ; non-recours estimé à ~1/3 au RSA et ~50 % à l’ASPA ; revalorisation complète de l’ASPA au seuil de pauvreté estimée autour de ~2 Md€ au Sénat.',
  },
  S78: {
    id: 'S78',
    titre: 'Insee, Comptes nationaux trimestriels par secteur institutionnel (dividendes reçus par les ménages et EI, 2023–2025)',
    date: '2026',
    url: 'https://www.insee.fr/fr/statistiques',
    precision:
      'Dividendes bruts reçus par les ménages : 61,0 Md€ (2023), 74,9 Md€ (2024) et 64,3 Md€ (2025), soit 66,7 Md€ en moyenne (assiette déjà soumise à 17,2–18,6 % de prélèvements sociaux ; l’assiette fiscalement déclarée à l’IR/PFU est inférieure, ~23–35 Md€, France Stratégie S81).',
  },
  S79: {
    id: 'S79',
    titre: 'A. Bozio et É. Wasmer, « Les politiques d’exonérations de cotisations sociales : une inflexion nécessaire », et Groupe d’experts sur le SMIC / Sénat',
    date: 'octobre 2024',
    url: 'https://www.vie-publique.fr/',
    precision:
      'Allègements généraux ~75–80 Md€/an (dont ~25 Md€ de bandeau maladie jusqu’à 2,5 SMIC et ~9,6 Md€ de bandeau famille jusqu’à 3,5 SMIC) ; efficacité sur l’emploi non démontrée au-delà de 1,6 SMIC ; le recentrage > 2 SMIC (S1) représente 7 à 9 Md€/an (Groupe d’experts SMIC / Sénat), et ~13–15 Md€/an > 1,6 SMIC.',
  },
  S80: {
    id: 'S80',
    titre: 'Cour des comptes, « Les dépenses fiscales » (Voies et moyens t. II) et « Le pacte Dutreil : un dispositif fiscal en forte croissance à mieux cibler »',
    date: 'novembre 2025–2026',
    url: 'https://www.ccomptes.fr/',
    precision:
      'Dépenses fiscales totales ~105,6 Md€ en 2025 ; pacte Dutreil = 5,5 Md€ en 2024 (65 % captés par le top 1 %) ; Pilier 2 OCDE ≈ 0,5 Md€/an en France.',
  },
  S81: {
    id: 'S81',
    titre: 'Comité d’évaluation des réformes de la fiscalité du capital (France Stratégie), Rapport final, et IPP (S. Duchesne, B. Garbinti, L. Josseran, F. Reutzel)',
    date: 'octobre 2023 – juin 2025',
    url: 'https://www.ipp.eu/',
    precision:
      'Manque à gagner ISF→IFI de 4,2–4,5 Md€/an (6,3 Md€ d’ISF maintenu vs 1,8 Md€ d’IFI initial) ; suppression du PFU estimée à 9,0 Md€ en statique (IPP 2025), mais forte élasticité comportementale des dividendes déclarés (~14 Md€ avant 2018 vs > 23 Md€ après 2018).',
  },
  S82: {
    id: 'S82',
    titre: 'H. Kleven, C. Landais, E. Saez et G. Zucman, « Taxation and Migration: Evidence and Policy Implications », Journal of Economic Perspectives, 34(4), p. 119–142',
    date: '2020',
    url: 'https://doi.org/10.1257/jep.34.4.119',
    precision:
      'Revue de littérature empirique sur l’élasticité migratoire des contribuables aisés : documente les bornes basses de rendement (exil fiscal et réorganisation en holdings) pour un ISF élargi et une taxe plancher sur les très hauts patrimoines > 100 M€.',
  },
  S83: {
    id: 'S83',
    titre: 'DGFiP et Sénat (Commission des finances), Rapports budgétaires PLF 2025–2027 (CVAE, TSN, rachats d’actions, IFI, crypto-actifs)',
    date: '2025–2026',
    url: 'https://www.senat.fr/',
    precision:
      'Compensation TVA de la CVAE ≈ 10,4 Md€ (moy. 2020–2023) ; TSN (taxe GAFAM 3 %) ≈ 0,70–0,79 Md€/an (2024–2025) ; IFI = 2,2 Md€ (2024) et 2,3 Md€ (2025) ; taxe de 8 % sur rachats d’actions (LF 2025, sur ~30 Md€/an du CAC 40) de quelques centaines de M€ ; assiette crypto-actifs volatile.',
  },
  S84: {
    id: 'S84',
    titre: 'I4CE, « Panorama des financements climat — Édition 2025 », et ADEME, « Transition(s) 2050 : emplois et compétences »',
    date: '2024–2025',
    url: 'https://www.i4ce.org/',
    precision:
      'Investissements climat en France de 102 Md€ (2024) et ~103 Md€ (2025) dans les secteurs bâtiment, transports, énergie et industrie ; intensité en emplois ADEME de ~10 000–15 000 ETP/Md€ dans la rénovation thermique/bâtiment et ~8 000–14 000 ETP/Md€ dans les énergies renouvelables.',
  },
  S85: {
    id: 'S85',
    titre: 'Plan d’investissement productif textile',
    date: '12/11/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/11/Plan_investisssement_TEXTILE.pdf',
    precision:
      'Tableau d’investissements supplémentaires (p. 22) : 240 M€/an État + 450 M€/an pôle public bancaire, redéploiements PAC et autres acteurs = 690 M€/an (0,69 Md€/an, soit 3,45 Md€ sur le quinquennat) ; au moins 55 000 emplois directs ; objectif 10 % de vêtements neufs fabriqués en France en 2032 (vs 3 %) et 25 % issus de l’économie circulaire (70 000 t réemployées, 200 000 t recyclées). Cite un déficit commercial habillement de 14 Md€/an (12 % du déficit commercial français).',
  },
  S86: {
    id: 'S86',
    titre: 'Plan thématique « Abolir la pauvreté »',
    date: '13/11/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/11/PLAN-ABOLIR-LA-PAUVRETE.pdf',
    precision:
      'Garantie d’autonomie remplaçant le RSA et ouverte dès 18 ans (16 ans en lycée pro), versée automatiquement par l’État au seuil de pauvreté à 60 % du niveau de vie médian (1 337 €/mois pour une personne seule, 2 807 €/mois pour un couple avec deux enfants < 14 ans, prestations sociales incluses ; p. 17), ASPA au seuil de pauvreté, SMIC à 1 700 € net, plafonnement des carburants à 1,70 €/l et régularisation des travailleur·euses, étudiant·es et parents d’enfants scolarisés sans papiers. Aucun chiffrage budgétaire global de la mesure (cite 67 Md€/an de coût de la pauvreté selon le collectif ALERTE).',
  },
  S87: {
    id: 'S87',
    titre: 'Plan thématique « Construire une société féministe et émancipatrice »',
    date: '24/11/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/11/PLAN-CONSTRUIRE-UNE-SOCIETE-FEMINISTE-ET-EMANCIPATRICE.pdf',
    precision:
      'Annonce dès le budget rectificatif An 1 « a minima les 3 Md€ » contre les violences sexistes et sexuelles (vs 2,6 Md€ supplémentaires dans S1) et 2 Md€ complémentaires contre les violences faites aux enfants (aligné sur S1). Mesures non chiffrées globalement : abrogation du quotient conjugal remplacé par un crédit d’impôt par enfant, congé d’accueil de l’enfant de 20 semaines par parent, 500 000 places en crèche/modes de garde sur 5 ans, arrêt menstruel et APD à 0,7 % du RNB.',
  },
  S88: {
    id: 'S88',
    titre: 'Plan thématique « Droits des enfants » (Plan Enfance)',
    date: '19/11/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/11/PLAN-ENFANCE_ST.pdf',
    precision:
      'Service public de la petite enfance avec gratuité des crèches publiques, ouverture progressive de 500 000 places d’accueil (ratio 5 enfants/adulte) et arrêt des aides aux crèches privées lucratives ; loi pluriannuelle contre les violences faites aux enfants (cite 9,7 Md€ de coût du déni selon la CIIVISE) et renforcement ASE/PJJ/médecine scolaire. Sans tableau budgétaire global.',
  },
  S89: {
    id: 'S89',
    titre: 'Plan thématique Mer',
    date: '23/11/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/11/PLAN-MER_ST.pdf',
    precision:
      'Plan thématique sans tableau d’investissement global. Mesures chiffrées partielles : fléchage d’au moins 150 M€/an issus de l’ETS vers la décarbonation maritime dès 2027, électrification des quais portuaires d’ici 2030, flotte stratégique nationale d’~1 Mt (contrats 15 ans et aides remboursables), accélération de l’éolien en mer, arrêt du canal Seine-Nord Europe et rattrapage recherche marine (cite 10 M€/an manquants à l’Ifremer).',
  },
  S90: {
    id: 'S90',
    titre: 'Plan thématique Handicap',
    date: '01/12/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/12/PLAN-HANDICAP_ST.pdf',
    precision:
      'Plan thématique sans chiffrage budgétaire global : AAH au seuil de pauvreté, financement intégral de la PCH sans barrière d’âge à 60 ans, statut de fonctionnaire à temps plein pour les AESH (vs ~900 € net/mois à 24 h), retour à 100 % de logements neufs accessibles (abrogation loi ELAN), postes ULIS/RASED et renforcement de l’OETH (6 %).',
  },
  S91: {
    id: 'S91',
    titre: 'Plan thématique Eau',
    date: '01/12/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/12/plan_EAU_web.pdf',
    precision:
      'Plan thématique sans tableau d’investissement global : doublement du taux de renouvellement des canalisations (0,6 % → 1,2 %/an sur ~1 M km d’eau potable et 400 000 km d’assainissement ; 1 litre sur 5 perdu), fin du plafond mordant des agences de l’eau (100 % des redevances affectées à l’eau), refonte en agences écorégionales, triplement de la police de l’eau et reprise publique de l’assainissement (dont 5 M d’installations autonomes). Cite > 1 Md€/an de dépollution pesticides/nitrates et 6 à 11 Md€/an avec les PFAS.',
  },
  S92: {
    id: 'S92',
    titre: 'Plan thématique Ruralités',
    date: '09/10/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/10/plan_RURALITE_web.pdf',
    precision:
      'Plan thématique sans tableau budgétaire global : réforme de la DGF, désenclavement, centres de santé publics et reprise de l’objectif d’isolation d’au moins 700 000 logements/an (S2).',
  },
  S93: {
    id: 'S93',
    titre: 'Plan thématique Enseignement supérieur et recherche (ESR)',
    date: '26/10/2026',
    url: 'https://melenchon2027.fr/wp-content/uploads/2026/10/plan_ESR_lowres.pdf',
    precision:
      'Plan thématique sans tableau d’investissement global : création de 250 000 places dans l’ESR public (3,5 Md€ en An 1 dans S1), revenu étudiant au seuil de pauvreté (1 337 €/mois), réorientation des financements privés apprentissage (~23 Md€ en 2025) et du CIR (> 8 Md€ en 2025) vers les budgets pérennes des universités et laboratoires.',
  },
}

export const PLANS_INVESTISSEMENT_URL = 'https://melenchon2027.fr/programme/plans-investissement/'
export const PLANS_THEMATIQUES_URL = 'https://melenchon2027.fr/programme/plans-thematiques/'

export interface Hypothese {
  libelle: string
  valeur: number
  unite: string
  statut: StatutFiabilite
  source: string
  /** Vrai si la valeur est dérivée d'autres hypothèses. */
  calcule?: boolean
  /** Références du registre des sources, si la valeur est sourcée. */
  refs?: SourceId[]
  note: string
}
