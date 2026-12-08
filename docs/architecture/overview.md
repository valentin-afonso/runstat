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

### Implémentation M0 (2026-11-30) — choix PROPOSED, vérifiés en local

Trois écueils trouvés pendant le spike plateforme (H-12) et la façon de les contourner :

1. **Shell complet au lieu du shell racine.** Le mode shell de TanStack Start dépend d'une variable
   (`TSS_PRERENDERING`) absente de workerd. Parade : `defaultSsr: false` dans `src/start.ts` et `ssr: true` sur la
   seule route racine. Le shell contient `<head>`, styles et scripts, et aucune page. Il est écrit dans
   `/index.html` (`spa.prerender.outputPath: '/index'`), le fichier que sert le repli SPA de Cloudflare.
2. **Hydratation sur lien profond (WebKit).** Servi pour une URL profonde (ex. `/spike/platform`), le shell entre
   en course avec le chunk de la route : erreur d'hydratation React #418 (récupérée). Parade : `<Outlet />` enveloppé dans `<ClientOnly>` ; le
   premier rendu client est identique au shell quelle que soit l'URL.
3. **Hors-ligne : scripts non trouvés dans le cache.** Les scripts module sont demandés avec un en-tête `Origin`
   et la preview répond `Vary: Origin`. Parade : `ignoreVary` dans le service worker.

Service worker (H-11) : **fait maison** (`src/sw/sw.ts`) plutôt que vite-plugin-pwa. Ce dernier génère le SW à la
fin du build client, **avant** que Start ne prérende le shell, qui ne serait donc pas précaché. Le script
`scripts/build-sw.ts` liste `dist/client` après le build et injecte la liste de précache et une version (hachage du
contenu). Comportement : précache du shell et des assets ; navigation → shell en cache ; assets en cache d'abord ;
`/_serverFn/*` et `/api/*` jamais en cache ; nouvelle version en attente jusqu'au bandeau « Nouvelle version
disponible » (`skipWaiting` puis rechargement). Vérifié avec Playwright (WebKit iPhone et Chromium) : rechargement
hors-ligne.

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
3. **`activity{id}`** : résumé (+ splits) → upsert (`ingest_status = summary`) ; FIT → R2 → `needs_client_decode`.
   **Le serveur ne décode pas le FIT** (D-048 : ~12 ms de CPU dans un isolate neuf, H-05).
4. **Décodage sur le client** (D-048 ; détail PROPOSED) : à la sync, le client liste les séances `needs_client_decode`,
   télécharge chaque FIT (route authentifiée qui lit R2), le décode dans un Web Worker (`src/client/fit/decode.ts`),
   calcule tours, métriques, trace et VO2max du message 140, puis envoie le tout à une server function validée par zod
   (écriture groupée, `decoder_version`, `complete`). Une nouvelle `decoder_version` relance le traitement.
