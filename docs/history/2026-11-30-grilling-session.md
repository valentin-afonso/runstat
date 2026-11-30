# Historique — session de grilling du 2026-11-30

> Trace de la session de cadrage (skill « grilling ») qui a produit les décisions D-001 à D-043.
> Ce document conserve **le déroulé et les réponses exactes** du propriétaire ; les décisions consolidées sont dans
> [decision-log.md](../decisions/decision-log.md).
>
> Sources primaires (hors dépôt, sur la machine du propriétaire) :
> - transcript Claude Code de la session `427382b6-8a79-40c6-b141-f7460b2c36a9` (30/11/2026, 20:25 → 21:27 UTC) ;
> - plan final : `~/.claude/plans/pasted-content-id-220b-je-veu-fluffy-sunbeam-of-427382b6-8a79-40c6-b141-f7460b2c36a9.md`.
>
> La consolidation dans `docs/` a été faite le même jour, dans une session séparée, à partir de ces deux sources.

## 1. Demande d'ouverture (verbatim)

> Je veux développer une application type PWA pour suivre et analyser mes seances de running. L'app doit donc se
> connecter à Strava pour récupérer les données nécéssaire. L'app sera principalement untiliser sur mobile, il faut donc
> priorisé une approche mobile first et PWE avec une sensation et design le plus proche possible d'une app native.
>
> Sur la home page, je souhaite :
> - les distances parcourut chaques jours de la semaine en cours et la distance total parcourut sur la semaine en cours.
> - La VO2max, la distance la plus longue parcourut (all time), le meilleur temps sur 5km, mailleur temps sur 10km
> - Pourquoi pas afficher la vitess max correspondant à mon EF (a voir comment la calculer)
> - La dernière activité réalisé
>
> Week activities page (page la plus importante) :
> Une page qui liste toutes les semaines (w1,w2,w3) avec pour chaque semaine le total de km parcourut.
> Chaques semaine est représenté par une bare divisé en plusieurs couleur, chaque couleur representant un type de seance
> (split, long run, hill, ect), si 80% de la semaine a été courut en EF, la couleur correspondant au seance EF doit
> s'etendre sur 80% de la bar.
> Au clic sur une semaineil faut afficher le details de la semaine.
> Possibilité d'ajouter un objectif de km a faire par semaine
>
> Page details d'une semaine (ou drawer) :
> Afficher la distance, le denivelé, HR moyen, la vitesse, le temps
>
> Page stats :
> Reprend les stats principal.
> Pour chaques type de seance (splis, long run,ect) afficher la moyen spm, moyenne vitesse
>
> Une page best time :
> Affiche les record de temps pour les distance : 5, 10k, 20k, half marathon, marathon
>
> Autre :
> Possiilité d'ajouter un event (une course) si il y a un interet.
>
> Design :
> L'app doit etre pensée mobile first avec une reelle impression d'app native à la navigation.
> Evite impérativement tout design "AI slop".
>
> Stack:
> Voici la stack sur laquele je pense partir, tu peux la challenger et proposer des alternative,
> -Tanstack Start, typescript
> -Neon database
> -Drizzle ORM
> -Tailwind CSS
> -Cloudflare
> -Strava API
> -pnpm
>
> A savoir :
> Cette application sera uniquement utilisé par moi des quelques amis, je souhaite donc utiliser les free-tiers de
> cloudflare et Neon database.
> Je souhaite aussi ajouter cette app à mon portfolio de developpeur fullstack donc pourquoi pas penser à un compte
> démo/sandbox.
>
> Questionnement :
> -Les quota limite de l'api Strava (free-tier) sont-ils suffisant pour mon besoin ?
> -Si je souhaite un PWA, peut on gérer le mode offline ?
> -Temps de rafraichissement des données ?
> -Doit ont persister les données des courses en base ?
> -Neon free-tiers est-il suffisant ?
> -J'utilise habituellement Better-auth pour l'authentification, puisque j'utilise Strava ici, better-auth n'est pas
> nécéssaire ?
>
> Avant d'implémenter l'application, challenge moi et questionne moi sur ce projet pour eclaircir tout les points sombre.
> Le but est-d'avoir une application optimisé, rapide et sécurisé. Ne développe rien pour le moment, comment
> developperais-tu et implémenterais-tu ce projet, quelle architecture de base de donnnée, quelle logique back-end,
> frontend ?

## 2. Recherche préalable (Claude, avant le round 1)

- Lecture du scaffold existant (TanStack Start + Cloudflare + Drizzle + Neon + shadcn, démo todos).
- Recherches documentaires : Strava (quotas, webhooks, Agreement et Policy 2026), Neon et Cloudflare (free tiers),
  TanStack Start (SPA mode, Cloudflare, server functions), vite-plugin-pwa.
