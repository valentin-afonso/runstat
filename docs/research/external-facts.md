# Faits externes vérifiés — état au 2026-11-30 (complété pendant les jalons M0 et M1)

> Recherche documentaire menée pendant la session de grilling du 2026-11-30. Ces faits ont **justifié** plusieurs
> décisions ; ils peuvent **changer** (API récentes, grilles tarifaires). Re-vérifier avant toute décision qui en dépend.
>
> Fiabilité : **[officiel]** = page de l'éditeur ; **[tiers]** = blog, test ou résumé d'un tiers ; **[non trouvé]** = point
> cherché mais absent des sources lues.

## Garmin Connect Developer Program — palier « Personal » (source retenue, D-004)

Lancé en octobre 2026.

### Accès et cycle de vie de la clé
- Clé API personnelle générée en libre-service depuis Garmin Connect web, **sans candidature ni validation** ;
  page : `https://connect.garmin.com/app/settings/personalApiToken` [officiel + tiers].
- Durée de la clé : **30, 90, 180 jours ou 1 an** ; Garmin envoie un email environ une semaine avant l'expiration ;
  **la clé n'est affichée qu'une fois** [officiel, FAQ].
- La clé ne sert pas directement aux appels : on l'échange contre un **jeton d'accès valable 24 h** (ou jusqu'à
  l'expiration de la clé), **sans refresh token** [officiel, FAQ] :
  `POST https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token`
  avec `Authorization: ApiKey <clé>` ; les appels utilisent ensuite `Authorization: Bearer <jeton>` [officiel + tiers].
- Supprimer la clé rend inutilisables la clé et ses jetons [officiel].
- Une seule clé à la fois par compte [tiers, non vérifié → H-21].
- Client de référence : `github.com/garmin/connect-personal-api-python` (`gc-personal`) [tiers].

### Données
- Comparatif officiel des paliers : **Personal** = « Activity Data JSON & .FIT ; Health Data JSON ; Women's Health Data
  JSON. Delivery: **Pull only** » [officiel].
- Activités : résumés JSON, **fichier FIT original**, splits (endpoint signalé par un tiers, contredit par un autre → H-08).
  Exemple de liste : `/activitylist-service/activities/search/activities?start=0&limit=1` [tiers].
- Santé quotidienne : FC de repos (`/wellness-service/wellness/dailyHeartRate?date=…`), HRV, sommeil [tiers, test] ;
  aussi pas, stress, Body Battery, SpO2, hydratation, poids, **réglages de zones FC** (26 endpoints en lecture) [tiers,
  d'après la page Swagger].
- **Non disponibles** via l'API Personal (test tiers) : **VO2max**, prédicteur de course, Endurance Score, acclimatation
  à la chaleur, temps de récupération, **seuil lactique**, Training Readiness, **Training Status**, Training Load Balance.
- FIT complet ou « allégé » : **inconnu**. Les FIT livrés aux paliers business seraient privés de VO2max, temps de
  récupération et condition de performance (Runalyze, cité par des tiers) ; Garmin n'a rien dit pour le palier Personal
  → H-04.
- Lecture seule : impossible d'écrire dans Garmin Connect ; pas de Training API ni de Courses API (pas d'envoi de
  séances ou de parcours vers la montre) [tiers].
- Fenêtres maximales par requête (santé) : pas et stress 28 j ; sommeil, hydratation, Body Battery 31 j (32 j selon un
  autre tiers) [tiers, contradictoires].

### Limites et conditions
- **Pull uniquement**, pas de webhook : « nothing arrives automatically after a workout » [officiel + tiers].
- **Quotas non publiés** : « Garmin may set and enforce limits on the number, frequency, or volume of API requests »
  (Supplemental Terms, cités par un tiers) ; ~100 appels d'affilée sans blocage lors d'un test [tiers] → H-03.
- **Profondeur d'historique non documentée** ; un auteur affirme qu'on peut récupérer « every workout you have ever
  done » [tiers] → H-02.
- Conditions : « It is **not intended for commercial applications serving multiple end users** » [officiel, FAQ] ;
  « The API key issued to you is **for your personal use only** … may not be sold, transferred, licensed, distributed,
  **disclosed, or shared with any third party** » [Supplemental Terms, cités par un tiers]. Garmin peut « throttle,
  delay, deny, suspend, or restrict » les requêtes ; une violation peut entraîner la révocation de la clé [tiers].
- Attribution : les API Brand Guidelines « require Garmin attribution on title-level displays, secondary screens,
  exported data, derived data, and social media » [officiel] ; le PDF détaillé n'a pas pu être lu ; applicabilité au
  palier Personal non confirmée → O-03.
- Aucune clause sur l'IA dans les Supplemental Terms Personal, selon un tiers ; Terms of Use Garmin non lus (HTTP 403)
  → O-21.

### Détails techniques du client de référence officiel (lu le 2026-11-30, jalon M0)

Source : `github.com/garmin/connect-personal-api-python` (README, `client.py`, `auth.py`, `constants.py`,
`errors.py`) [officiel]. La page Swagger n'a renvoyé que la navigation ; aucun exemple de réponse n'est publié.

- **Jeton** : `POST …/personal-api-key/token` sans corps, en-têtes `Accept: */*` et `Authorization: ApiKey <clé>`.
  La réponse est le **JWT en texte brut** (pas de JSON) ; l'expiration se lit dans la claim `exp`. Le client
  réutilise un jeton en cache s'il lui reste plus d'une heure.
- **Appels** : base `https://personal.connectapi.garmin.com`, `Authorization: Bearer <jeton>`,
  `Accept: application/json`, tous en GET.
- **Endpoints** utiles à runstat :
  - liste : `/activitylist-service/activities/search/activities` (`start`, `limit` = 20 par défaut, `startDate`,
    `endDate`, `activityType`, `activitySubType`) ;
  - détail : `/activity-service/activity/{id}` ; séance structurée : `/activity-service/activity/{id}/workouts` ;
  - **fichier original** : `/download-service/files/activity/{id}` → **archive ZIP** (en-tête `Accept` :
    `application/zip, application/x-zip-compressed, application/octet-stream`) ;
  - FC de repos : `/wellness-service/wellness/dailyHeartRate?date=AAAA-MM-JJ` ;
  - zones FC : `/biometric-service/heartRateZones/v2` ; profil : `/userprofile-service/userprofile/settings` ;
  - **VO2max** : `/metrics-service/metrics/maxmet/daily/{début}/{fin}` (méthode `get_daily_vo2_max`) — contredit
    le test tiers « VO2max non disponible » (C-11, H-25).
- **Aucun endpoint de splits** dans le client officiel (H-08).
- Le client officiel ne gère **ni 429 ni retry** : tout statut non OK lève une erreur ; un 401 impose de reprendre
  un jeton.

### Réponses réelles observées (spike Garmin, 2026-12-01, compte du propriétaire)

Structure seulement ; aucune valeur personnelle n'est reportée ici [constaté].
- **Jeton** : JWT valable 24 h ; échange en ~2,5 s.
- **Résumé d'activité** (liste et détail) : voir H-01 pour les champs. La cadence y est déjà en **pas/min**
  (`averageRunningCadenceInStepsPerMinute`) ; le résumé contient aussi `hrTimeInZone_1…5`,
  `fastestSplit_1000/1609/5000` et `splitSummaries[]` (agrégats par `splitType`). Le détail nomme le type
  d'événement `eventTypeDTO` (la liste : `eventType`).
- **Pas d'endpoint de splits** : trois chemins non documentés → 404 ; les tours viennent du FIT.
- **Fichier original** : `application/x-zip-compressed`, ZIP d'environ 120 Ko contenant `{id}_ACTIVITY.fit`
  (~260 Ko pour ~53 min, 34 types de messages, message 140 présent, `sub_sport` = 0 pour une course sur route).
- **Zones FC** : une entrée par sport (`DEFAULT`, `RUNNING`), uniquement des planchers `zone1Floor…zone5Floor`
  plus `maxHeartRateUsed`, `restingHeartRateUsed`, `lactateThresholdHeartRateUsed`, `trainingMethod`.
- **FC de repos** : `restingHeartRate` et `lastSevenDaysAvgRestingHeartRate` ; `null` pour un jour sans donnée.
- **VO2max** (`maxmet/daily`) : une entrée par jour de mesure, `generic.vo2MaxValue` et `vo2MaxPreciseValue`.
- **Quotas** : 16 appels à 1 req/s sans 429 ni en-tête de quota ; pagination de la liste jusqu'au bout.

### Autres paliers (pour mémoire, O-04)
- **Business / Starter** : candidature via formulaire ; Activity, Courses, Health, Training, Women's Health API ;
  **push uniquement** ; **historique non inclus** ; capacité « limitée » ; prix non publié [officiel].
- **Enterprise** : push ou ping/pull ; historique « 1 month + » ; capacité illimitée ; support inclus ; conditions
  commerciales sur mesure [officiel].

### Sources
- https://developer.garmin.com/gc-developer-program/overview/ [officiel]
- https://developer.garmin.com/gc-developer-program/personal/personal-faq/ [officiel]
- https://developer.garmin.com/gc-developer-program/personal/personal-api [officiel]
- https://developer.garmin.com/brand-guidelines/api-brand-guidelines/ [officiel]
- https://github.com/garmin/connect-personal-api-python (`src/garmin_personal_api/client.py`, `auth.py`,
  `constants.py`, `errors.py`) [officiel, lu le 2026-11-30]
