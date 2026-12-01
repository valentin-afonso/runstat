# Spikes du jalon M0 — mode d'emploi

Les spikes lèvent les hypothèses (`H-xx`, voir [docs/open-questions.md](../docs/open-questions.md)) avant de
construire. Le code est prêt et vérifié en local ; les étapes ci-dessous demandent les comptes et l'iPhone du
propriétaire. **Rien dans `spikes/**/out/` ne doit être commité** (données personnelles et de santé, déjà ignorées
par git).

## 1. Spike Garmin — H-01, H-02, H-03, H-06, H-07, H-08, H-21, H-25

1. Générer la clé dans Garmin Connect (réglages → Personal API). Noter la durée choisie (O-02).
2. Mettre `GARMIN_API_KEY=…` dans `.dev.vars` (modèle : `.dev.vars.example`) ou dans `.env.local`.
3. `pnpm spike:garmin` — environ 1 min à 1 requête/s ; `--pages=N` pour lire plus loin dans l'historique (100
   activités par page, 30 pages par défaut).
4. Lire `spikes/garmin/out/report.md` : il ne contient que des noms de champs, des types, des statuts HTTP et des
   comptes. Le relire, puis me le transmettre pour la mise à jour de la doc.
5. **Fait le 2026-12-01** (fixtures dans `fixtures/garmin/`). Relire `spikes/garmin/out/fixtures/` (réponses anonymisées : identifiants factices, textes masqués, dates
   décalées, GPS neutralisé, nombres perturbés). Si c'est correct, les déplacer dans `fixtures/garmin/` : elles
   serviront aux tests d'intégration du jalon M2.

## 2. Spike FIT — H-04, H-05, H-17, H-22

1. `pnpm spike:fit:inspect spikes/garmin/out/raw/latest-run.fit` (ajouter d'autres FIT si possible : une séance
   structurée, un tapis, une compétition). Le rapport affiche des données de santé : à lire localement seulement.
   - H-04 : message 140 présent ? La « VO2max candidate » correspond-elle à la valeur affichée par la montre ?
   - H-17 : la cadence affichée par la montre vaut-elle environ 2 × la valeur FIT ?
   - H-22 : étapes de séance présentes et laps reliés (`wkt_step_index`) sur une séance structurée ?
2. `pnpm spike:fit:bench spikes/garmin/out/raw/latest-run.fit` — mesure indicative sous Node.
3. Mesure de référence (H-05), après le déploiement du §3. Dans un terminal, suivre les invocations :
   `pnpm exec wrangler tail runstat --format json` (champ `cpuTime`) ; dans un autre, envoyer les fichiers :

   ```sh
   pnpm spike:fit:remote --url=https://runstat.<sous-domaine>.workers.dev --rounds=10 \
     spikes/garmin/out/raw/latest-run.fit spikes/garmin/out/raw/latest-run.zip spikes/fit/out/synthetic-1h.fit
   ```

   Le script lit `SPIKE_TOKEN` dans `.dev.vars` sans l'afficher et alterne avec la route témoin `/api/spike/status`.
   Les appels successifs tombent sur un isolate de plus en plus « chaud » ; pour mesurer un isolate neuf (cas normal en
   production), redéployer (`pnpm exec wrangler deploy`) puis envoyer un seul tour. Budget : 10 ms par invocation
   (Workers Free) ; cible du plan : < 3 ms par heure de course. Résultats du 2026-12-01 : H-05.

## 3. Spike plateforme — H-09, H-10, H-11, H-12

### Déploiement (sous-domaine `*.workers.dev` provisoire, en attendant O-01)

```sh
pnpm exec wrangler login
pnpm exec wrangler queues create runstat-ingest
pnpm exec wrangler secret put SPIKE_TOKEN   # valeur aléatoire, ex. `openssl rand -hex 24`
pnpm run deploy                             # KV et bucket R2 sont créés au premier déploiement
```

R2 doit être activé sur le compte Cloudflare (tableau de bord → R2) avant le premier déploiement.

### Vérifications

1. Sur ordinateur, ouvrir `/spike/platform` : server function et route API « ok », puis « Tester les bindings »
   avec le jeton → KV, R2 et Queue « ok ».
2. Logs (`pnpm exec wrangler tail` ou Workers Logs) : `cron.guard.todo` toutes les 15 min, `cron.daily.todo` à
   03:30 UTC, `ingest.reconcile.todo` après la sonde des bindings.
3. Sur l'iPhone : Safari → Partager → « Sur l'écran d'accueil », puis lancer l'app depuis l'icône et ouvrir le
   diagnostic :
   - standalone = oui, page contrôlée par le SW = oui (au 2ᵉ lancement), authentificateur de plateforme = oui ;
   - « Demander la persistance » puis relancer : stockage persistant = oui ?
   - mode avion, fermer puis relancer l'app : elle doit s'ouvrir hors-ligne (H-10, H-11) ;
   - les jours suivants : le compteur d'ouvertures IndexedDB continue de croître (pas d'éviction, H-10) ;
   - « Décodage FIT sur l'appareil » : « FIT synthétique 1 h », puis si possible le vrai FIT ou ZIP choisi dans
     Fichiers → noter le 1er décodage et la médiane des suivants (H-26, D-048).
4. Mise à jour : redéployer, relancer l'app → le bandeau « Nouvelle version disponible » apparaît → « Recharger ».
5. Passkey Better Auth (H-09) : **pas encore implémenté**. Il faut une base (branche Neon de dev) pour les tables
   Better Auth ; le plus simple est de le faire avec la tranche « auth » du jalon M2, dès que Neon existe.

## 4. Ce qu'il faut me rapporter

- `spikes/garmin/out/report.md` relu ;
- pour le FIT, sans aucune valeur de santé : message 140 oui/non, VO2max cohérente oui/non, cadence × 2 oui/non,
  étapes de séance oui/non, temps CPU observé (premier appel / suivants) ; temps de décodage sur l'iPhone (1er /
  suivants, H-26) ;
- les constats iPhone de la liste ci-dessus.

## Nettoyage à la clôture de M0

Supprimer les pages et endpoints temporaires : `src/routes/spike/`, `src/routes/api/spike/`, `src/server/spike/`,
`src/client/spike/`, le lien de l'accueil, le secret `SPIKE_TOKEN` (wrangler.jsonc et Cloudflare) et les tests e2e
correspondants (`e2e/fit-decode.spec.ts` compris). `src/client/fit/` reste : c'est le décodage de l'app (D-048). Le client de `spikes/garmin/` servira de base au client du jalon M2.
