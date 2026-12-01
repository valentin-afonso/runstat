# Session d'implémentation du jalon M0 — 2026-11-30

> Résumé de la session qui a démarré l'implémentation. Les décisions sont dans
> [decisions/decision-log.md](../decisions/decision-log.md) (D-045, D-046) ; les constats techniques dans
> [architecture/overview.md](../architecture/overview.md) et [research/external-facts.md](../research/external-facts.md) ;
> l'avancement des hypothèses dans [open-questions.md](../open-questions.md).

## 1. Demande du propriétaire (verbatim)

> Implémente la premiere phase de l'application

Interprétation retenue : jalon **M0 — socle et spikes**, premier jalon de la feuille de route (D-045).

## 2. Question posée et réponse

| Question | Réponse exacte | Décision |
|---|---|---|
| O-23 (OPEN, bloquante pour M0) : quel outil pour les mises à jour de dépendances ? | « Dependabot (Recommended) » | D-046 |

## 3. Réalisations

- **Hygiène du scaffold (C-10)** : passage à pnpm 12, retrait de `pg`, du plugin Neon « launchpad », de shadcn et
  de ses dépendances, du thème et de la démo du template ; Worker renommé `runstat` ; entrée `src/server.ts`
  (`fetch`, `scheduled`, `queue`) ; `.cursorrules` remplacé par `AGENTS.md`.
- **Outillage** : Biome, Vitest, Playwright (WebKit iPhone et Chromium), types Worker générés, CI GitHub Actions
  (déploiement prêt mais désactivé), Dependabot.
- **Spike plateforme** : SPA mode sur Cloudflare (shell prérendu dans `/index.html`), deux crons, consumer de queue
  validé par zod, bindings KV/R2/Queue, service worker maison, manifest et icônes provisoires, page de diagnostic
  `/spike/platform`, endpoints de spike protégés par `SPIKE_TOKEN`.