- https://the5krunner.com/2026/10/22/garmin-personal-api/ [tiers]
- https://note.com/run_programmer/n/n94e1b5a7a950?hl=en [tiers, test pratique]
- https://sahha.ai/blog/garmin-connect-api-reopened-fees/ [tiers]
- https://appsforstrava.com/blog/garmin-connect-developer-program-personal-api-key [tiers]

## Strava (écarté, D-004)

- **Un abonnement Strava est requis pour créer une app API** : « A Strava subscription is a prerequisite for creating an
  app » [officiel, Getting Started].
- Quotas par application : 200 requêtes / 15 min et 2 000 / jour au total ; 100 / 15 min et 1 000 / jour en lecture ;
  capacité de 1 athlète par défaut (« Single Player Mode ») ; 10 athlètes activables sans revue (lecture 200 / 2 000) ;
  revue obligatoire au-delà [officiel].
- Webhooks : création, suppression et mise à jour (titre, type, visibilité) d'activité, désautorisation ; accusé de
  réception sous 2 s ; **payload non signé** [officiel].
- Agreement et Policy API en vigueur depuis le **2026-06-01** [officiel] :
  - données d'un utilisateur affichables **à lui seul** (Policy 2.3, 6.1) ;
  - « You may not retain Strava Data in your cache for longer than seven (7) days » (Policy 6.2) ;
  - suppressions répercutées sous 48 h (6.3) ; purge sous 30 jours à la désautorisation, avec confirmation écrite
    (7.4, 2.5) ; politique de confidentialité obligatoire (7.3) ;
  - **interdiction d'utiliser les données Strava avec une IA** (5.3), y compris données dérivées ; pas d'analytics sur
    données agrégées (5.4) ; pas d'index persistant (5.5) ; pas d'app concurrente ou imitant Strava (5.2) ;
  - interdiction de facturer l'accès aux données Strava (5.8).
