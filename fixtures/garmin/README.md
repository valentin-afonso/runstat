# Fixtures Garmin (anonymisées)

Réponses réelles de l'API Garmin Connect « Personal », enregistrées par le spike du jalon M0 (2026-12-01,
`pnpm spike:garmin`) puis anonymisées par [spikes/garmin/anonymize.ts](../../spikes/garmin/anonymize.ts) et relues par
le propriétaire. Elles servent aux tests d'intégration du jalon M2 (consumer d'ingestion, fetch mocké).

Ce qui a été transformé :

- identifiants → faux identifiants stables (`1000000001`, `1000000002`…), cohérents d'un fichier à l'autre ;
- textes libres (noms, lieux, appareil…) → `REDACTED` ; les valeurs de type énumération sont gardées ;
- dates → décalées d'un même nombre entier de semaines, plus ou moins 90 minutes ;
- coordonnées GPS → un point neutre ;
- autres nombres → perturbés de ±15 %.

Limites connues :

- `daily-heart-rate.json` : les horodatages des paires `heartRateValues` ont été perturbés au lieu d'être décalés
  (anonymiseur corrigé depuis) ; ils ne sont pas chronologiques. Seule la FC de repos sert à l'app (D-039).
- `userProfilePk` avait échappé au masquage des identifiants (casse de la clé) : remplacé à la main par le faux
  identifiant du profil avant le premier commit, et l'anonymiseur est corrigé.