5. **Backfill (D-041)** : `backfill-page{start}` liste 100 activités et les enfile avec des `delaySeconds` croissants
   (~20 s d'écart), puis enfile la page suivante ; `ingest_state` expose la progression. Ordre de grandeur : 1 500
   séances ≈ 8 h, ~5 000 opérations Queue (H-19). Il ne produit que résumés et FIT ; les dérivés suivent côté client
   (C-12).
6. **Cron 03:30** : réconciliation complète (pagination de toute la liste, diff des suppressions et modifications), FC de
   repos des derniers jours (D-039), import des zones FC (D-029), purge de `applied_mutations`.
7. **« Synchroniser maintenant »** (server function appelée à l'ouverture et au pull-to-refresh, D-019) : enfile
   `reconcile{recent}`, anti-rebond de 60 s.

### 5.4 Décodage FIT et métriques dérivées (`src/domain/fit/`, `src/domain/metrics/`)
- **Où** : dans le navigateur du propriétaire, dans un Web Worker (D-048, repli de D-027) ; le code de `src/domain/`
  ne dépend ni de Node ni de Workers.
- **Décodeur minimal maison** (D-027) : un seul passage `DataView` sur des tableaux typés pré-alloués ; en-tête, messages
  de définition, timestamps compressés, champs développeur ignorés. Messages lus : 0 (file_id), 18 (session), 19 (lap :
  `intensity`, `wkt_step_index`), 20 (record : temps, distance, vitesse/enhanced, FC, cadence + fractional, altitude
  enhanced, lat/lng), 26/27 (workout steps), 140 (non documenté, VO2max — H-04). Objectif : **< 3 ms pour 1 h de course**
  (H-05). Oracle de test : `@garmin/fitsdk` (dépendance de test uniquement).
- **Implémenté en M0** (`src/domain/fit/decoder.ts`, PROPOSED pour le détail) : records en colonnes typées
  (horodatage Unix, distance, vitesse, FC, cadence, altitude, lat/lng en semicercles) ; messages inutiles sautés en
  O(1) ; CRC vérifiable à la demande ; fichiers tronqués tolérés.
- **Optimisé le 2026-12-01 (D-047)** pour l'exécution « à froid » : un isolate neuf exécute le décodeur dans
  l'interpréteur de V8 jusqu'à ce que Maglev compile la boucle principale en cours de route (OSR) ; c'est le travail
  fait avant ce moment qui coûte. D'où : boucle principale sans fermetures ; messages ignorés réduits à l'en-tête, à la
  taille et à la position de leur horodatage (lu seulement si un record ou un en-tête compressé en a besoin) ; records
  lus par une petite fonction, optimisée très tôt, via une disposition compilée par définition pour les types du
  profil (plan générique de repli si un champ s'en écarte) ; colonnes taillées dans un seul `ArrayBuffer`, jamais
  pré-remplies (chaque ligne reçoit une valeur ou sa sentinelle) ; session, tours et étapes limités aux champs utiles.
  Sortie identique à l'ancienne version (vrai FIT et FIT synthétique). Les colonnes partagent un buffer plus grand :
  les copier avant de transférer ou stocker leur `.buffer`. Mesures : H-05 ; suite : O-27. La cadence
  est gardée **brute** (×2 appliqué par le domaine : H-17 vérifiée) ; le numéro de série de la montre n'est **pas**
  conservé. Tests : 3 600 records identiques à l'oracle sur une séance structurée synthétique, plus des fichiers
  fabriqués pour les cas que le SDK n'écrit ou ne lit pas (timestamps compressés, big-endian, champs développeur,
  message 140, valeurs invalides). Mesure locale : voir H-05.
- **Archive ZIP** : le téléchargement Garmin renvoie le FIT dans un ZIP (client officiel). `src/domain/fit/unzip.ts`
  l'extrait avec `DecompressionStream`, sans dépendance. **Le ZIP est archivé tel quel** dans R2
  (`fit/{activityId}.zip`, data-model §4, D-050) ; c'est le client qui l'extrait avant de décoder (D-048).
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
- Server functions protégées par le middleware CSRF de TanStack Start. **Correction (2026-11-30)** : il n'est
  automatique qu'en l'absence de `src/start.ts` ; le projet en a un (shell SPA), le middleware y est donc déclaré
  explicitement (`createCsrfMiddleware`). Vérifié : requête cross-site → 403, same-origin → 200.

## 6. Client — VALIDATED (D-018, D-026, D-044)

- Lectures : `useLiveQuery` (dexie-react-hooks) combiné aux sélecteurs mémoïsés du domaine.
- Moteur de sync déclenché à l'ouverture, au `visibilitychange`, à l'événement `online` et au pull-to-refresh.
- Outbox : mise à jour optimiste, puis push groupé ; bandeau « hors-ligne / N modifications en attente ».
- Mode démo : flag client ; générateur dans un Web Worker qui remplit la base `runstat-demo` ; moteur de sync désactivé.
- **Décodage FIT et calcul des dérivés** dans un Web Worker (`src/client/fit/decode.ts`) pour les séances
  `needs_client_decode` : c'est le chemin normal depuis D-048 (repli de D-027 appliqué).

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
| CSRF des server functions (middleware TanStack Start, déclaré explicitement dans `src/start.ts`) | Fait documenté, corrigé le 2026-11-30 (non automatique avec un `start.ts`) ; implémenté en M0 |
| CSP stricte (`default-src 'self'`, tuiles OpenFreeMap autorisées, `worker-src 'self' blob:` pour MapLibre, `frame-ancestors 'none'`), HSTS, Referrer-Policy, Permissions-Policy (`_headers` + Worker) | VALIDATED (D-044) |
| Bucket R2 privé, jamais exposé | VALIDATED (D-044) |
| `.env*` et `.dev.vars` ignorés par git | VALIDATED (D-044) ; `.env` et `*.local` déjà ignorés |

Secrets prévus (VALIDATED, D-044) : `DATABASE_URL`, `BETTER_AUTH_SECRET`, `GARMIN_KEY_ENC_KEY`, `SETUP_TOKEN`,
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. `SPIKE_TOKEN`, secret temporaire des endpoints
de spike, a été supprimé à la clôture de M0 (D-052). Les secrets du Worker sont déclarés dans `wrangler.jsonc`
(`secrets.required`) au fur et à mesure de leur arrivée.

## 10. Environnements, CI/CD

| Élément | Statut |
|---|---|
| Repo GitHub **public** | VALIDATED (D-033) |
| CI sur chaque PR : `pnpm install --frozen-lockfile`, typecheck, lint, Vitest, build, Playwright (WebKit, viewport iPhone, mode démo) | VALIDATED (D-033, D-044) |
| CD sur `main` : même chaîne, puis `drizzle-kit migrate` (migrations rétrocompatibles) et `wrangler deploy` | VALIDATED (D-033, D-044) |
| Déploiement **uniquement** par ce job, après une CI verte ; intégration Git de Cloudflare (Workers Builds) déconnectée | VALIDATED (D-051) |
| Dependabot hebdomadaire, `pnpm audit` | VALIDATED (D-044, D-046) |
| Local : `pnpm dev` (workerd + KV/R2/Queues simulés) + branche Neon de dev (`.dev.vars`) ; la démo fonctionne sans backend | VALIDATED (D-044) |
| Prod : projet Neon en région EU (Frankfurt) + sous-domaine personnel | VALIDATED (D-034 ; région : D-044) |

## 11. Budgets free tier (correspondance)

| Ressource | Limite gratuite (2026-11-30) | Usage prévu | Statut |
|---|---|---|---|
| Workers CPU | 10 ms / requête | Pas de décodage FIT côté serveur (D-048) ; pages de sync ~100 lignes ; validation des dérivés envoyés par le client | H-05, H-14 |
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

Mis à jour le 2026-11-30, après l'implémentation du jalon M0 (D-045). État initial : scaffold `create-tanstack`
(add-ons cloudflare, drizzle, shadcn, neon), sans code applicatif ni dépôt git.

### Contenu après M0

| Zone | Contenu |
|---|---|
| Worker | `src/server.ts` (`fetch` → TanStack Start, `scheduled`, `queue`) ; `src/server/cron.ts` (2 crons, journalisation seulement) ; `src/server/queue/` (messages validés par zod, consumer avec retry exponentiel ; traitements en M2) ; `src/server/log.ts` (logs JSON) ; `src/server/db/client.ts` (Drizzle `neon-http`, schéma vide jusqu'à M2) ; `src/start.ts` (CSRF, `defaultSsr`) |
| Client | `src/routes/__root.tsx` (meta PWA/iOS, outlet client-only, bandeau de mise à jour) ; `src/routes/index.tsx` (accueil provisoire) ; `src/client/strings.ts` (textes centralisés) ; `src/client/fit/decode.ts` (décodage FIT dans un Web Worker, D-048) ; `src/client/pwa.ts` ; `src/sw/sw.ts` et `scripts/build-sw.ts` ; `public/manifest.webmanifest` et icônes provisoires (`scripts/generate-icons.ts`) ; `src/styles.css` (base provisoire, sans thème) |
| Domaine | `src/domain/fit/` : décodeur FIT, CRC, profil, extraction ZIP ; utilitaires de test (writer FIT, séance synthétique) |
| Spikes | Page de diagnostic, endpoints `/api/spike/*` et secret `SPIKE_TOKEN` **supprimés à la clôture de M0** (D-052). Restent les scripts locaux `spikes/garmin/` et `spikes/fit/` (inspect, bench) ; [spikes/README.md](../../spikes/README.md) |
| Outillage | pnpm 12 (`pnpm-workspace.yaml`), Biome, Vitest (24 tests), Playwright (WebKit iPhone 16 et Chromium, 6 tests : accueil, lien profond, hors-ligne), `wrangler types` en `postinstall`, CI GitHub Actions (`.github/workflows/ci.yml` ; déploiement désactivé tant que `DEPLOY_ENABLED` ≠ `true`), Dependabot (D-046) |
| Configuration | Déployé le 2026-12-01 sur `runstat.<sous-domaine>.workers.dev` (D-034 : domaine définitif en attente, O-01). `wrangler.jsonc` : Worker `runstat`, `compatibility_date` 2026-11-27, assets SPA + `run_worker_first`, observabilité, crons, KV `RUNSTAT_KV`, R2 `runstat-fit`, queue `runstat-ingest` (`max_batch_size` 1, 5 retries) ; aucun secret Worker avant M2 |

Versions installées : `@tanstack/react-start` 1.170.0, `@tanstack/react-router` 1.170.46, React 19.3, Drizzle ORM
0.45, drizzle-kit 0.31, Tailwind 4.3, Vite 8.4, TypeScript 6.0, Wrangler 4.169, `@cloudflare/vite-plugin` 1.70,
zod 4.6, Vitest 5.1, Playwright 1.65, Biome 2.6, `@garmin/fitsdk` 21.222 (tests uniquement).

Pas encore fait (dépend des prérequis du propriétaire) : exécution du spike Garmin, déploiement, mesures sur
Cloudflare et sur l'iPhone, spike passkey Better Auth (base Neon nécessaire). Le README reste celui du template
(langue à trancher, O-17).

### Écarts avec les décisions — C-10, corrigés en M0

| Écart | Décision | Correction (2026-11-30) |
|---|---|---|
| Projet configuré pour npm (`.cta.json`, script `deploy`) | pnpm (D-003) | pnpm 12 (`packageManager`, `pnpm-lock.yaml`, scripts) ; `.cta.json` supprimé ; le dépôt git existait déjà |
| Driver `pg` / `drizzle-orm/node-postgres`, inadapté aux Workers | `neon-http` (D-025) | `src/server/db/client.ts` avec `drizzle-orm/neon-http` ; `pg` et `@types/pg` retirés |
| Base Neon « launchpad » via `vite-plugin-neon-new` (expire après 72 h) | Projet Neon dédié (D-025) | Plugin et `neon-vite-plugin.ts` retirés ; `.env.example` remplacé par `.dev.vars.example`. Projet Neon EU Frankfurt : à créer (prérequis) |
| shadcn (`components.json`, dépendances), `@tailwindcss/typography`, `tw-animate-css` | Primitives + composants maison (D-042) | Retirés, avec `src/lib/utils.ts`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` et l'alias `@/*` |
| Thème du template dans `src/styles.css` | Identité « instrument » (D-020) | Thème retiré ; base provisoire (noir OLED, police système) ; tokens définitifs en M1 |
| Démo todos, `public/drizzle.svg` | — | Supprimés |
| Worker `tanstack-start-app`, `compatibility_date` 2025-09-02 | — | `runstat`, 2026-11-27 (dernière date prise en charge par le workerd installé) |
| `main` = `@tanstack/react-start/server-entry` | Point d'entrée `fetch/scheduled/queue` | `./src/server.ts` |
| `.cursorrules` (consignes shadcn) | — | Supprimé, remplacé par [AGENTS.md](../../AGENTS.md) |

### Choix d'implémentation de M0 — VALIDATED (D-050)

Choix faits par Claude au-delà du plan validé, présentés un par un au propriétaire le 2026-12-01 (O-24) : tous
validés, le n° 6 avec l'alternative (archiver le ZIP).

| # | Choix | Raison | Alternative écartée par Claude |
|---|---|---|---|
| 1 | Service worker maison, généré après le prérendu (`scripts/build-sw.ts`) | vite-plugin-pwa génère le SW avant que le shell existe (H-11) | vite-plugin-pwa avec ajout manuel du shell |
| 2 | Shell SPA : `defaultSsr: false` (`src/start.ts`), `ssr: true` sur la racine, `<ClientOnly>` autour de l'outlet | Shell racine seul quel que soit l'hébergeur ; pas d'erreur d'hydratation sur lien profond | Injecter `TSS_PRERENDERING` dans workerd (fragile) |
| 3 | Middleware CSRF déclaré explicitement | Non automatique dès qu'un `start.ts` existe | — |
| 4 | `ignoreVary` dans le SW | Assets servis avec `Vary: Origin` en preview | — |
| 5 | Endpoints de spike protégés par `SPIKE_TOKEN` (404 sans secret, 401 sans jeton), réponses et logs sans valeur de santé ; supprimés à la clôture de M0 (D-052) | Mesurer sur le vrai Worker sans exposer de données | Worker de spike séparé |
| 6 | Archiver dans R2 le **ZIP Garmin tel quel** (`fit/{activityId}.zip`) ; le client l'extrait avant de décoder | Depuis D-048, le client télécharge l'historique : le ZIP pèse ~45 % du `.fit` (C-12) ; le FIT original y reste intact (D-009) | Archiver le `.fit` extrait (choix initial de Claude, écarté par le propriétaire) |
| 7 | Décodeur : cadence brute, numéro de série non conservé, colonnes typées dans un seul buffer, chemin rapide par disposition compilée et repli générique (D-047) | H-17 ; vie privée ; performance à froid (H-05) | Plan générique seul (version initiale) ; WebAssembly (non essayé, O-27) |
| 8 | Fixtures Garmin : réponses brutes hors git ; fixtures anonymisées (ids factices, textes masqués, dates décalées d'un nombre entier de semaines, GPS neutre, nombres perturbés de ±15 %) relues par le propriétaire avant commit | Repo public (D-033) ; tests M2 sur le vrai format | Fixtures entièrement synthétiques |
| 9 | Icônes et CSS provisoires (fond noir, police système) | L'identité visuelle se décide en M1 (D-036) | — |
| 10 | Retrait des devtools TanStack du template | Budget JS, simplicité | Les garder en développement |
| 11 | Node 24 (LTS) en CI, `engines.node >= 24` | Version LTS | Node 22 |
| 12 | Job de déploiement présent mais désactivé tant que la variable de dépôt `DEPLOY_ENABLED` ≠ `true` (activé le 2026-12-07, D-051) | Compte Cloudflare pas encore prêt | Ajouter le job plus tard |
| 13 | Playwright sur `vite preview` : WebKit (iPhone 16) et Chromium desktop | Cible iPhone (D-016) et démo desktop (D-017) | WebKit seul |
| 14 | `AGENTS.md` remplace `.cursorrules` | Conventions lisibles par les autres outils | Réécrire `.cursorrules` |
| 15 | `secrets.required` dans `wrangler.jsonc` et `wrangler types` en `postinstall` (fichier généré ignoré par git) | Types identiques en local et en CI | Committer le fichier généré (650 Ko) |
| 16 | R2 et queue référencés par leur nom ; KV par son identifiant (le provisionnement automatique a échoué sur un namespace existant, 2026-12-01) | Configuration reproductible | Provisionnement automatique |
| 17 | `FitDecodeWorker` : un Worker dédié, entrée copiée, buffer des colonnes renvoyé sans copie ; vérification sur l'appareil avec un FIT synthétique de structure Garmin généré dans le navigateur (section de diagnostic supprimée à la clôture de M0) | D-048, H-26 ; aucun fichier réel à transférer sur l'iPhone | Comlink ; FIT d'exemple livré avec l'app |

### Contenu ajouté en M1 (2026-12-07)

| Zone | Contenu |
|---|---|
| Jetons | `src/styles.css` : `@font-face` Barlow, `@theme static` (couleurs en OKLCH, polices, échelle de tailles, courbe), utilitaire `figures`, variables de mouvement |
| Composants | `src/client/ui/` : `Readout` (avec légende), `TypeChip` et `TypeLabel`, `WeekBar` et `WeekRow`, `WeekDays`, `ZoneBar`, `CountdownBadge`, `SegmentedControl`, `Button`, `Field`, `Banner`, `TabBar` (liens optionnels), `icons` |
| Page `/design` | `src/routes/design.tsx` et `src/client/design/` (sections, lecture des jetons dans le navigateur, `color.ts` : OKLCH, contraste WCAG, simulation des daltonismes, distance OKLab) |
| Maquettes (D-060) | `src/routes/mockups/` et `src/client/mockups/` : index, Accueil en traitement hybride (D-061), test des gestes natifs (H-24), **Semaines + sheet** (2026-12-08 : `WeeksMockup.tsx`, semaine ouverte dans `?week=2026-W48`) ; données fictives figées dans `fixtures.ts` (23 semaines de 2026, dont 3 vides) ; calcul des semaines ISO dans `calendar.ts` ; `ConfidenceMeter` ; jeton `--color-raised` et utilitaire `card` (D-061) |
| Gestes (D-063) | `src/client/ui/BottomSheet.tsx` (sheet à deux détentes), `src/client/ui/PullToRefresh.tsx` (app installée seulement), `src/client/ui/gesture.ts` (ressort, élastique, vitesse de relâchement, détente la plus proche) |
| Autres | `src/client/format.ts` (nombres, allure, durées, dates courtes, jour de semaine, plage d'une semaine, titre de mois, écart en jours, remplacement de U+202F) ; `src/domain/session-type.ts` (identifiants des 7 types) ; accueil provisoire et bandeau de mise à jour passés aux jetons |
| Tests | Vitest 63 tests (dont `tokens.test.ts` : gamut, AA sur noir et sur surface, types distincts, accent jamais confondu ; `format.test.ts` ; `calendar.test.ts` : semaines ISO, année à 53 semaines, mois du jeudi ; `gesture.test.ts` : ressort, élastique, vitesse) ; Playwright 18 tests (dont `/design` : polices chargées, jetons lus, contrôle segmenté ; maquettes : Accueil, navigation du test des gestes, Semaines groupées par mois, sheet ouvert par l'URL et fermé par le retour, le bouton Fermer et Échap) |

Dépendances ajoutées : `@fontsource/barlow` et `@fontsource/barlow-semi-condensed` 5.3.1.

### Choix d'implémentation de M1

Choix faits par Claude en construisant la page `/design` (D-057) et les maquettes (D-060), au-delà des décisions. Les
n° 7 à 10, visibles sur la page, sont **VALIDATED** avec le design (D-059) ; les n° 15 à 17, 19, 20 et 22, visibles
dans la maquette Semaines + sheet, le sont avec elle (D-065) ; les autres restent **PROPOSED**.

| # | Choix | Raison | Alternative écartée par Claude |
|---|---|---|---|
| 1 | Polices tirées des paquets Fontsource, déclarées par des `@font-face` maison : sous-ensemble latin, woff2 seulement | Versions suivies par Dependabot ; le CSS de Fontsource déclare aussi le `.woff`, que le service worker aurait précaché pour rien | Copier les woff2 dans `public/` ; importer le CSS de Fontsource |
| 2 | Préchargement des deux faces du premier écran (Barlow 400, Semi Condensed 500) | Éviter le changement de police au premier lancement, avant le précache | Aucun préchargement |
| 3 | Jetons dans `@theme static`, palette et tailles par défaut de Tailwind supprimées (`--color-*: initial`, `--text-*: initial`) | Seules les couleurs et tailles de l'identité existent ; `static` émet tous les jetons pour que `/design` les mesure | Garder les valeurs par défaut de Tailwind |
| 4 | Test des jetons (`tokens.test.ts`) qui lit `src/styles.css` | Une modification de couleur ne peut pas casser D-035, D-055 ou D-056 sans faire échouer le test | Vérification manuelle |
| 5 | Identifiants de types : `recovery`, `easy`, `long`, `hills`, `threshold`, `intervals`, `race`, dans l'ordre de l'échelle | Code en anglais (D-021) ; l'ordre sert aussi aux barres empilées | Identifiants français |
| 6 | Chiffres tabulaires par l'utilitaire `figures`, pas sur tout le corps de texte | D-054 : seulement où les valeurs s'alignent ou changent | `tabular-nums` global (état de M0) |
| 7 | Contrôle segmenté sur des boutons radio natifs, segment choisi en accent plein | Clavier et lecteurs d'écran sans code ; « actif » selon D-056 | Primitive Base UI ; segment blanc |
| 8 | Bouton principal en accent plein, lien en accent souligné | D-056 (accent doublé d'une forme) | Boutons blancs |
| 9 | Icônes d'onglets : cadran (Accueil), barres (Semaines), courbe (Stats), podium (Records) ; onglet actif rempli et trait épaissi | Identité « instrument » ; règle 2 de D-056 | Icônes génériques |
| 10 | Libellé d'onglet « Records » | Place dans la barre ; l'écran garde le titre « Records & courses » (D-037) | « Records & courses » dans la barre |
| 11 | `/design` publique et liée depuis l'accueil provisoire | Aucune donnée ; visible en démo | Réservée au développement |
| 12 | Maquettes sur une date fictive figée (« aujourd'hui » = dimanche 6 décembre 2026) | Juger les écrans sur une semaine complète | Date réelle (semaine presque vide un lundi) |
| 13 | Caractères spéciaux (espaces insécables, signe moins) écrits avec `String.fromCharCode` | Le formatage Biome remplace les échappements Unicode par des caractères invisibles dans le code | Échappements Unicode |
| 14 | Sheet : glissement suivi par des écouteurs `touchmove` natifs non passifs (le contenu ne défile qu'en pleine hauteur et passe la main au sheet quand il est en haut) ; souris par pointer events sur l'en-tête | Seul `preventDefault` sur `touchmove` empêche iOS de faire défiler le contenu pendant que le sheet suit le doigt ; les écouteurs React sont passifs | Pointer events seuls avec `touch-action` (perdent le geste dès que le navigateur défile) |
| 15 | Ressort maison proche de l'amortissement critique (raideur 400, amortissement 40, ~0,35 s, sans rebond visible), relâchement projeté à 0,2 s selon la vitesse, élastique au-delà de la pleine hauteur ; position écrite directement dans le DOM | D-044 (pas de bibliothèque de mouvement) ; aucun rendu React pendant le geste | Transition CSS (ne reprend pas la vitesse du doigt) |
| 16 | Détente intermédiaire calée sous les totaux, entre 40 et 60 % de la hauteur : les premières séances apparaissent, la suite en tirant vers le haut | Mesurée pour montrer « totaux + séances » (D-038), elle montait à 75 % pour une semaine de 4 séances, trop près de la pleine hauteur pour que les deux détentes se distinguent | Détente fixe à 50 % ; détente qui contient toute la liste |
| 17 | Fermeture : animation puis retour dans l'historique si la semaine a été ouverte depuis la liste, sinon remplacement de l'URL (lien direct) ; une URL changée ailleurs (bouton retour, glissement iOS) ferme le sheet sans animation | Le sheet n'empile pas d'entrées d'historique ; iOS anime déjà le retour par glissement (D-063), une seconde animation ferait double emploi | Toujours `history.back()` (quitterait l'app sur un lien direct) |
| 18 | Sheet modal : page derrière `inert`, défilement de la page bloqué, focus déplacé puis rendu, Échap ferme ; poignée = bouton qui bascule entre les détentes ; focus au clavier dans la partie cachée → pleine hauteur ; filet en haut du sheet | Accessibilité sans primitive (sheet maison, D-044) ; la surface `#0d0d0d` se distingue mal du noir sans filet | Primitive Base UI Dialog |
| 19 | Pull-to-refresh : écouteurs passifs, indicateur (anneau + « Relâcher pour synchroniser », « Synchronisation », « À jour ») qui suit le doigt par-dessus le rebond natif, armé à 64 px ; actif seulement dans l'app installée et sheet fermé ; synchronisation simulée (1,2 s) dans la maquette | D-063 ; dans Safari, le rechargement natif suffit | Bloquer le rebond natif pour dessiner notre propre décalage |
| 20 | Semaines : la plus récente en haut ; mois de rattachement = mois du **jeudi** (règle ISO) et total du mois = somme de ses semaines, **VALIDATED (D-064)** ; S-8 … S-1 sous le numéro ISO des semaines de préparation ; carte « J-42 » de la course cible en tête de liste ; lignes sans carte ni chevron (une liste se touche par convention) | Propositions pour juger l'écran ; le mois du jeudi a été choisi par le propriétaire (O-22 → D-064) ; D-061 vise les blocs, pas les lignes d'une liste | Mois du lundi (proposition de la consolidation) ; badge J-x sur la ligne de la semaine courante |
| 21 | Calcul des semaines ISO écrit dans `src/client/mockups/calendar.ts`, pas dans `src/domain/` | Le domaine est le jalon M3, qui attend une demande explicite (D-043) | Module `src/domain/week.ts` dès maintenant |
| 22 | Bande noire fixe sous la barre d'état dans les maquettes ; titres de mois collants sous elle | Barre d'état translucide (ui-ux.md §8) : le contenu défilait sous l'heure | Rien |
| 23 | Page Séance poussée **sans barre d'onglets**, barre de retour collante en accent : chevron et nom de l'écran d'origine (« Semaine 49 » ou « Accueil ») | D-038 : page plein écran ; dans l'app installée, sans barre d'adresse, un bouton retour s'ajoute au glissement | Garder la barre d'onglets (quel onglet allumer en venant de l'Accueil ?) |
| 24 | Transition de page par View Transitions : la page poussée glisse depuis la droite, l'ancienne recule d'un tiers et s'assombrit, 350 ms (nouveau jeton `--motion-page`), l'inverse au retour ; seulement pour les navigations dans l'app, jamais pour le glissement iOS ; aucune sans l'API (Safari avant 18) ni en mouvement réduit | Sensation de page poussée (D-001, D-038) ; le glissement natif s'anime déjà (D-063) ; View Transitions prévues par D-044 | Animation maison des deux pages en React ; aucune animation |
| 25 | Retour au sheet : réaffiché à la même détente **sans animation d'ouverture** (mémoire de navigation au niveau du module) ; le bouton retour revient dans l'historique quand la page a été poussée depuis l'app, sinon (lien direct) ouvre la semaine de la séance | Pendant le glissement, iOS montre la page précédente telle qu'elle était : un sheet qui remonterait ensuite ferait double emploi | Détente dans l'URL ; animation d'ouverture à chaque retour |
| 26 | Verrou de défilement du sheet levé **avant** la transition vers la page Séance | WebKit de Playwright (Windows) plantait quand l'`overflow` de la racine changeait pendant la transition : reproduit à chaque essai, aucun plantage en 10 essais une fois le verrou levé avant | — |
| 27 | Type : les **7 types toujours visibles** (boutons radio natifs), le choisi plein, les autres en contour avec leur pastille, largeur fixe pour que rien ne bouge au tap ; choisir le type automatique efface la correction ; lien « Revenir au type automatique » ; raison du classement sous le sélecteur | « Correction en 1 tap » (D-013) au sens strict ; raison affichée sur la page (D-044) | Puce du type et menu (2 taps) |
| 28 | Profil : allure (plus rapide en haut), FC et altitude en **petits multiples** sur un axe de distance commun, sans second axe ; lecture au doigt ou à la souris (`touch-action: pan-y` : le défilement vertical reste possible), valeur lue dans l'en-tête de chaque bande, point lu marqué aussi sur le tracé ; graduations arrondies (15 s, 10 bpm, 10 m) ; le tableau des tours sert de vue tabulaire | Graphiques SVG maison (D-044) ; lisible sur 375 px | Une courbe à deux axes ; bulle flottante |
| 29 | Parcours : tracé seul en SVG, nord en haut, sur un quadrillage de 1 km, départ et arrivée marqués | Un fond de carte demande un lieu réel et MapLibre : O-31 | Fond de carte MapLibre dès M1 |
| 30 | Tours tels qu'enregistrés (étapes d'une séance structurée, sinon tours de 1 km), bascule Tours / Km pour une séance structurée, efforts en gras et récupérations en gris ; zones : % en zone EF en tête, puis barre et tableau Z1 à Z5 | D-022 (tours, zones) ; tours tirés du FIT (H-08) | Deux tableaux toujours affichés |
| 31 | Détail des séances fictives généré (`src/client/mockups/activity.ts`) : points tous les 50 m, tours, tracé en boucle, déterministe et cohérent avec les totaux ; la FC suit les parts de zones de chaque type et la FC moyenne en découle (valeurs du sheet légèrement changées) ; une séance dont la cascade simplifiée ne retrouve pas le type apparaît « corrigée à la main » ; corrections gardées en mémoire et reprises par le sheet et l'Accueil | Juger la page sur des chiffres qui s'additionnent et montrer les deux états du type | Valeurs écrites à la main |