- Pas de VO2max dans l'API ; seulement 4 types de course (défaut, course, sortie longue, entraînement) ; cadence par
  jambe [officiel].
- Sources : https://developers.strava.com/docs/rate-limits/ , https://developers.strava.com/docs/getting-started/ ,
  https://developers.strava.com/docs/webhooks/ , https://www.strava.com/legal/api , https://www.strava.com/legal/api_policy ,
  https://developers.strava.com/guidelines/

## Intervals.icu (écarté par analyse, D-004)

- API par clé personnelle (Basic auth) ou OAuth pour les apps multi-utilisateurs (approbation requise) [officiel, forum].
- **Les données Strava ne sont pas disponibles via son API** (« Their terms and conditions do not allow it ») [officiel].
- Accès Garmin menacé : « It is likely that we will have to block access to Garmin data via the API soon »
  (2026-10-09), puis « There will be an easier path for individuals and apps to access data from Garmin devices »
  (2026-10-14) [officiel, forum].
- Pas de webhook pour les utilisateurs à clé API ; quotas : 5 000 requêtes/jour par clé [officiel].
- Sources : https://forum.intervals.icu/t/api-access-to-intervals-icu/609 , https://forum.intervals.icu/t/intervals-icu-oauth-support/2759 ,
  https://forum.intervals.icu/t/intervals-icu-api-terms-and-conditions/114087

## Neon — plan Free (D-025)

Source : https://neon.com/pricing (« Last updated: 2026-11-04 ») [officiel].
- Stockage : **1 Go par projet** (20 Go au total) ; dépassement → écritures bloquées.
- Calcul : **100 CU-h par projet et par mois** ; épuisement → calcul suspendu jusqu'à la période suivante.
- **Mise en veille après 5 min** d'inactivité (non désactivable) ; redémarrage « typically within a few hundred
  milliseconds ».
- Egress : 5 Go/mois ; 10 branches par projet ; historique de restauration 6 h.
- Calcul de Claude (session) : réveiller Neon toutes les 15 min consommerait ~60 % des 100 CU-h → garde KV (D-025).

## Cloudflare — plans gratuits

