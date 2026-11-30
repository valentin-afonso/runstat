# Architecture technique — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Modèle de données : [data-model.md](data-model.md).
> Faits externes (quotas, API) : [external-facts.md](../research/external-facts.md). Dernière mise à jour : 2026-11-30.
>
> Les **grands choix** sont VALIDATED (décisions citées). Les **détails d'implémentation** viennent du plan rédigé par
> Claude en fin de session ; ils sont **VALIDATED** depuis D-044, choix par défaut compris. Les hypothèses techniques
> qu'ils supposent (H-xx) restent à vérifier.

## 1. Stack

| Couche | Choix | Statut |
|---|---|---|
| Framework | **TanStack Start** (React 19, TanStack Router), **TypeScript** | VALIDATED (D-003) |
| Mode de rendu | **SPA mode** : shell prérendu + service worker ; le Worker ne sert que l'API | VALIDATED (D-024) |
| Hébergement | **Cloudflare Workers** (assets statiques + Worker), plugin `@cloudflare/vite-plugin` | VALIDATED (D-003, D-024) |
| Base de données | **Neon Postgres**, driver **`neon-http`**, ORM **Drizzle** | VALIDATED (D-003, D-025) |
| Stockage objet | **Cloudflare R2** (FIT originaux) | VALIDATED (D-009) |
| Cache / garde | **Workers KV** (garde du cron, jeton Garmin 24 h) | VALIDATED (D-025, D-028) |
| File de tâches | **Cloudflare Queues** (ingestion, backfill) | VALIDATED (D-044) |
| Authentification | **Better Auth** (adaptateur Drizzle, plugin passkey) | VALIDATED (D-023) |
| Source de données | **Garmin Connect Personal API**, derrière une interface `DataSource` | VALIDATED (D-004, D-008) |
| Données client | **IndexedDB via Dexie** (réplique complète + outbox) | VALIDATED (D-026) |
| Styles | **Tailwind CSS** + tokens maison ; styles shadcn retirés | VALIDATED (D-003, D-042) |
| Primitives UI | **Base UI** (headless) pour dialog, popover, toast ; Radix en alternative citée ; sheet maison | VALIDATED (D-042, D-044) |
| Carte | MapLibre GL (chunk à la demande) | VALIDATED (D-022 ; tuiles OpenFreeMap : D-044) |
| Gestionnaire de paquets | **pnpm** | VALIDATED (D-003) |
| Tests | Vitest (logique métier) + Playwright (sur la démo) | VALIDATED (D-033 ; PGlite, WebKit, viewport iPhone : D-044) |
| Lint / format | Biome | VALIDATED (D-044) |
| Validation des entrées | zod v4 | VALIDATED (D-044) |
| Observabilité | Workers Logs (JSON structuré), endpoint maison d'erreurs client, Cloudflare Web Analytics ; **pas de Sentry** | VALIDATED (D-044) |
| CI/CD | GitHub Actions ; déploiement Cloudflare sur `main` | VALIDATED (D-033) |

## 2. Principes d'architecture

| Principe | Statut |
|---|---|
| **Local-first** : toutes les lectures sont locales (IndexedDB) ; une sync delta met la réplique à jour ; une outbox rejoue les écritures | VALIDATED (D-026) |
| **Serveur = ingestion + stockage + synchronisation**. Aucune agrégation côté serveur | VALIDATED (D-026, D-044) |
| **Client = analyses** : fonctions pures de `src/domain/`, partagées avec le serveur et le générateur de démo | VALIDATED (D-044) |
| **Calculs lourds une seule fois, à l'ingestion** (décodage FIT, meilleurs efforts, histogramme FC, segments stables), stockés sous forme compacte → tout le reste se recalcule instantanément sur le téléphone (ex. si la limite EF change) | VALIDATED (D-044) |
| **Le cron ne réveille Neon que s'il y a du nouveau** | VALIDATED (D-025) |
| **0 €** : tout doit tenir dans les free tiers | VALIDATED (D-027) |
| **La démo ne sollicite pas le serveur** | VALIDATED (D-026) |

## 3. Vue d'ensemble

