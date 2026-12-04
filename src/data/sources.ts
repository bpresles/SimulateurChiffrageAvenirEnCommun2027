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
      'Chiffre repris d’un document officiel : programme (S1 à S6), Banque de France (S7, S13, S18), BCE (S8, S9), Insee (S10 à S12, S51 à S53), projet de loi de finances 2027 (S14), Commission européenne (S54, S58) ou Agence France Trésor (S55) ; socle macroéconomique mis à jour le 27/11/2026 (S53, S54, S55) et prolongé 2029-2035 selon S58 et S59. Les études S15 à S17 servent de repères pour l’effet durable des investissements, le bilan espagnol S19 pour la part des prêts empruntée et le rythme des investissements, Laubach (S56) ainsi que Borgy et al. (S57) pour la sensibilité des spreads souverains OAT, le Public Finance Lab (S59) pour la semi-élasticité des stabilisateurs automatiques (~0,57 pt), Capelle-Blancard (S60) pour le rendement empirique de la TTF et la DGFiP (S61) pour le recouvrement du contrôle fiscal. Les comptes nationaux de l’Insee (S31), son tableau « made in France » (S37 : 32,3 % d’importations sur la FBCF), les études et rapports S32 à S35 et la note de FIPECO (S36) documentent le rendement du capital (2 % par an), le contenu en importations de l’investissement et le report de la demande (0,45) : ces paramètres sont des hypothèses de modélisation dérivées de ces sources. Les sources S20 à S30 documentent l’électricité à prix régulé et le rachat d’Engie ; les chiffres de marché d’Engie (S28, S29) sont des sources secondaires. Les demandeurs d’emploi (S38) et les projets de recrutement (S39) sont des données brutes officielles ; S40 à S50, S62 et S63 documentent la main-d’œuvre, l’impact macroéconomique et budgétaire de l’immigration de travail (élasticité offre 0,95) et la régularisation.',
  },
  'estimation-externe': {
    label: 'Estimation externe citée',
    description:
      'Fourchette attribuée à des instituts, citée par un assistant IA ; elle ne figure pas sur le site du programme et n’a pas été vérifiée.',
  },
  'hypothese-non-sourcee': {
    label: 'Hypothèse non sourcée',
    description:
      'Valeur estimée avec un assistant IA, sans source vérifiable : 8 filières, retours sectoriels, emplois hors livrets, montants des leviers (hors CADES), dépenses et recettes d’année pleine.',
  },
  'hypothese-modele': {
    label: 'Hypothèse de modélisation',
    description: 'Paramètre ajouté ou fixé par cet outil pour corriger ou compléter le modèle d’origine.',
  },
}

export type SourceId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8' | 'S9' | 'S10' | 'S11' | 'S12' | 'S13' | 'S14' | 'S15' | 'S16' | 'S17' | 'S18' | 'S19' | 'S20' | 'S21' | 'S22' | 'S23' | 'S24' | 'S25' | 'S26' | 'S27' | 'S28' | 'S29' | 'S30' | 'S31' | 'S32' | 'S33' | 'S34' | 'S35' | 'S36' | 'S37' | 'S38' | 'S39' | 'S40' | 'S41' | 'S42' | 'S43' | 'S44' | 'S45' | 'S46' | 'S47' | 'S48' | 'S49' | 'S50' | 'S51' | 'S52' | 'S53' | 'S54' | 'S55' | 'S56' | 'S57' | 'S58' | 'S59' | 'S60' | 'S61' | 'S62' | 'S63'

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
export const DATE_VERIFICATION = '08/11/2026'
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
    date: '08/11/2026 (consultation)',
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
}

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