Sources : developers.cloudflare.com (Workers limits & pricing, Queues, R2, D1, Hyperdrive) [officiel].
- **Workers Free** : 100 000 requêtes/jour (remise à zéro à minuit UTC) ; **10 ms de CPU par requête HTTP** ; 128 Mo ;
  50 sous-requêtes par invocation ; 5 Cron Triggers par compte ; « Requests to static assets are free and unlimited »
  (sans dire explicitement qu'elles sont exclues du quota de 100 000 → H-23) ; Workers Logs 200 000 événements/jour,
  rétention 3 jours.
- **Queues** (disponible en Free) : 10 000 opérations/jour ; rétention 24 h ; `delaySeconds` jusqu'à 24 h ; messages de
  128 Ko max.
- **R2** : 10 Go-mois ; 1 M opérations classe A et 10 M classe B par mois ; egress gratuit.
- **D1** (écarté, D-025) : 500 Mo par base en Free ; 5 M lignes lues et 100 000 écrites par jour.
- **Hyperdrive** (non retenu) : 100 000 requêtes/jour en Free.
- **KV** : 100 000 lectures et 1 000 écritures par jour — chiffre repris du plan, **source non tracée** dans les rapports
  de recherche → à re-vérifier.
- **Workers Paid** (écarté, D-027) : 5 $/mois, 30 s de CPU par invocation.

## TanStack Start et PWA

Sources : https://tanstack.com/start/latest/docs/framework/react/ (overview, spa-mode, hosting, server-routes,
server-functions, environment-variables), https://vite-pwa-org.netlify.app/ [officiel].
- « TanStack Start is stable ».
- Déploiement Cloudflare officiel via `@cloudflare/vite-plugin` (ordre des plugins : cloudflare, tanstackStart, viteReact).
- **SPA mode** : `tanstackStart({ spa: { enabled: true } })` ; prérendu du shell `/_shell.html` ; les server functions
  (`/_serverFn/*`) et server routes (`/api/*`) doivent être routées vers le serveur, le reste vers le shell. Pas de
  documentation spécifique à Cloudflare pour ce mode → H-12.
- Server functions : RPC same-origin sur `/_serverFn/<id>`, protégées par un **middleware CSRF installé automatiquement**.
- Variables d'environnement : lire `process.env` par requête ; sur Cloudflare, le binding `cloudflare:workers` est la
  voie canonique.
- **Aucun guide PWA officiel** ; vite-plugin-pwa ne liste pas TanStack Start parmi ses frameworks → H-11.

### Constats sur le code installé (jalon M0, 2026-11-30)

Sources : code de `@tanstack/react-start` 1.170.0, `start-server-core` 1.169.45, `start-plugin-core`,
`router-core` 1.171 ; `wrangler` 4.169 et `@cloudflare/vite-plugin` 1.70 ; vérifications dans `vite preview`
[code lu et testé].

- **Shell SPA** : le rendu « shell » (racine seule) dépend de `process.env.TSS_PRERENDERING` dans le runtime
  serveur. Avec le plugin Cloudflare, le prérendu tourne dans workerd, où cette variable n'arrive pas : le shell
  contient alors la page `/` complète. `spa.prerender.outputPath` fixe le fichier du shell (`/_shell` par défaut).
- **CSRF** : le middleware CSRF des server functions n'est installé automatiquement que s'il n'existe **pas** de
  `src/start.ts` ; dès qu'une instance `createStart` existe, il faut l'ajouter (`createCsrfMiddleware`).
- **Point d'entrée** : `src/server.ts` est détecté comme entrée serveur ; avec Cloudflare, `main` (wrangler.jsonc)
  doit pointer dessus.
- **Wrangler** : `kv_namespaces[].id` est facultatif dans le schéma de configuration (provisionnement au premier
  déploiement, à confirmer au déploiement réel) ; `secrets.required` remplace l'inférence des noms de secrets
  depuis `.dev.vars` / `.env*` pour `wrangler types`, et seuls les secrets déclarés sont chargés en local.