```
iPhone (PWA standalone, SPA)                         Cloudflare
┌───────────────────────────────┐                    ┌──────────────────────────────────────────┐
│ Service worker : shell + assets│  assets statiques  │ Static assets (gratuit, illimité)        │
│ UI React (TanStack Router)    │◄───────────────────┤                                          │
│   ↕ lectures 100 % locales    │                    │ Worker (src/server.ts)                   │
│ Dexie : réplique + outbox     │── sync.pull ──────►│  fetch → TanStack Start (server fns,     │
│ Domaine TS : classification,  │── sync.push ──────►│          /api/auth/* Better Auth)        │──► Neon (Postgres)
│   semaines, stats, EF, VDOT   │                    │  scheduled */15 → garde KV → Queue       │──► KV (jeton, marqueurs)
│ Mode démo : générateur local  │                    │  queue consumer → Garmin → R2 → dérivés  │──► R2 (FIT originaux)
│   (aucun appel serveur)       │                    └──────────────────────────────────────────┘
└───────────────────────────────┘                                     │ pull (Bearer 24 h)
                                                                      ▼
                                                     Garmin Connect Personal API
```
(Schéma du plan — VALIDATED, D-044 ; les blocs principaux correspondent à D-018, D-024, D-025, D-026, D-009.)

## 4. Rendu et service worker — VALIDATED (D-024)

- `tanstackStart({ spa: { enabled: true } })` : le shell (`/_shell.html`) est prérendu au build et servi comme asset
  statique ; il est précaché par le service worker → lancement instantané, même hors-ligne.
- Balises OG statiques (aperçu du lien).
- VALIDATED (D-044) : dans `wrangler.jsonc`, `assets.not_found_handling: "single-page-application"` et `run_worker_first` pour
  `/_serverFn/*` et `/api/*`.
- Faisabilité : H-11 (plugin PWA), H-12 (SPA mode + Worker personnalisé sur Cloudflare).

## 5. Backend (Worker) — VALIDATED (D-044)

### 5.1 Point d'entrée
- `src/server.ts` exporte `{ fetch, scheduled, queue }` ; `fetch` délègue au handler de TanStack Start.
- Crons : `*/15 * * * *` (garde, D-019) et `30 3 * * *` (réconciliation complète, santé, zones FC, purges).

### 5.2 Client Garmin (`src/server/garmin/`)
- Jeton lu dans KV (TTL 23 h) ; sinon la clé est déchiffrée (**AES-GCM 256** via WebCrypto, clé maître
  `GARMIN_KEY_ENC_KEY`, D-028) puis échangée contre un jeton 24 h :
  `POST https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token`
  (`Authorization: ApiKey …`).
- Appels en `Authorization: Bearer`. Rythme prudent (quotas non publiés, H-03) : **1 requête/s max**, backoff
  exponentiel sur 429/5xx en respectant `Retry-After`. Sur 401 : invalidation du jeton une fois ; si l'erreur persiste,
  `last_error` = « clé invalide/expirée » et bandeau dans l'app.

### 5.3 Pipeline d'ingestion
1. **Cron */15 (garde, D-025)** : verrou KV → liste des 20 dernières activités (`start=0&limit=20`) → empreinte
   (id, nom, type, event_type, distance). Empreinte identique à `garmin:recent-hash` → arrêt **sans réveiller Neon**.
   Sinon → message `reconcile{recent}` et mise à jour de l'empreinte. (Q20 parlait du « dernier ID vu » ; l'empreinte du plan l'emporte : C-08, D-044.)
2. **`reconcile{recent}`** : comparaison avec la base. Nouvel id → `activity{id}` ; champs modifiés → mise à jour du
   résumé ; id disparu de la fenêtre → suppression logique (`deleted_at`).