- **Spike FIT** : décodeur minimal `src/domain/fit/` (testé contre l'oracle `@garmin/fitsdk`), extraction du ZIP
  Garmin, benchmark, script d'inspection des vrais fichiers, endpoint de mesure du temps CPU sur le Worker.
- **Spike Garmin** : script de découverte (`pnpm spike:garmin`) avec rythme prudent, rapport limité à la structure,
  fixtures anonymisées à relire.

## 4. Constats principaux

1. Le mode shell de TanStack Start dépend d'une variable absente de workerd : le shell contenait la page `/`
   complète. Contournement par `defaultSsr: false` (H-12).
2. Lien profond servi par le shell : course entre le chunk de la route et l'hydratation, erreur React #418 en
   WebKit. Contournement : outlet client-only (H-12).
3. Hors-ligne : `Vary: Origin` empêchait de retrouver les scripts module dans le cache du SW. Contournement :
   `ignoreVary` (H-10, H-11).
4. Le middleware CSRF des server functions **n'est pas automatique** dès qu'un `src/start.ts` existe : ajouté
   explicitement (la doc le disait automatique).
5. vite-plugin-pwa génère le SW avant le prérendu du shell : SW maison généré après le build (H-11).
6. Le client Garmin officiel expose un endpoint VO2max (`maxmet`) : contradiction C-11 avec le test tiers, nouvelle
   hypothèse H-25. Le fichier original se télécharge en ZIP ; aucun endpoint de splits n'est exposé (H-08).
7. Décodage FIT d'une heure synthétique sous Node : ~0,6 ms à chaud, ~4–5 ms à froid (H-05, à mesurer sur Worker).
8. Le SDK FIT JavaScript officiel ne lit pas les timestamps compressés ; le décodeur maison les gère.

## 5. Vérifications effectuées (local)

`pnpm typecheck`, `pnpm lint`, `pnpm test` (20 tests), `pnpm build`, `pnpm test:e2e` (10 tests : shell, lien
profond, server function, route API, endpoints de spike désactivés sans secret, rechargement hors-ligne en WebKit
et Chromium) ; à la main sur `vite preview` : endpoint FIT (FIT brut et ZIP, jeton valide ou invalide, corps
invalide), deux crons, sonde KV/R2/Queue et consumer, CSRF (cross-site → 403).

## 6. Reste à faire pour clore M0

- Prérequis du propriétaire : clé Garmin (O-02), compte Cloudflare, dépôt GitHub public, projet Neon (pour le spike
  passkey).
- Exécuter les spikes et rapporter les résultats ([spikes/README.md](../../spikes/README.md)).
- Spike passkey Better Auth (H-09), à faire avec la tranche « auth » de M2 dès qu'une base Neon existe.
- Trancher O-24 (choix d'implémentation PROPOSED) ; nettoyer les pages et endpoints de spike à la clôture.

## 7. Suite — 2026-12-01

- Le propriétaire a commité et poussé le travail de M0 (`feat: implement socle and spikes`), puis autorisé
  l'exécution du spike Garmin (« ok fait ça »).
- **Spike Garmin exécuté** : 16 appels à 1 req/s, sans 429. H-01, H-06, H-22 et H-25 vérifiées ; H-08 tranchée
  (pas d'endpoint de splits : tours depuis le FIT) ; H-02 et H-07 partiellement ; C-11 résolue (VO2max disponible
  via l'API) → nouvelle question O-25 (source de la VO2max).
- **Anonymisation corrigée** avant toute publication de fixtures : le décalage des dates et la graine de
  perturbation étaient fixes dans le code public, donc réversibles ; ils sont désormais tirés au hasard à chaque
  exécution. L'identifiant `userProfilePK` n'était pas masqué ; il l'est.
- **Décodeur validé sur un vrai FIT** : résultat identique au SDK officiel (3 167 records, 18 laps, message 140,
  5 étapes). Sous Node : ~2 ms à chaud mais ~12,5 ms au premier décodage (H-05 : risque à froid confirmé, mesure
  sur Worker indispensable).
- **Déploiement constaté** : `runstat.<sous-domaine>.workers.dev` sert encore le template d'origine (rendu SSR,
  « Welcome to TanStack Start ») ; le code de M0 n'y est pas encore déployé.
- **Déploiement du code M0** (accord du propriétaire : « ok déploie le code M0 ») : secret `SPIKE_TOKEN` créé, puis
  `pnpm run deploy`. Le provisionnement automatique du KV a échoué (namespace déjà existant) : identifiant fixé dans
  `wrangler.jsonc`. Vérifié en production : shell SPA et liens profonds, server functions, `/api/*`, KV, R2, queue et
  consumer, service worker et rechargement hors-ligne (Playwright WebKit et Chromium), sans erreur console (H-12).
- **Mesure CPU du décodage FIT sur Cloudflare (H-05)** : 5 à 29 ms par invocation pour un FIT réel d'environ 53 min
  (route témoin : 0 à 1 ms). Hypothèse non tenue en l'état → nouvelle question O-26.
- **O-26 tranchée** : « Optimise le décodeur et remesure » (D-047). Le propriétaire signale aussi que la VO2max
  calculée depuis le message 140 correspond à celle de la montre (H-04 vérifiée).
- **Optimisation du décodeur** : profilage sous Node (processus neufs, interpréteur seul, traces d'OSR de V8). Le coût
  vient de l'exécution interprétée avant que Maglev n'optimise la boucle principale ; réécriture de la boucle (voir
  D-047), sortie identique à l'ancienne version, 4 tests ajoutés. Sous Node, FIT réel : premier décodage 14,2 → 11,4 ms,
  deuxième 9,9 → 5,6 ms, interpréteur seul 30 → 15 ms.
- **Remesure sur Cloudflare** (accord du propriétaire pour redéployer ; 8 déploiements du même build pour obtenir des
  isolates neufs ; nouveau script `pnpm spike:fit:remote`) : FIT réel ~3 ms de médiane sur des appels successifs (contre
  ~11 ms avant), mais 4 à 20 ms (médiane 12 ms) dans un isolate neuf → nouvelle question O-27.
- **E2E en local** : le test « spike endpoints are disabled without SPIKE_TOKEN » échoue désormais (401 au lieu de 404)
  parce que `.dev.vars` contient `SPIKE_TOKEN` depuis le déploiement ; sans rapport avec le décodeur.
- **O-27 tranchée** : « applique le repli D-027 » (D-048) : le client décode les FIT et calcule les dérivés. Écrits en
  M0 : le module `src/client/fit/decode.ts` (Web Worker) et une section « Décodage FIT sur l'appareil » dans
  `/spike/platform` (FIT synthétique de structure Garmin, ou fichier choisi) pour mesurer l'iPhone (H-26) ; vérifiés
  en local par Playwright (WebKit et Chromium). Le pipeline serveur correspondant reste à écrire en M2. Nouvelle
  tension C-12 (décoder tout l'historique sur le client).
- **Retours du propriétaire** : clé Garmin de 365 jours (D-049) ; fixtures relues et approuvées. **H-17 vérifiée** sans
  passer par la montre : la cadence du résumé de l'API (celle de Garmin Connect) vaut exactement 2 × celle du FIT sur la
  même séance.
- **Fixtures** : avant de les déplacer dans `fixtures/garmin/`, un dernier contrôle a trouvé `userProfilePk`
  (« k » minuscule) non masqué, seulement perturbé de ±15 % : valeur remplacée par le faux identifiant du profil, et
  l'anonymiseur rendu insensible à la casse des clés d'identifiant. Les horodatages des paires `heartRateValues`
  étaient perturbés au lieu d'être décalés (sans fuite) : anonymiseur corrigé, limite notée dans
  `fixtures/garmin/README.md`.
- **O-24 tranchée (D-050)** : les 17 choix d'implémentation de M0 présentés un par un ; tous validés, le n° 6 avec
  l'alternative : le FIT est archivé dans le ZIP livré par Garmin (deux fois plus léger à télécharger pour le client).
- **H-26 vérifiée sur l'iPhone** : FIT synthétique d'1 h décodé en 2,0 ms dans un Worker neuf, puis sous la
  milliseconde. Le décodage sur le client (D-048) ne coûte rien de perceptible. Les autres contrôles iPhone du spike
  plateforme (standalone, service worker, persistance, hors-ligne, éviction) restent à rapporter.
- **CI GitHub** : verte au premier passage. **Constat** : Cloudflare déployait aussi chaque push sur `main` via son
  intégration Git (Workers Builds, statut « Ready » sur GitHub), sans attendre la CI ; ses versions fonctionnaient (10
  tests e2e verts en production). Décision D-051 : déploiement par la CI seule, Workers Builds à déconnecter.

## 8. Clôture — 2026-12-01

Demande exacte du propriétaire : « clos M0 maintenant, on vérifiera l'éviction plus tard » (D-052).

- **Supprimé** : page `/spike/platform`, endpoints `/api/spike/*`, `src/server/spike/`, `src/client/spike/`, lien de
  l'accueil, script `spike:fit:remote`, test e2e du décodage sur l'appareil, secret `SPIKE_TOKEN` (config et
  Cloudflare). Les tests e2e restants couvrent l'accueil, un lien profond servi par le shell et le hors-ligne.
- **Gardé** : scripts locaux `spikes/garmin/` et `spikes/fit/` (inspect, bench), module `src/client/fit/` (D-048),
  fixtures `fixtures/garmin/`.
- **Bilan des hypothèses** : vérifiées — H-01, H-04, H-06, H-08, H-12, H-17, H-22, H-25, H-26 ; partielles — H-02, H-03,
  H-07 ; H-05 non tenue à froid (→ D-047, D-048) ; reportées — H-09 (M2), H-10 et H-11 sur l'iPhone réel (M4).
- **Décisions de la session** : D-047 à D-052.
- **Secrets du Worker** : `SPIKE_TOKEN` n'y figurait déjà plus ; un secret `GARMIN_API_KEY` (clé personnelle), d'origine
  inconnue et contraire à D-028, y figurait : supprimé à la demande du propriétaire. Le Worker n'a plus aucun secret.
- **Déploiement par la CI (D-051) constaté** : le push de la doc de D-051 a été déployé par le job de la CI (~18 min
  après le push, CI comprise), après un dernier déploiement Workers Builds avant sa déconnexion.