- **Déploiement réel (2026-12-01)** : le provisionnement automatique échoue si un namespace KV du même nom existe déjà (« a namespace with this account ID and title already exists ») ; il faut alors fixer son `id` dans `wrangler.jsonc`. Le repli SPA de Cloudflare ne sert le shell qu'aux **navigations** (`Sec-Fetch-Mode: navigate`) ; une requête non navigationnelle vers une URL inconnue atteint le Worker (404). `wrangler tail --format json` expose `cpuTime` et `wallTime` par invocation. Le plan gratuit n'a coupé aucune invocation entre 10 et 29 ms de CPU lors du spike (tolérance non documentée : ne pas s'y fier). **Isolates neufs (constat du 2026-12-01, 8 déploiements)** : la première requête d'un isolate coûte déjà 6 à 16 ms de CPU sur une route triviale (`/api/spike/status`, 0 à 1 ms ensuite), et la première requête d'une autre route 2 à 9 ms ; le code JS y tourne d'abord dans l'interpréteur de V8, ce qui alourdit tout traitement intensif (H-05).
- **Local** : un cron se déclenche avec `/cdn-cgi/handler/scheduled?cron=…` sous `vite preview` ; le consumer de
  queue, KV et R2 sont simulés. La preview sert les assets avec `Vary: Origin` (non vérifié en production).

## SDK FIT et pnpm (jalon M0, 2026-11-30)

- **`@garmin/fitsdk` 21.222** (oracle de test) : ne décode **pas** les en-têtes à timestamp compressé (« unexpected
  compressed timestamp header found ») ; le message 140 est absent du profil (non documenté) et n'est exposé qu'avec
  `includeUnknownData` [code lu].
- **pnpm 12** : les autorisations de scripts de build vivent dans `pnpm-workspace.yaml` (`allowBuilds`) ; une
  installation échoue (`ERR_PNPM_IGNORED_BUILDS`) tant qu'un script de build n'est pas tranché. Des paquets peuvent
  aussi fournir des « agent skills » soumis à approbation (`pnpm approve`) [constaté].

## Polices (jalon M1, 2026-12-07)

Mesures faites avec `fontkit` sur les woff2 du sous-ensemble **latin** (fichiers de Google Fonts distribués par
Fontsource), puis rendu sous WebKit (Playwright) à 390 px de large [constaté]. Choix qui en découle : D-054.

| Police | Licence | Largeurs / graisses | Chiffres tabulaires | Poids (latin, woff2) |
|---|---|---|---|---|
| **Barlow** (retenue) | OFL 1.1 | 3 familles (normale, Semi Condensed, Condensed), 100–900, fichiers statiques | via `tnum` | ~22 Ko par fichier |
| B612 | OFL 1.1 | une largeur, 400 et 700 | par défaut | 21 + 13 Ko |
| Saira | OFL 1.1 | variable : `wdth` 50–125, `wght` 100–900 | via `tnum` | 97 Ko |
| Hubot Sans | OFL 1.1 | variable : `wdth` 75–125, `wght` 200–900 | via `tnum` | 91 Ko |
| IBM Plex Sans | OFL 1.1 | variable : `wdth` 75–100, `wght` 100–700 | par défaut | 64 Ko |

- **Big Shoulders Display** n'a pas de fonctionnalité `tnum` et ses chiffres ne sont pas à chasse fixe.
- Le sous-ensemble latin couvre le français (é, ç, œ, « », ’, …). **Aucune** des polices mesurées n'a l'espace fine
  insécable (U+202F) ; Barlow n'a pas non plus l'espace fine (U+2009) ni les flèches ↑ ↓ (U+2191, U+2193).
- **`Intl.NumberFormat('fr-FR')`** (Node 25, ICU) insère U+202F comme séparateur de milliers (`12 345,6`) et avant les
  unités (`style: 'unit'`, `42,3 km`), mais U+00A0 avant `%` (`81 %`). À revérifier sous WebKit, qui embarque son
  propre ICU.
- Rendu : dans Barlow, 0 et O sont presque identiques, comme I, l et 1 ; idem 0 et O dans Saira ; le zéro de Hubot Sans
  est barré par défaut.

## Réponses de la session aux 6 questions initiales du propriétaire

| Question | Réponse finale (contexte Garmin) |
|---|---|
| Les quotas de l'API (Strava, gratuit) suffisent-ils ? | Strava : oui (quotas par application), mais Strava est écarté. Garmin : quotas **non publiés** → rythme prudent et test réel en M0 (H-03). |
| Peut-on gérer le mode offline en PWA ? | **Oui, complet** : shell en cache + réplique IndexedDB ; écritures rejouées au retour du réseau (D-018, D-026). |
| Temps de rafraîchissement des données ? | **≤ 15 min** via le cron, immédiat à l'ouverture ou au pull-to-refresh (D-019). |
| Faut-il persister les données en base ? | **Oui, tout** : FIT original dans R2 + résumés et dérivés en Postgres (D-009). |
| Le free tier Neon suffit-il ? | **Oui**, à condition que le cron ne réveille la base que s'il y a du nouveau (garde KV, D-025). |
| Better Auth est-il nécessaire ? | **Oui** avec Garmin (pas de connexion OAuth fournie) : passkey Face ID + mot de passe de secours (D-023). |
