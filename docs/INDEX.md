# Index de la documentation — runstat

> `docs/` est la **source de vérité** du projet. Toute nouvelle session commence ici.
> Dernière consolidation : **2026-11-30**, à partir de la session de grilling du même jour ; mise à jour le même jour
> après l'implémentation du jalon M0 ([history/2026-11-30-m0-implementation.md](history/2026-11-30-m0-implementation.md)),
> puis du 2026-12-07 au 2026-12-09 (démarrage de M1, polices, couleurs, page `/design`, maquettes).

## État du projet

- **Phase** : **jalon M1 (design) en cours depuis le 2026-12-07** (D-053). Polices choisies : famille Barlow seule
  (D-054). Couleurs : échelle d'intensité pour les types et les zones FC (D-055), accent magenta (D-056, à 343° : D-058). Page de
  design system dans l'app, route `/design` (D-057), validée sur l'iPhone (D-059). Maquettes sur `/mockups` (D-060) : Accueil (D-061) et Semaines + sheet (D-065) validées. M0 (socle et spikes) clos le 2026-12-01 (D-052) : décodage FIT sur le client (D-048), déploiement par la
  CI seule (D-051) ; vérifications reportées : passkeys (H-09) en M2, plateforme sur l'iPhone réel (H-10, H-11) en M4.
  Les jalons suivants ne démarrent que sur demande explicite (D-043).
- **Le projet en bref** : PWA mobile-first (iPhone) d'analyse de course à pied, alimentée par l'**API Garmin Connect
  « Personal »**, pour **le propriétaire seul** + une **démo publique à données synthétiques** ; hébergement **0 €**
  (Cloudflare + Neon) ; vitrine portfolio.
- **Prochaine étape** : M1, **validation sur l'iPhone de la maquette Séance** (construite le 2026-12-09,
  `/mockups/activities/$id`, ouverte depuis le sheet d'une semaine ou l'Accueil), dernière maquette de M1, et
  réponse à **O-31** (carte du parcours) — voir
  [planning/roadmap.md](planning/roadmap.md#avancement-de-m1-démarré-le-2026-12-07-d-053). Avant M2 : O-01 (domaine,
  lié aux passkeys).

## Ordre de lecture recommandé pour une nouvelle session

1. Ce fichier (statuts, carte des documents).
2. [product/vision.md](product/vision.md) — quoi et pourquoi.
3. [decisions/decision-log.md](decisions/decision-log.md) — tableau de synthèse en tête de fichier.
4. [open-questions.md](open-questions.md) — ce qui n'est **pas** décidé ou **pas** vérifié.
5. Puis le document lié à la tâche (voir la carte ci-dessous).

## Légende des statuts

