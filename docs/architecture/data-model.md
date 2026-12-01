# Modèle de données — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Dernière mise à jour : 2026-11-30.
>
> **Principes VALIDATED** : tout persister, FIT originaux dans R2, résumés/tours/métriques dérivées en Postgres (D-009) ;
> réplique complète côté client en IndexedDB avec sync delta et outbox (D-026) ; garde KV et jeton Garmin en KV
> (D-025, D-028) ; clé Garmin chiffrée en base (D-028).
> **Schéma détaillé ci-dessous : VALIDATED** (plan de fin de session, validé par D-044). Il n'existe encore aucune migration.

## 1. Postgres (Neon, Drizzle — `src/server/db/schema/`)

### Mécanismes transverses (VALIDATED, D-044)
- Tables Better Auth générées par son CLI : `user`, `session`, `account`, `verification`, `passkey`.
- Une **séquence globale `sync_seq`** alimente la colonne `updated_seq` à chaque écriture d'une table synchronisée :
  c'est le **curseur de sync**.
- **Suppressions logiques** (`deleted_at`) → tombstones transmises au client.
- Données saisies par le propriétaire (`activity_notes`, `weekly_goals`, `race_events`, surcharges de `user_settings`)
  séparées des données importées, pour éviter tout conflit avec l'ingestion.

### Tables (VALIDATED, D-044)

| Table | Colonnes clés | Synchronisée vers le client |
|---|---|---|
| `user_settings` | `user_id` PK, `default_weekly_goal_m`, `hr_zones` jsonb (importées Garmin), `hr_zones_override`, `ef_limit_bpm_override`, `hr_max`, `vo2max_override`, `updated_seq` | Oui |
| `garmin_credentials` | `user_id` PK, `key_ciphertext` bytea, `key_iv` bytea, `key_expires_at`, `last_success_at`, `last_error` | **Jamais** |
| `activities` | `id` bigint PK (activityId Garmin), `user_id`, `name`, `sport_type`, `event_type`, `start_utc`, `start_local`, `utc_offset_min`, `week_start` (lundi ISO), `distance_m`, `elapsed_s`, `moving_s`, `elev_gain_m`, `avg_hr`, `max_hr`, `avg_speed_mps`, `avg_cadence_spm`, `te_aerobic`, `te_anaerobic`, `te_label`, `vo2max_fit`, `is_manual`, `has_gps`, `has_hr`, `fit_key`, `raw_summary` jsonb, `ingest_status` (`summary` \| `complete` \| `needs_client_decode` \| `failed`), `updated_seq`, `deleted_at`. Index `(user_id, start_local)` et `(updated_seq)` | Oui |
| `activity_laps` | PK `(activity_id, idx)`, `start_offset_s`, `elapsed_s`, `distance_m`, `avg_hr`, `max_hr`, `avg_speed_mps`, `avg_cadence_spm`, `elev_gain_m`, `intensity` (active/rest/warmup/cooldown…), `wkt_step_idx` | Oui |
| `activity_metrics` | `activity_id` PK, `best_efforts` jsonb (`{"5k":{s,offset},…}`), `hr_hist_min`, `hr_hist` int[] (secondes par bpm), `steady_segments` jsonb, `lap_features` jsonb, `decoder_version`, `updated_seq` | Oui |
| `activity_tracks` | `activity_id` PK, `polyline` (Douglas-Peucker ~5 m, encodée) | **Hors réplique** : chargée à la demande par la page séance |
| `activity_notes` | `activity_id` PK, `type_override`, `note`, `updated_seq` | Oui |
| `weekly_goals` | PK `(user_id, week_start)`, `goal_m`, `updated_seq`, `deleted_at` | Oui |
| `race_events` | `id` uuid (UUIDv7 généré côté client), `name`, `date`, `distance_m`, `target_s`, `activity_id`, `notes`, `updated_seq`, `deleted_at` | Oui |
| `daily_health` | PK `(user_id, date)`, `resting_hr`, `updated_seq` | Oui |
| `ingest_state` | `user_id` PK, `backfill_status`, `backfill_next_start`, `backfill_done`, `last_reconcile_at`, `updated_seq` | Oui (progression de l'import) |
| `applied_mutations` | `id` uuid PK, `applied_at` (idempotence de l'outbox, purge à 30 j) | Non |

Remarques :
- Les champs `event_type`, `te_*`, `vo2max_fit` dépendent de ce que l'API et les FIT exposent réellement (H-01, H-04).
- `avg_cadence_spm` : pas/min = 2 × la cadence FIT, qui compte une jambe (H-17, vérifiée).
- `ingest_status` : depuis D-048, `needs_client_decode` est l'état normal d'une séance entre l'archivage de son FIT
  et l'envoi des dérivés par le client (`activity_laps`, `activity_metrics`, `activity_tracks`, `vo2max_fit`).
- Les **streams bruts** (seconde par seconde) ne sont **pas** stockés en base : ils restent dans le FIT (R2), et seules
  les métriques compactes sont en Postgres (cohérent avec le budget de 1 Go).

## 2. IndexedDB (Dexie, côté client) — VALIDATED (D-026, D-044)

- Deux bases : **`runstat`** (vraies données) et **`runstat-demo`** (démo).
- Stores : `activities` (index `weekStart`, `startLocal`), `laps`, `metrics`, `notes`, `weeklyGoals`, `raceEvents`,
  `dailyHealth`, `settings`, `ingest`, `tracks` (cache à la demande), `outbox` (`++seq`), `meta` (curseur, dernière sync,
  version de schéma).
- Estimation : ~2 Ko par séance, soit ~3 Mo pour 1 500 séances (H-18). (Q21 annonçait ~1–2 Mo pour des années de course.)

## 3. Workers KV — `RUNSTAT_KV`

| Clé | Contenu | Statut |
|---|---|---|
| `garmin:token` | Jeton d'accès Garmin (TTL 23 h) | VALIDATED (D-028 : jeton 24 h en cache KV) |
| `garmin:recent-hash` | Empreinte des 20 dernières activités (garde du cron) | VALIDATED (D-025 ; empreinte : D-044, C-08 résolue) |
| `garmin:key` | Copie **chiffrée** de la clé, pour que le cron n'ait pas besoin de Neon | VALIDATED (D-044 ; C-05 résolue) |
| `ingest:lock` | Verrou d'ingestion (TTL 5 min) | VALIDATED (D-044) |
| (préfixe Better Auth) | Compteurs de rate limit | VALIDATED (D-044) |

## 4. R2 — `runstat-fit` — VALIDATED (D-009, D-044)

- Bucket **privé**, jamais exposé publiquement.
- Clé d'objet : `fit/{activityId}.zip`.
- Contenu : le fichier FIT **original** de chaque séance, dans l'archive ZIP telle que Garmin la livre (~45 % de la
  taille du FIT, soit ~120 Ko pour 1 h de course) : D-050. Le client l'extrait avant de décoder (D-048).

## 5. Queue — `runstat-ingest` — VALIDATED (D-044)

- Messages : `activity{id}`, `backfill-page{start}`, `reconcile{scope}`, `health{from,to}`.
- Consumer : `max_batch_size: 1`, retries avec backoff (`retry({ delaySeconds })`).
- Limites gratuites : 10 000 opérations/jour, rétention 24 h, `delaySeconds` ≤ 24 h.