- Trois découvertes présentées au propriétaire :
  1. créer une app API Strava exige un **abonnement Strava** ;
  2. la **Policy Strava** (2026-06-01) est restrictive (affichage au seul propriétaire, cache ≤ 7 jours, purges, pas d'IA) ;
  3. **Workers Free = 10 ms de CPU par requête** (le SSR devient risqué).
- Quatre défauts du scaffold signalés : driver `pg` inadapté aux Workers ; base Neon provisoire (72 h) ; thème du
  template à jeter ; npm au lieu de pnpm et pas de dépôt git.

Détail des faits : [external-facts.md](../research/external-facts.md).

## 3. Questions et réponses

Format : question (résumé) → **réponse exacte du propriétaire** → décision. Sauf mention, la réponse correspond à l'option
recommandée par Claude.

### Round 1, série 1 (20:38 UTC)
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q1 | Strava exige un abonnement payant pour créer une app API : abonné, prêt à s'abonner, ou autre source ? | **Réponse libre** : « Je possède une Garmin forruner 255 et donc Gramin connect, utilise cette API si celle-ci est accessible avec un free-tier. » | D-004 |
| Q2 | Policy Strava §6.2 (cache ≤ 7 j) : quelle posture de stockage ? | « Cache ≤7 j + dérivés (Recommended) » | D-005 (**remplacée** par D-009) |
| Q3 | Qui utilise l'app (Policy Strava : données visibles par leur seul propriétaire) ? | « Toi + amis + démo (Recommended) » | D-006 (**remplacée** par D-008) |
| Q4 | Avec quoi enregistres-tu tes courses, FC sur la plupart des sorties ? | « Montre GPS + FC » (pas de recommandation) | D-007 |

Entre les séries 1 et 2 : recherche sur le Garmin Connect Developer Program (palier Personal) et sur Intervals.icu.
Conclusion présentée : Garmin Personal est gratuit et accessible, mais **pour le propriétaire seul**, en **pull
uniquement**, **sans VO2max** ; Intervals.icu écarté. Q2 et Q3 sont reposées ; Better Auth redevient pertinent.

### Round 1, série 2 (20:53 UTC)
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q3 révisée | La clé Garmin est personnelle et non partageable : comment gère-t-on les amis ? | « Toi seul + démo (Recommended) » | D-008 |
| Q2 révisée | Avec Garmin, que stocke-t-on ? | « Tout : FIT en R2 + base (Recommended) » | D-009 |
| Q15 | Quelles données pour la démo publique ? | « Données synthétiques (Recommended) » | D-010 |
| Q16 | Comment afficher la VO2max (absente de l'API) ? | « FIT, sinon estimation (Recommended) » | D-011 |

### Round 1, série 3 (21:02 UTC) — modèle d'entraînement
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q5 | Quelle liste de types de séances ? | « 7 types (Recommended) » | D-012 |
| Q6 | Comment chaque séance reçoit-elle son type ? | « Auto + correction 1 tap (Recommended) » | D-013 |
| Q7 | Que représente la barre colorée d'une semaine ? | « Distance par type (Recommended) » | D-014 |
| Q8 | Que compte-t-on pour les records ? | « Meilleur effort partout (Recommended) » | D-015 |

### Round 1, série 4 (21:04 UTC) — expérience mobile
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q9 | iPhone ou Android ? | « iPhone » (pas de recommandation) | D-016 |
| Q17 | Présentation sur grand écran (démo vue par des recruteurs) ? | « Vraie mise en page desktop (Recommended) » | D-017 |
| Q10 | Quel niveau de mode hors-ligne ? | « Lecture complète + file (Recommended) » | D-018 |
| Q11 | Fréquence de récupération des nouvelles séances (pas de webhook) ? | « Cron 15 min + à l'ouverture (Recommended) » | D-019 |

### Round 1, série 5 (21:05 UTC) — design, conventions, périmètre
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q12 | Quelle identité visuelle ? | « Instrument de mesure (Recommended) » | D-020 |
| Q13 | Conventions par défaut (FR/EN, min/km, semaine lun→dim, métrique, activités prises en compte) ? | « Oui, tout ça (Recommended) » | D-021 |
| Q14 | Que met-on dans la v1 en plus des 4 pages ? (choix multiple) | « Courses cibles (Recommended), Fiche séance (Recommended), Objectif par semaine (Recommended), **Carte du parcours** » (option non recommandée incluse) | D-022 |

### Round 2 (21:05 → 21:16 UTC) — choix techniques et règles de calcul
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q18 | Quelle authentification (pas d'OAuth Garmin) ? | « Better Auth + passkey (Recommended) » | D-023 |
| Q19 | SSR ou SPA avec shell statique ? | « SPA mode (Recommended) » | D-024 |
| Q20 | Neon ou Cloudflare D1 ? | « Neon + garde KV (Recommended) » | D-025 |
| Q21 | Architecture des données côté app ? | « Réplique locale (Recommended) » | D-026 |
| Q22 | Si le décodage FIT dépasse 10 ms CPU ? | « 0 € strict (Recommended) » | D-027 |
| Q23 | Où stocker la clé Garmin ? | « Chiffrée en base + écran (Recommended) » | D-028 |
| Q24 | Où s'arrête l'EF ? | « Haut de ta zone 2 Garmin (Recommended) » | D-029 |
| Q25 | Comment calculer l'allure max en EF ? | « Régression allure ↔ FC (Recommended) » | D-030 |
| Q26 | Page Stats : période et moyennes ? | « Période au choix + tendances (Recommended) » | D-031 |
| Q27 | Page Semaines : semaines vides ? organisation ? | « Semaines vides visibles (Recommended) » | D-032 |
| Q28 | Code et déploiement ? | « Repo public + CI + CD (Recommended) » | D-033 |
| Q29 | Sur quelle adresse ? | « Sous-domaine perso (Recommended) » | D-034 |

### Round 3 (21:16 → 21:26 UTC) — design, navigation, périmètre fin
| Q | Question | Réponse | Décision |
|---|---|---|---|
| Q30 | Faut-il aussi un thème clair ? | « Sombre uniquement (Recommended) » | D-035 |
| Q31 | Valide-t-on le design avant de coder les écrans ? (apps de référence via « Autre ») | « Maquettes d'abord (Recommended) » — aucune app de référence citée | D-036 |
| Q32 | Où placer les courses cibles et les réglages ? | « Records & courses (Recommended) » | D-037 |
| Q33 | Comment s'ouvrent le détail d'une semaine, puis d'une séance ? | « Sheet semaine → page séance (Recommended) » | D-038 |
| Q34 | Que faire de la santé quotidienne Garmin en v1 ? | « FC repos pour les calculs (Recommended) » | D-039 |
| Q35 | Notifications push en v1 ? | « Bandeaux in-app seulement (Recommended) » | D-040 |
| Q36 | Quel historique importer au premier branchement ? | « Tout, en tâche de fond (Recommended) » | D-041 |
| Q37 | Que faire de shadcn/ui ? | « Primitives + composants maison (Recommended) » | D-042 |

## 4. Clôture (21:26 → 21:27 UTC)

- Claude présente le plan d'implémentation complet (architecture, modèle de données, backend, frontend, démo, CI/CD,
  jalons M0–M6, vérification, « choix par défaut » non votés, risques) et précise : « Les choix que je n'ai pas soumis au
  vote figurent dans la section « Choix par défaut » du plan […] Dis-moi si l'un d'eux ne te convient pas. »
- **Réponse exacte du propriétaire** (refus de sortir du mode plan) : « **oui mais n'implemente rien pour le moment** ».
- Claude confirme ne rien implémenter et liste les prérequis du jalon M0 (clé Garmin, compte Cloudflare + domaine,
  projet Neon EU, dépôt GitHub public vide), en notant que M1 (maquettes) peut démarrer sans eux.
- Interprétation retenue dans cette documentation : D-043 (le « oui » vaut approbation globale ; les détails restent
  PROPOSED ; O-18).

## 5. Bilan de la session

- 37 questions (Q1–Q37), dont 2 reposées après le changement de source (Q2, Q3), soit 39 réponses du propriétaire,
  en 3 rounds (le round 1 compte 5 séries).
- Toutes les réponses sauf trois correspondent à l'option recommandée par Claude. Exceptions : Q1 (réponse libre, pivot
  vers Garmin), Q4 et Q9 (questions factuelles sans recommandation). Q14 inclut en plus une option non recommandée
  (carte).
- Deux pivots majeurs : Strava → Garmin ; « moi + amis » → « moi seul + démo ».


## 6. Suite — session de consolidation (même jour)

- La session a été consolidée dans `docs/`. Le plan détaillé et ses choix par défaut y ont d'abord été classés PROPOSED
  (D-043, O-06, O-18), puis soumis au propriétaire.
- **Réponse exacte du propriétaire** : « Le plan détaillé passe en VALIDATED, garde les choix par défaut ». → D-044.