| Statut | Signification |
|---|---|
| **VALIDATED** | Décision **explicitement** choisie ou formulée par le propriétaire (sélection d'une option, réponse écrite). |
| **PROPOSED** | Proposition (le plus souvent de Claude) **non validée explicitement**. Le plan de fin de session et ses choix par défaut ne sont plus concernés : ils sont VALIDATED depuis D-044. |
| **HYPOTHESIS** | Fait supposé, à vérifier (spike, mesure, documentation). Identifiants `H-xx`. |
| **REJECTED** | Option écartée ; la raison et l'auteur de l'écart sont indiqués. |
| **OPEN** | Question non résolue, qui revient au propriétaire. Identifiants `O-xx`. |
| **SUPERSEDED** | Décision validée puis **remplacée** par une décision ultérieure. Conservée pour la traçabilité, avec un renvoi. (Statut ajouté aux cinq statuts demandés pour ne pas confondre « remplacée » et « rejetée ».) |

Règles d'interprétation :
- Le silence du propriétaire **ne vaut pas** validation.
- Une recommandation de Claude ne devient VALIDATED que si le propriétaire l'a **sélectionnée explicitement**.
- Les faits externes (quotas, API) ne sont pas des décisions : ils sont datés et sourcés dans
  [research/external-facts.md](research/external-facts.md).

## Identifiants

| Préfixe | Objet | Où |
|---|---|---|
| `D-xxx` | Décision | [decisions/decision-log.md](decisions/decision-log.md) |
| `O-xx` | Question ouverte | [open-questions.md](open-questions.md#1-questions-ouvertes-open--décisions-qui-reviennent-au-propriétaire) |
| `H-xx` | Hypothèse à vérifier | [open-questions.md](open-questions.md#2-hypothèses-à-vérifier-hypothesis) |
| `C-xx` | Contradiction ou tension | [open-questions.md](open-questions.md#3-contradictions-et-tensions-détectées) |
| `Qn` | Question de la session de grilling | [history/2026-11-30-grilling-session.md](history/2026-11-30-grilling-session.md) |
| `M0`–`M6` | Jalons | [planning/roadmap.md](planning/roadmap.md) |

## Carte des documents

| Document | Contenu | À consulter pour… |
|---|---|---|
| [product/vision.md](product/vision.md) | Besoin, utilisateurs, objectifs, principes produit, périmètre v1 et hors v1, évolution de la vision | Comprendre le produit et ses limites |
| [product/strategy.md](product/strategy.md) | Nature du projet (perso + portfolio), tension « SaaS », modèle de coûts 0 €, stratégie portfolio, contraintes, risques | Toute question de positionnement, de coût ou de contrainte contractuelle |
| [product/features.md](product/features.md) | Écrans (contenu et statut de chaque bloc), navigation, bandeaux, 9 parcours utilisateurs | Concevoir ou implémenter un écran |
| [specs/business-rules.md](specs/business-rules.md) | Règles métier et calculs : conventions, 7 types, classification, semaines, objectifs, records, limite EF, allure max EF, VO2max/VDOT, stats, courses, santé, sync, confidentialité | Implémenter `src/domain/` ou vérifier un chiffre |
| [design/ui-ux.md](design/ui-ux.md) | Identité « instrument de mesure », plateformes, interactions iOS, composants, processus maquettes, détails PWA, budgets | Jalon M1, tout travail d'UI |
| [architecture/overview.md](architecture/overview.md) | Stack, principes, schéma, rendu SPA, Worker (crons, queue, ingestion, décodeur FIT, sync, auth), client, sécurité, CI/CD, budgets free tier, **état actuel du code, écarts corrigés et choix d'implémentation PROPOSED de M0** | Toute décision ou tâche technique |
| [architecture/data-model.md](architecture/data-model.md) | Tables Postgres, stores IndexedDB, clés KV, bucket R2, queue | Schéma, migrations, sync |
| [research/external-facts.md](research/external-facts.md) | Faits vérifiés au 2026-11-30 avec sources : Garmin Personal (dont les endpoints du client officiel), Strava, Intervals.icu, Neon, Cloudflare, TanStack Start (constats sur le code installé), SDK FIT, pnpm ; réponses aux 6 questions initiales | Vérifier une contrainte externe |
| [decisions/decision-log.md](decisions/decision-log.md) | 65 décisions (contexte, problème, alternatives, raisons, conséquences, statut) + options écartées | Savoir ce qui est décidé et pourquoi |
| [open-questions.md](open-questions.md) | 31 questions (13 encore ouvertes), 26 hypothèses (résultats des spikes M0), 12 contradictions (C-06 à clarifier, C-12 à traiter en M2), informations manquantes | Savoir ce qui reste à trancher ou à vérifier |
| [planning/roadmap.md](planning/roadmap.md) | Prérequis, jalons M0–M6 (avancement de M0), stratégie de vérification | Planifier ou démarrer un jalon |
| [history/2026-11-30-grilling-session.md](history/2026-11-30-grilling-session.md) | Demande d'ouverture verbatim, déroulé, réponses exactes aux 37 questions, clôture | Retrouver la formulation exacte d'une demande ou d'une réponse |
| [history/2026-11-30-m0-implementation.md](history/2026-11-30-m0-implementation.md) | Session d'implémentation du jalon M0 : demande verbatim, réponse à O-23, réalisations, constats, reste à faire | Savoir ce qui a été fait en M0 et pourquoi |
| [../spikes/README.md](../spikes/README.md) (hors `docs/`) | Mode d'emploi des spikes M0 : clé Garmin, déploiement, iPhone, résultats à rapporter | Terminer le jalon M0 |

## Règles de maintenance

1. **Décision prise** → nouvelle entrée `D-xxx` dans le journal (contexte, problème, alternatives, raisons, conséquences,
   statut), puis mise à jour des documents concernés (qui **renvoient** au journal plutôt que de répéter la justification).
2. **Décision contredite** → ne jamais écraser : l'ancienne passe en SUPERSEDED avec un renvoi, et la contradiction est
   notée dans [open-questions.md](open-questions.md#3-contradictions-et-tensions-détectées).
3. **Hypothèse vérifiée ou question tranchée** → marquer l'entrée comme résolue dans `open-questions.md` (sans la
   supprimer) et reporter la conclusion là où elle s'applique.
4. **Fait externe** → le dater et le sourcer dans `research/external-facts.md`.
5. **Nouveau document** → l'ajouter à la carte ci-dessus.
6. Le repo sera **public** (D-033) : ne jamais écrire de secret, de clé, de donnée de santé ou d'information personnelle
   dans `docs/`.
7. Une session de travail importante peut être résumée dans `history/AAAA-MM-JJ-sujet.md`.

## Documents prévus mais non créés

- `docs/adr/` : courtes ADR destinées au portfolio (Garmin vs Strava, local-first, SPA mode, garde KV, décodeur FIT) —
  VALIDATED (plan, D-044) pour le jalon M6. Elles seront dérivées du journal des décisions, qui reste la référence.
