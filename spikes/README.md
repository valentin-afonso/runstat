# Spikes du jalon M0

Les spikes ont levé les hypothèses (`H-xx`, voir [docs/open-questions.md](../docs/open-questions.md)) avant de
construire. **M0 est clos depuis le 2026-12-01 (D-052)** : la page de diagnostic `/spike/platform`, les endpoints
`/api/spike/*` et le secret `SPIKE_TOKEN` ont été supprimés ; les résultats sont consignés dans `docs/`
(historique : [docs/history/2026-11-30-m0-implementation.md](../docs/history/2026-11-30-m0-implementation.md)).

Restent utilisables en local. **Rien dans `spikes/**/out/` ne doit être commité** (données personnelles et de santé,
déjà ignorées par git).

## Spike Garmin — `pnpm spike:garmin`

Découverte de l'API Garmin Personal (H-01 à H-08, H-21, H-25), environ 1 min à 1 requête/s ; `--pages=N` pour lire
plus loin dans l'historique.

1. `GARMIN_API_KEY=…` dans `.dev.vars` (modèle : `.dev.vars.example`) ou dans `.env.local`.
2. **Ne pas lancer sans l'accord explicite du propriétaire** (appels avec sa clé).
3. Sorties : `spikes/garmin/out/report.md` (structure seulement), `out/raw/` (réponses brutes, jamais commitées) et
   `out/fixtures/` (réponses anonymisées par `anonymize.ts`). Des fixtures ne rejoignent `fixtures/garmin/` qu'après
   relecture par le propriétaire et un contrôle des identifiants (voir [fixtures/garmin/README.md](../fixtures/garmin/README.md)).

Le client de `spikes/garmin/` servira de base au client du jalon M2.

## Spike FIT — `pnpm spike:fit:inspect` et `pnpm spike:fit:bench`

- `pnpm spike:fit:inspect <fichier.fit|fichier.zip>` : inventaire des messages, accord avec le SDK officiel,
  cadence (H-17), séance structurée (H-22), message 140 / VO2max (H-04). **Le rapport affiche des données de santé** :
  à lire localement seulement.
- `pnpm spike:fit:bench [fichier.fit|fichier.zip]` : temps de décodage sous Node (sans fichier : séances
  synthétiques d'1 h et 3 h).

Le décodage a lieu sur le client (D-048) : 2 ms à froid sur l'iPhone pour 1 h de course (H-26).

## Vérifications reportées

- **Passkeys Better Auth en standalone iOS (H-09)** : avec la partie « auth » du jalon M2, dès qu'une base Neon
  existe.
- **Plateforme sur l'iPhone réel (H-10, H-11)** : mode standalone, service worker, persistance du stockage,
  ouverture hors-ligne, absence d'éviction dans la durée. À vérifier dans l'app réelle (jalon M4). Le rechargement
  hors-ligne est déjà vérifié avec Playwright (WebKit et Chromium), en local et en production.
