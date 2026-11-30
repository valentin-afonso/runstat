# Questions ouvertes, hypothèses et contradictions — runstat

> Registre de tout ce qui n'est **pas** décidé ou **pas** vérifié. Une hypothèse n'est jamais une décision.
> Mettre à jour ce fichier dès qu'un point est tranché (déplacer la conclusion dans
> [decisions/decision-log.md](decisions/decision-log.md) et marquer l'entrée ici comme résolue, sans la supprimer).
> Les entrées tranchées sont marquées **RÉSOLUE** avec la décision qui les tranche, et conservées pour la traçabilité.
> Dernière mise à jour : 2026-11-30 (D-046, implémentation du jalon M0).

## 1. Questions ouvertes (OPEN) — décisions qui reviennent au propriétaire

| ID | Question | Contexte / options connues | Bloque |
|---|---|---|---|
| O-01 | Quel **domaine** exact (et quel sous-domaine) ? Son DNS est-il déjà géré chez Cloudflare ? | D-034 suppose un domaine déjà possédé ; l'origine doit être stable (PWA + passkey). Exemple proposé : `runstat.<domaine>.dev`. | M0 (déploiement), M6 |
| O-02 | Quelle **durée de validité** pour la clé Garmin Personal (30, 90, 180 ou 365 jours) ? | La clé ne s'affiche qu'une fois ; Garmin envoie un email ~1 semaine avant expiration. | M0 (spike Garmin) |
| O-03 | Quelles **obligations d'attribution Garmin** s'appliquent, et sous quelle forme dans l'UI ? | Les API Brand Guidelines « exigent une attribution Garmin sur les écrans de titre, écrans secondaires, données exportées, données dérivées et réseaux sociaux » ; le PDF détaillé n'a pas pu être lu ; applicabilité au palier Personal non confirmée. Le plan validé (D-044) prévoit une mention « Garmin Connect » sur la page séance. | M1 (maquettes), M5 |
| O-04 | Le projet a-t-il une **ambition SaaS / commerciale / multi-utilisateur** ? | La demande de consolidation parle de « projet SaaS », alors que les décisions actent une app **mono-propriétaire non commerciale** + démo (D-008). Le palier Garmin Personal « is not intended for commercial applications serving multiple end users ». Une évolution multi-utilisateur passerait par le palier Business/Starter (candidature, push uniquement, **pas d'historique**, capacité limitée) ou par une autre source. Voir C-06. | Stratégie |
| O-05 | Les **amis** : à quel horizon et par quelle voie ? | Hors v1 (D-008). Pistes citées : import de fichiers FIT, Strava (abonnement + règles Strava), palier Garmin Business. Aucune n'est décidée. | Post-v1 |
| O-06 | **RÉSOLUE (D-044)** — Les **choix par défaut** du plan sont-ils acceptés ? → **Oui, conservés.** | Non soumis au vote pendant le grilling (D-043), puis conservés : Biome (lint + format) ; Vitest ; PGlite pour les tests base ; Playwright WebKit ; zod v4 ; Base UI (ou Radix) ; sheet maison ; TanStack Virtual ; pas de Motion (transitions CSS, View Transitions, petit helper de ressort) ; graphiques SVG maison ; polices auto-hébergées woff2 ; icônes de tab bar sur mesure ; MapLibre GL + tuiles **OpenFreeMap** ; Workers Logs + endpoint maison d'erreurs client + Cloudflare Web Analytics, **pas de Sentry** ; UUIDv7 côté client ; temps en UTC + heure locale + décalage ; CSP stricte, HSTS, Referrer-Policy, Permissions-Policy ; Renovate **ou** Dependabot. | M0–M4 |
| O-07 | **RÉSOLUE (D-044)** — **Base UI ou Radix** ? → **Base UI** (choix par défaut conservé ; Radix reste l'alternative citée). | D-042 laissait le choix ouvert. | — |
| O-08 | Quelles **polices** ? | À choisir en M1 (chiffres tabulaires requis par D-020). | M1 |
| O-09 | **RÉSOLUE (D-044)** — Le **bottom sheet** : primitive headless ou fait maison ? → **Fait maison** (choix par défaut du plan validé). | Voir C-04. | — |
| O-10 | **RÉSOLUE (D-044)** — **Copie chiffrée de la clé Garmin dans KV** en plus de la base ? → **Oui** (plan validé). | Voir C-05. | — |
| O-11 | La **« plus longue sortie » (all time)** inclut-elle le tapis et les activités manuelles ? | D-021 exclut le tapis des records et des calculs allure/FC ; D-015 exclut tapis et manuel des records. Rien n'a été dit pour la plus longue sortie. | M3 |
| O-12 | Comment distinguer **EF** et **Récup** quand aucun signal explicite n'existe ? | La cascade (D-013) termine par « sinon → EF » ; Récup n'est attribuée que via l'effet d'entraînement Garmin ou le titre. Aucune règle de durée/allure/FC n'a été discutée. | M3 |
| O-13 | **RÉSOLUE (D-044)** — Faut-il une **page de confidentialité** et une fonction **« supprimer toutes mes données »** ? → **Oui** (plan validé). | L'obligation venait de la Policy Strava ; aucune obligation équivalente n'a été identifiée pour Garmin Personal (conditions non lues directement, voir O-21). | M6 |
| O-14 | **RÉSOLUE (D-044)** — **Région Neon** ? → **EU (Frankfurt)** (plan validé). | La base Neon actuelle du template est provisoire (expire après 72 h). | M0 |
| O-15 | **« runstat »** est-il le nom définitif de l'app ? | Nom du dossier et du package ; jamais discuté. Le Worker s'appelle encore `tanstack-start-app`. | M6 |
| O-16 | Quelle **valeur par défaut** pour l'objectif hebdomadaire ? | D-022 : objectif par défaut + surcharge par semaine ; aucune valeur n'a été fixée. | M5 |
| O-17 | Langue du **README** et de la documentation publique (FR ou EN) ? | UI en français (D-021) ; le repo sera public et vu par des recruteurs (D-033). Non discuté. | M6 |
| O-18 | **RÉSOLUE (D-044)** — Le **plan détaillé** (schéma, pipeline, algorithmes, jalons) doit-il être considéré comme VALIDATED ? → **Oui.** | « Oui » global en fin de grilling (D-043), puis validation explicite : « Le plan détaillé passe en VALIDATED ». | — |
| O-19 | Quelles **priorités pour la v2** ? | Mentionnés comme « v2 » ou « plus tard » : notifications push, widget santé (HRV, sommeil, Body Battery), thème clair, i18n, amis, autres sources (`DataSource`). Aucune priorisation. | Post-v1 |
| O-20 | Autour de quel **parc public réel** générer les traces synthétiques de la démo ? | Principe validé dans le plan (D-044) ; le lieu reste à choisir. Choisir un lieu sans lien avec le domicile du propriétaire. | M3 |
| O-21 | Que disent exactement les **conditions Garmin** (Terms of Use, Supplemental Terms du palier Personal) sur la conservation, l'affichage et l'attribution ? | Terms of Use : HTTP 403 au moment de la recherche ; Supplemental Terms connus uniquement par des citations de sources tierces. | Avant M6 (mise en ligne) |
| O-22 | Une **semaine à cheval sur deux mois** est-elle rattachée au mois de son lundi ? | Non précisé dans le plan. Proposition de Claude lors de la consolidation (PROPOSED) : le mois du lundi. | M3 / M5 |
| O-23 | **RÉSOLUE (D-046)** — **Renovate ou Dependabot** pour les mises à jour de dépendances ? → **Dependabot.** | Le plan validé (D-044) citait les deux sans trancher. | — |
| O-24 | Les **choix d'implémentation de M0** faits par Claude au-delà du plan sont-ils acceptés ? | Liste PROPOSED dans [architecture/overview.md](architecture/overview.md#choix-dimplémentation-de-m0--proposed) : service worker maison généré après le prérendu, shell SPA via `defaultSsr: false`, CSRF explicite, endpoints de spike protégés par `SPIKE_TOKEN`, FIT extrait du ZIP avant archivage, politique d'anonymisation des fixtures, icônes et CSS provisoires, Node 24 en CI, etc. | M1 / M2 |

## 2. Hypothèses à vérifier (HYPOTHESIS)

La validation du plan (D-044) ne vérifie aucune hypothèse. La plupart seront vérifiées par les **spikes du jalon M0** (voir [planning/roadmap.md](planning/roadmap.md)).

**État au 2026-11-30 (implémentation de M0, D-045)** : les spikes sont écrits et vérifiés **en local** ; aucune
hypothèse n'est encore vérifiée sur les vrais comptes (clé Garmin, Cloudflare) ni sur l'iPhone. Mode d'emploi :
[spikes/README.md](../spikes/README.md). Les avancées sont notées dans la colonne « Vérification » ; une hypothèse
ne passe en fait qu'après la vérification réelle.
« Source » indique d'où vient l'hypothèse ; « officielle » = documentation de l'éditeur, « tierce » = blog ou test d'un tiers.

### API Garmin Personal
| ID | Hypothèse | Source / fiabilité | Décisions concernées | Vérification |
|---|---|---|---|---|
| H-01 | Le résumé d'activité expose les champs nécessaires : distance, durées, FC moy/max, cadence, D+, **type d'événement (course)**, **effet d'entraînement** (aérobie, anaérobie, libellé). | Tierce et partielle (note.com cite « RPE, training load, training effect ») ; aucune liste officielle. Le client officiel ne montre aucun exemple de réponse. | D-013, D-015, D-022 | Spike Garmin M0 — script prêt (`pnpm spike:garmin`), **non exécuté** (clé requise) |
| H-02 | L'**historique complet** est accessible. | Non documenté ; un auteur tiers l'affirme, un commentateur écrit « to be confirmed ». | D-041 | Spike Garmin M0 — pagination prévue dans le script, non exécuté |
| H-03 | Les **quotas** (non publiés) tolèrent 1 requête/s max, le cron 15 min (~96 appels/jour) et le backfill. | Tierce : ~100 appels d'affilée sans blocage (note.com). Le client officiel ne gère ni 429 ni retry. | D-019, D-041 | Spike Garmin M0 (statuts et en-têtes de quota relevés), puis surveillance |
| H-04 | Le **FIT** renvoyé contient la **VO2max** (message 140, `max_met × 3,5`, non documenté). Risque : FIT « allégé » (VO2max, temps de récupération, condition de performance retirés dans les fichiers livrés aux paliers business ; non confirmé pour Personal). | Non documenté ; sources tierces contradictoires. Hypothèse de codage retenue : champ 7 = max MET × 65536. | D-011 | Spike FIT M0 — le décodeur extrait le message 140 (testé sur fichier fabriqué) ; présence dans un vrai FIT Personal **non vérifiée**. Voir aussi H-25 |
| H-06 | Les **zones FC** configurées sur la montre sont récupérables via l'API. | Tierce (Apps for Strava, d'après la page Swagger). Endpoint présent dans le client officiel : `/biometric-service/heartRateZones/v2`. | D-029 | Spike Garmin M0 — non exécuté |
| H-07 | La **FC de repos quotidienne** est disponible (`/wellness-service/wellness/dailyHeartRate`). | Tierce (test note.com) ; endpoint présent dans le client officiel. | D-039 | Spike Garmin M0 — non exécuté |
| H-08 | Un endpoint de **splits** existe ; sinon les tours viennent du FIT. | Tierces contradictoires. **Aucun endpoint de splits** dans le client officiel (2026-11-30). | D-022 | Spike Garmin M0 (trois chemins non documentés sondés) ; les tours du FIT sont décodés et testés |
| H-15 | L'API Personal (lancée en octobre 2026) reste **stable** (endpoints, conditions, quotas). | Risque identifié. Parade : `DataSource`, FIT archivés dans R2. | D-004, D-009 | Veille continue |
| H-20 | Une nouvelle séance apparaît dans l'app **moins de 15 min** après la synchro montre → Garmin Connect. | Latence Garmin non documentée. | D-019 | Test sur l'appareil |
| H-21 | Un compte n'a **qu'une clé Personal à la fois** (il faut supprimer l'ancienne pour en créer une). | Tierce (Apps for Strava), non vérifiée. | D-028 | Constat manuel lors de la création de la clé |
| H-22 | Les **étapes de séance structurée** (messages FIT 26/27, `wkt_step_index` des tours) sont présentes pour les séances structurées. | Hypothèse du plan. | D-013 | Spike FIT M0 — décodage vérifié sur une séance synthétique (oracle SDK) ; vrais fichiers à inspecter (`pnpm spike:fit:inspect`) |
| H-17 | La **cadence** des records FIT est par jambe (à multiplier par 2 pour des pas/min), avec une partie fractionnaire. | Fait vérifié pour Strava ; supposé pour Garmin FIT. | D-001 (spm), D-031 | Spike FIT M0 — le décodeur garde la valeur brute (×2 appliqué après vérification) ; à comparer sur un vrai fichier |
| H-25 | La **VO2max** est disponible via l'API : `/metrics-service/metrics/maxmet/daily/{début}/{fin}`. | **Officielle mais indirecte** : méthode `get_daily_vo2_max` du client de référence Garmin (lu le 2026-11-30) ; contredit un test tiers (C-11). Format de réponse inconnu. | D-011 | Spike Garmin M0 — non exécuté. Si confirmée, D-011 pourrait s'appuyer sur l'API plutôt que sur le message FIT 140 (décision au propriétaire) |

### Plateforme et performance
| ID | Hypothèse | Source / fiabilité | Décisions concernées | Vérification |
|---|---|---|---|---|
| H-05 | Le **décodage d'un FIT** tient dans les **10 ms CPU** de Workers Free (objectif : < 3 ms pour 1 h de course). | Estimation ; sinon repli sur l'iPhone (D-027). | D-027 | Spike FIT M0. **Mesure locale (Node 25, fichier synthétique d'1 h, 3 600 records, 100 Ko)** : ~0,6 ms une fois le JIT chaud, **~4–5 ms au premier décodage d'un processus neuf** (compilation comprise), 1,9 ms pour 3 h à chaud. Indicatif seulement : mesure de référence sur un Worker déployé avec de vrais fichiers (endpoint `/api/spike/fit-decode`) |
| H-09 | Les **passkeys Better Auth** fonctionnent en PWA **standalone iOS**. | Non vérifié. Parade : mot de passe de secours. | D-023 | Spike plateforme M0 — **non implémenté** (il faut une base Neon pour les tables Better Auth) ; la page de diagnostic affiche déjà la disponibilité de l'authentificateur de plateforme (Face ID) en standalone |
| H-10 | **Service worker + IndexedDB** sont fiables en standalone iOS (éviction du stockage, `navigator.storage.persist()`, mises à jour du SW). | Risque connu des PWA iOS. Parade : la réplique se reconstruit depuis le serveur. | D-018, D-026 | Spike plateforme M0 — rechargement hors-ligne vérifié avec Playwright (WebKit et Chromium) ; page de diagnostic prête (persistance, compteur d'ouvertures IndexedDB). Reste l'iPhone |
| H-11 | Un plugin PWA (vite-plugin-pwa ou équivalent) fonctionne avec TanStack Start. | Aucune compatibilité officielle documentée (TanStack Start absent de la liste des frameworks de vite-plugin-pwa). | D-024 | Spike plateforme M0 — vite-plugin-pwa écarté par analyse : il génère le SW **avant** que Start ne prérende le shell, qui ne serait pas précaché. « Équivalent » retenu (PROPOSED) : SW maison généré après le build (`scripts/build-sw.ts`), vérifié hors-ligne en local. Reste l'iPhone |
| H-12 | Le **SPA mode** + un point d'entrée Worker personnalisé (`fetch`, `scheduled`, `queue`) fonctionnent sur Cloudflare. | Doc TanStack : SPA mode documenté, mais pas spécifiquement pour Workers. | D-024 | Spike plateforme M0 — **vérifié en local** (`vite preview` sur workerd) : shell prérendu, liens profonds, server functions, routes `/api/*`, deux crons, consumer de queue, KV et R2. Trois écueils trouvés et corrigés (voir [architecture/overview.md](architecture/overview.md#4-rendu-et-service-worker--validated-d-024)). Reste le déploiement réel |
| H-13 | La **garde KV** maintient Neon sous **30 CU-h/mois** (contre ~60 CU-h estimées sans garde). | Estimation. | D-025 | Mesure en prod |
| H-14 | Une page de sync d'environ **100 séances** (JSON) tient sous **10 ms CPU**. | Estimation. | D-026 | M2 / prod |
| H-18 | Volumes : ~2 Ko par séance en IndexedDB (~3 Mo pour 1 500 séances) ; FIT de 100 à 300 Ko → R2 (10 Go) largement suffisant. | Estimations. | D-009, D-026 | M2 |
| H-19 | Le backfill de 1 500 séances prend ~8 h et ~5 000 opérations Queue (quota gratuit : 10 000/jour). | Estimation. | D-041 | M2 |
| H-23 | Les requêtes d'**assets statiques** ne comptent pas dans les 100 000 requêtes/jour de Workers Free. | Officielle mais implicite (« free and unlimited », sans le dire explicitement pour ce quota). | D-024 | Lecture doc / mesure |
| H-24 | Les gestes natifs iOS (retour par glissement, détentes du sheet, pull-to-refresh) peuvent être reproduits proprement (pointer events + ressorts). | Plan : vérifier d'abord le comportement du geste natif sur l'appareil. | D-038 | M1 / M4 |

### Règles métier
| ID | Hypothèse | Source | Décisions concernées | Vérification |
|---|---|---|---|---|
| H-16 | Les **seuils de classification** sont pertinents : D+ ≥ 20 m/km (Côtes), distance ≥ 1,5 × la moyenne sur 8 semaines (Sortie longue), ≥ 20 % du temps en Z4+ (Seuil). | Présentés comme « indicatifs, ajustables » dans l'option validée. | D-013 | Calibrage sur données réelles (M3) |

## 3. Contradictions et tensions détectées

| ID | Contradiction | État | Traçabilité |
|---|---|---|---|
| C-01 | Demande initiale « se connecter à **Strava** » ↔ source finale **Garmin**. | **Résolue** par le propriétaire (Q1). | D-003 → D-004 |
| C-02 | Usage initial « moi et **quelques amis** » ↔ **propriétaire seul** + démo. | **Résolue** (contrainte des conditions Garmin Personal). | D-002, D-006 → D-008 |
| C-03 | Stockage « **cache ≤ 7 jours** + dérivés » ↔ « **tout persister** ». | **Résolue** (la règle des 7 jours ne concerne que Strava). | D-005 → D-009 |
| C-04 | Q37 (option validée) cite le **sheet** parmi les pièces confiées à une **primitive headless** ; le plan (choix par défaut) prévoit un **sheet maison** (détentes iOS), Base UI/Radix étant réservé à dialog, popover et toast. | **Résolue par D-044** : le plan validé, plus récent et plus précis, l'emporte → sheet fait maison. | D-042, D-044 |
| C-05 | Q23 (validée) : clé chiffrée **en base** ; le plan ajoute une **copie chiffrée dans KV** (`garmin:key`) pour que le cron n'ait pas besoin de réveiller Neon. Cohérent avec D-025, mais la clé existe alors à deux endroits. | **Résolue par D-044** : copie chiffrée en KV acceptée. | D-028, D-025, D-044 |
| C-06 | La demande de consolidation parle de « mon **projet SaaS** » ; les décisions décrivent une app **personnelle non commerciale**, et le palier Garmin Personal exclut les « applications commerciales servant plusieurs utilisateurs ». | **À clarifier** → O-04. | D-004, D-008 |
| C-07 | Better Auth : « a priori non nécessaire » (contexte Strava, OAuth) ↔ **nécessaire** (Garmin, pas d'OAuth). | **Résolue**. | D-023 |
| C-08 | Garde du cron : Q20 parle de comparer au **dernier ID vu** ; le plan compare une **empreinte des 20 dernières activités** (id, nom, type, event_type, distance), ce qui détecte aussi modifications et suppressions récentes. | **Résolue par D-044** (raffinement du plan validé). | D-025, D-044 |
| C-09 | Décodeur FIT : Q22 parle de lire uniquement **record, lap, session** ; le plan lit aussi file_id (0), workout steps (26/27) et le message 140 (VO2max). | **Résolue par D-044** (raffinement du plan validé, nécessaire pour D-011 et D-013). | D-027, D-044 |
| C-10 | **État du code ↔ décisions** : le scaffold utilise npm (≠ pnpm), le driver `pg` (≠ `neon-http`, inadapté aux Workers), une base Neon provisoire (expire après 72 h), shadcn et un thème de template (à retirer), un Worker nommé `tanstack-start-app`, une démo « todos ». | **Résolue (M0, D-045)** : écarts corrigés le 2026-11-30 (détail dans [architecture/overview.md](architecture/overview.md#écarts-avec-les-décisions--c-10-corrigés-en-m0)). Le thème du template est retiré ; les tokens définitifs viendront en M1. | D-003, D-025, D-042 |
| C-11 | **VO2max via l'API** : un test tiers (note.com) indique qu'elle n'est pas récupérable, d'où D-011 (message FIT 140, sinon VDOT) ; le client de référence officiel expose pourtant `get_daily_vo2_max` sur `/metrics-service/metrics/maxmet/daily/…`. | **À vérifier** par le spike Garmin (H-25). Le test tiers est peut-être antérieur à cet endpoint. | D-011 |

## 4. Informations manquantes

- Documentation officielle des **endpoints et champs** de l'API Garmin Personal (la page Swagger n'a renvoyé que la
  navigation lors de la recherche) → H-01, H-08. Les **chemins** sont désormais connus par le client de référence
  officiel (voir [research/external-facts.md](research/external-facts.md)) ; les **champs** restent inconnus.
- **API Brand Guidelines Garmin** (PDF non lisible) et **Terms of Use** Garmin (HTTP 403) → O-03, O-21.
- **Comptes et ressources** nécessaires au jalon M0, non encore fournis : clé Garmin Personal, compte Cloudflare avec le
  domaine, projet Neon de production, dépôt GitHub public vide (voir [planning/roadmap.md](planning/roadmap.md#prérequis)).
- Aucune **app de référence** visuelle n'a été citée (Q31 en laissait la possibilité) → utile pour M1.
- Aucune donnée sur le **volume réel** de l'historique du propriétaire (nombre de séances), qui conditionne H-18 et H-19.