3. **`activity{id}`** : résumé (+ splits) → upsert (`ingest_status = summary`) ; FIT → R2 ; décodage → tours + métriques
   (+ VO2max du message 140 si présente) ; écriture groupée (`complete`). Si le décodage dépasse le budget CPU mesuré en
   M0 → `needs_client_decode` (décodage sur l'iPhone, D-027).
4. **Backfill (D-041)** : `backfill-page{start}` liste 100 activités et les enfile avec des `delaySeconds` croissants
   (~20 s d'écart), puis enfile la page suivante ; `ingest_state` expose la progression. Ordre de grandeur : 1 500
   séances ≈ 8 h, ~5 000 opérations Queue (H-19).
5. **Cron 03:30** : réconciliation complète (pagination de toute la liste, diff des suppressions et modifications), FC de
   repos des derniers jours (D-039), import des zones FC (D-029), purge de `applied_mutations`.
6. **« Synchroniser maintenant »** (server function appelée à l'ouverture et au pull-to-refresh, D-019) : enfile
   `reconcile{recent}`, anti-rebond de 60 s.

### 5.4 Décodage FIT et métriques dérivées (`src/domain/fit/`, `src/domain/metrics/`)
- **Décodeur minimal maison** (D-027) : un seul passage `DataView` sur des tableaux typés pré-alloués ; en-tête, messages
  de définition, timestamps compressés, champs développeur ignorés. Messages lus : 0 (file_id), 18 (session), 19 (lap :
  `intensity`, `wkt_step_index`), 20 (record : temps, distance, vitesse/enhanced, FC, cadence + fractional, altitude
  enhanced, lat/lng), 26/27 (workout steps), 140 (non documenté, VO2max — H-04). Objectif : **< 3 ms pour 1 h de course**
  (H-05). Oracle de test : `@garmin/fitsdk` (dépendance de test uniquement).
- **Meilleurs efforts** : fenêtre glissante O(n) par distance (1 km, 5 km, 10 km, 20 km, semi, marathon), filtre anti-pics
  GPS > 25 km/h.
- **Histogramme FC** : secondes par bpm → temps en zones recalculable pour n'importe quelles bornes sans re-décoder.
- **Segments stables** (allure EF, D-030) : fenêtres ≥ 180 s après 600 s, faible variance d'allure et de FC ; vitesse
  ajustée à la pente (Minetti, pentes > 3 % exclues).
- **Features de tours** (classification, D-013) : nombre de tours, coefficient de variation d'allure, score d'alternance
  rapide/lent, tours « active » de séance structurée.
- **Trace** : simplification Douglas-Peucker (~5 m), encodée en polyline.

### 5.5 Synchronisation (D-026)
- `sync.pull({ cursor, limit })` : lignes `updated_seq > cursor` de chaque table synchronisée + tombstones, nouveau
  curseur, `hasMore` ; pages d'environ 100 séances pour tenir sous 10 ms CPU (H-14) ; compression Cloudflare.
- `sync.push({ mutations })` : chaque mutation validée par zod puis appliquée en batch transactionnel ; ids enregistrés
  dans `applied_mutations` (rejeu idempotent) ; renvoie le nouveau curseur. Mutations : `setTypeOverride`, `setNote`,
  `setWeeklyGoal`, `setDefaultGoal`, `upsertRace`, `deleteRace`, `setEfLimitOverride`, `setHrZonesOverride`,
  `setVo2maxOverride`.
- Conflits : last-write-wins (suffisant en mono-utilisateur).

### 5.6 Authentification et réglages (D-023, D-028)
- Better Auth sur `/api/auth/*` : `emailAndPassword` avec `disableSignUp: true` ; plugin passkey (rpID = sous-domaine) ;
  sessions `expiresIn` 60 j (VALIDATED), `updateAge` 1 j, `cookieCache` 5 min (évite de réveiller Neon à chaque appel) ;
  rate limit en KV ou en base ; `trustedOrigins` limité au domaine.
- `/setup?token=…` (secret `SETUP_TOKEN`) : crée l'unique compte, puis demande l'enregistrement d'une passkey ; se
  désactive dès qu'un utilisateur existe.
- Middleware `requireSession` sur toutes les server functions ; `user_id` vient toujours de la session.
- Server functions protégées par le middleware CSRF automatique de TanStack Start (fait documenté).

## 6. Client — VALIDATED (D-018, D-026, D-044)

- Lectures : `useLiveQuery` (dexie-react-hooks) combiné aux sélecteurs mémoïsés du domaine.
- Moteur de sync déclenché à l'ouverture, au `visibilitychange`, à l'événement `online` et au pull-to-refresh.
- Outbox : mise à jour optimiste, puis push groupé ; bandeau « hors-ligne / N modifications en attente ».
- Mode démo : flag client ; générateur dans un Web Worker qui remplit la base `runstat-demo` ; moteur de sync désactivé.
- Décodage FIT de repli (`needs_client_decode`) dans un Web Worker (D-027).

## 7. Domaine (`src/domain/`) — VALIDATED (D-044)

Fonctions TypeScript pures, testées, partagées : `week.ts`, `classify.ts`, `weeks.ts`, `stats.ts`, `efPace.ts`, `vdot.ts`,
`records.ts`, `races.ts`. Les règles qu'elles implémentent sont décrites dans
[business-rules.md](../specs/business-rules.md).

## 8. Démo (`src/client/demo/`) — VALIDATED (D-010, D-044)

- PRNG seedé (déterministe).
- Modèle d'athlète : VDOT de 45 à 50 sur 18 mois ; périodisation base → construction → affûtage vers un semi et un
  10 km ; coupure blessure de 3 semaines ; 3 à 5 séances par semaine.
- Allure, FC (dérive + bruit), cadence, D+, tours structurés, histogramme FC et segments générés de façon cohérente,
  pour que la régression EF, le VDOT et les records donnent des valeurs crédibles.
- Traces en boucles autour d'un parc public réel (O-20).
- Le générateur sert aussi de **fixtures** aux tests Vitest et Playwright, et permet de construire l'UI sans Garmin.

## 9. Sécurité

| Mesure | Statut |
|---|---|
| Passkey + mot de passe de secours, inscription désactivée, sessions httpOnly glissantes 60 j | VALIDATED (D-023) |
| Clé Garmin chiffrée AES-GCM, clé maître en secret Worker | VALIDATED (D-028) |
| Secrets uniquement côté Cloudflare / GitHub | VALIDATED (D-033) |
| Clé Garmin jamais synchronisée vers le client ni réaffichée | VALIDATED (D-044) |
| CSRF des server functions (automatique TanStack Start) | Fait documenté |
| CSP stricte (`default-src 'self'`, tuiles OpenFreeMap autorisées, `worker-src 'self' blob:` pour MapLibre, `frame-ancestors 'none'`), HSTS, Referrer-Policy, Permissions-Policy (`_headers` + Worker) | VALIDATED (D-044) |
| Bucket R2 privé, jamais exposé | VALIDATED (D-044) |
| `.env*` et `.dev.vars` ignorés par git | VALIDATED (D-044) ; `.env` et `*.local` déjà ignorés |

Secrets prévus (VALIDATED, D-044) : `DATABASE_URL`, `BETTER_AUTH_SECRET`, `GARMIN_KEY_ENC_KEY`, `SETUP_TOKEN`,
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

## 10. Environnements, CI/CD

| Élément | Statut |
|---|---|
| Repo GitHub **public** | VALIDATED (D-033) |
| CI sur chaque PR : `pnpm install --frozen-lockfile`, typecheck, lint, Vitest, build, Playwright (WebKit, viewport iPhone, mode démo) | VALIDATED (D-033, D-044) |
| CD sur `main` : même chaîne, puis `drizzle-kit migrate` (migrations rétrocompatibles) et `wrangler deploy` | VALIDATED (D-033, D-044) |
| Renovate ou Dependabot hebdomadaire, `pnpm audit` | VALIDATED (D-044) ; Renovate ou Dependabot : OPEN (O-23) |
| Local : `pnpm dev` (workerd + KV/R2/Queues simulés) + branche Neon de dev (`.dev.vars`) ; la démo fonctionne sans backend | VALIDATED (D-044) |
| Prod : projet Neon en région EU (Frankfurt) + sous-domaine personnel | VALIDATED (D-034 ; région : D-044) |

## 11. Budgets free tier (correspondance)

| Ressource | Limite gratuite (2026-11-30) | Usage prévu | Statut |
|---|---|---|---|
| Workers CPU | 10 ms / requête | Décodeur < 3 ms/h de course ; pages de sync ~100 lignes | H-05, H-14 |
| Workers requêtes | 100 000 / jour | Assets statiques gratuits ; API peu sollicitée | H-23 |
| Crons | 5 par compte | 2 crons | VALIDATED (D-044) |
| Neon compute | 100 CU-h / mois | Cible < 30 CU-h grâce à la garde KV | H-13 |
| Neon stockage | 1 Go / projet | Résumés + métriques compactes (pas de streams bruts en base) | H-18 |
| R2 | 10 Go, 1 M opérations classe A, 10 M classe B / mois | FIT de 100–300 Ko | H-18 |
| Queues | 10 000 opérations / jour, rétention 24 h | Backfill ~5 000 opérations au total | H-19 |
| KV | 100 000 lectures et 1 000 écritures / jour (chiffre du plan, source non tracée) | Garde 96 lectures/jour, écritures sur changement | À re-vérifier |

## 12. Risques et parades

Voir [strategy.md](../product/strategy.md#risques-stratégiques) (risques stratégiques) et
[open-questions.md](../open-questions.md) (hypothèses H-xx).

## État actuel du code

Constaté le 2026-11-30. **Aucune ligne de code applicatif n'a encore été écrite** (D-043).

- Scaffold généré par `create-tanstack` (`.cta.json`) avec les add-ons cloudflare, drizzle, shadcn, neon.
- Versions : `@tanstack/react-start` 1.170.0, `@tanstack/react-router` 1.170.46, React 19.2, Drizzle ORM 0.45,
  drizzle-kit 0.31, Tailwind 4.1, Vite 8, TypeScript 6, Wrangler 4.70, `@cloudflare/vite-plugin` 1.26.
- Fichiers : `src/routes/__root.tsx`, `src/routes/index.tsx` (page d'accueil du template), `src/router.tsx`,
  `src/styles.css` (thème du template), `src/lib/utils.ts`, `src/db.ts`, `src/db/index.ts`, `src/db/schema.ts` (table
  `todos`), `db/init.sql` (démo todos), `neon-vite-plugin.ts`, `drizzle.config.ts`, `wrangler.jsonc`, `components.json`,
  `.cursorrules` (consignes shadcn), `README.md` (README générique du template).
- Pas de dépôt git ; dépendances non installées (pas de `node_modules`).

### Écarts avec les décisions (à corriger en M0 — C-10)

| Écart | Décision | Correction prévue (VALIDATED, D-044) |
|---|---|---|
| Projet configuré pour npm (`.cta.json`, script `deploy`) | pnpm (D-003) | Passage à pnpm, `git init` |
| Driver `pg` / `drizzle-orm/node-postgres` dans `src/db/index.ts`, inadapté aux Workers | `neon-http` (D-025) | `src/server/db/client.ts` avec `drizzle-orm/neon-http` ; retrait de `pg`, `@types/pg` |
| Base Neon « launchpad » via `vite-plugin-neon-new` (provisoire, expire après 72 h) | Projet Neon dédié (D-025) | Retrait de `neon-vite-plugin.ts` et du plugin ; projet Neon de prod en région EU Frankfurt (D-044) |
| shadcn (`components.json`, dépendances), `@tailwindcss/typography`, `tw-animate-css` | Primitives + composants maison (D-042) | Retrait |
| Thème du template dans `src/styles.css` | Identité « instrument » (D-020) | Remplacé par les tokens validés en M1 |
| Démo todos (`src/db.ts`, `db/init.sql`, `src/db/schema.ts`), `public/drizzle.svg` | — | Suppression |
| Worker nommé `tanstack-start-app`, `compatibility_date` 2025-09-02 | — | Renommage en `runstat`, date mise à jour |
| `main` = `@tanstack/react-start/server-entry` | Point d'entrée `fetch/scheduled/queue` | `src/server.ts` |
| `.cursorrules` (consignes shadcn) | — | Remplacé par un fichier de conventions du projet |
