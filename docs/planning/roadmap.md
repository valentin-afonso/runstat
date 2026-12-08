# Feuille de route et vérification — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Dernière mise à jour : 2026-12-09.
>
> **État (2026-12-07) : jalon M1 en cours** (D-053), M0 clos (D-052). Polices (D-054) et couleurs (D-055, D-056)
> choisies ; page de design system `/design` validée sur l'iPhone (D-057, D-059) ; maquettes en cours sur `/mockups`
> (D-060). Ne démarrer un jalon suivant que sur demande explicite (D-043).
>
> Statut des jalons : l'**ordre et le contenu** viennent du plan de fin de session → **VALIDATED** (D-044), en plus des
> principes déjà validés : **spikes** pour lever les inconnues (D-011, D-027) et **maquettes avant le code des écrans**
> (D-036).

## Prérequis

### Pour M0 (à fournir par le propriétaire)
- **Clé API Garmin Personal**, générée dans les réglages de Garmin Connect web. Noter la durée choisie (30, 90, 180 ou
  365 jours, O-02) : la clé ne s'affiche qu'une fois.
- **Compte Cloudflare** avec le domaine dont on utilisera un sous-domaine ; DNS géré chez Cloudflare (O-01).
- **Projet Neon** de production (région EU Frankfurt, D-044), pour remplacer la base provisoire du template qui
  expire au bout de 72 h.
- **Dépôt GitHub public vide** (D-033).

### Pour M1
- Rien de tout cela : M1 (maquettes) peut démarrer avant M0. Utile : des apps de référence visuelle, si le propriétaire
  en a.

## Jalons (ordre proposé)

### M0 — Socle et spikes (lever les inconnues avant de construire)
- **Hygiène du scaffold** : voir les écarts listés dans
  [architecture/overview.md](../architecture/overview.md#écarts-avec-les-décisions--c-10-corrigés-en-m0) ; CI squelette.
- **Spike Garmin** (script `tsx` avec la clé) : champs du résumé (`eventType`, effet d'entraînement), splits,
  téléchargement du FIT, zones FC, FC de repos, profondeur d'historique, comportement des quotas ; enregistrement de
  **fixtures anonymisées**. → Vérifie H-01, H-02, H-03, H-06, H-07, H-08, H-21.
- **Spike FIT** : décodeur minimal, présence de la VO2max (message 140), mesure du temps CPU sur un Worker déployé
  (Workers Observability). → Vérifie H-04, H-05, H-17, H-22.
- **Spike plateforme** : SPA mode + `src/server.ts` (`fetch`/`scheduled`/`queue`) sur Cloudflare, service worker sur
  iPhone, passkey Better Auth en mode standalone. → Vérifie H-09, H-10, H-11, H-12.
- **Sortie attendue** : chaque hypothèse vérifiée passe en fait (ou en contradiction à traiter) dans
  [open-questions.md](../open-questions.md) ; décisions à reprendre si un spike échoue (ex. VO2max absente → estimation
  seule ; CPU insuffisant → décodage client).

#### Avancement de M0 (2026-11-30) — **clos le 2026-12-01 (D-052)**

Vérifications reportées : passkeys (H-09) en M2 ; plateforme sur l'iPhone réel (H-10, H-11), éviction comprise, en M4.

| Élément | État |
|---|---|
| Hygiène du scaffold (C-10) | **Fait** — voir [architecture/overview.md](../architecture/overview.md#écarts-avec-les-décisions--c-10-corrigés-en-m0) |
| CI squelette | **Fait** (typecheck, Biome, Vitest, build, Playwright) ; **verte au premier passage sur GitHub (2026-12-01)** ; déploiement par la CI seule (D-051) : **actif depuis le 2026-12-07** (premier déploiement réussi après la CI) |
| Dependabot (O-23 → D-046) | **Fait** |
| Spike Garmin | **Exécuté le 2026-12-01** : H-01, H-06, H-22, H-25 vérifiées ; H-08 tranchée (tours depuis le FIT) ; H-02, H-07 partiellement ; H-03 sans signal de quota ; fixtures anonymisées relues par le propriétaire et déplacées dans `fixtures/garmin/` (un identifiant mal masqué corrigé avant, anonymiseur corrigé) ; nouvelle question O-25 (source de la VO2max) |
| Spike FIT | **Décodeur validé sur un vrai FIT** (identique au SDK) ; VO2max du message 140 conforme à la montre (H-04) ; **optimisé puis remesuré (D-047)** : ~3 ms à chaud mais ~12 ms dans un isolate neuf → H-05 tenue à chaud seulement ; **décodage sur le client retenu (D-048)** : module Web Worker écrit et vérifié, **2 ms à froid sur l'iPhone pour 1 h de course (H-26 vérifiée)** ; cadence par jambe vérifiée (H-17) |
| Spike plateforme | **Déployé et vérifié sur Cloudflare (2026-12-01)** : shell SPA, liens profonds, server functions, `/api/*`, KV, R2, queue et consumer, SW hors-ligne (WebKit et Chromium via Playwright) ; iPhone réel reporté en M4 et **passkey Better Auth** en M2 (D-052) ; code de spike supprimé |

Mode d'emploi des vérifications restantes : [spikes/README.md](../../spikes/README.md).

### M1 — Design
- Page de **design system** : polices (O-08), chiffres tabulaires, accent, **7 couleurs de types vérifiées**,
  composants, mouvement.
- **Maquettes HTML interactives** : Accueil, Semaines + sheet, Séance.
- **Validation sur l'iPhone** du propriétaire (D-036). Sheet fait maison et primitives Base UI (D-044) ;
  vérifier d'abord le geste natif sur l'appareil (H-24).

#### Avancement de M1 (démarré le 2026-12-07, D-053)

| Élément | État |
|---|---|
| Polices (O-08) | **Fait** : famille Barlow seule (D-054), choisie sur un spécimen de cinq candidates |
| Accent et 7 couleurs de types (contrastes AA) | **Fait** : échelle d'intensité partagée avec les zones FC (D-055), accent magenta et règles d'usage (D-056) |
| Page de design system (graisses, échelle typographique, gris, composants, mouvement) | **Fait** : route `/design` (D-057), accent à 343° (D-058), **validée sur l'iPhone (D-059)** ; choix d'implémentation techniques encore PROPOSED ([overview.md](../architecture/overview.md#choix-dimplémentation-de-m1)) |
| Maquette Accueil | **Construite** (`/mockups/home`, D-060), restructurée après le premier retour ; **traitement hybride validé (D-061)** |
| Gestes natifs iOS (H-24) | Retour par glissement natif constaté (Safari et app installée) ; pull-to-refresh : Safari recharge nativement, l'app installée ne fait qu'un rebond ; conséquences en O-30 |
| Maquette Semaines + sheet | **Construite le 2026-12-08** (`/mockups/weeks`) : liste par mois, sheet maison à deux détentes piloté par l'URL, pull-to-refresh dans l'app installée (D-063) ; semaine à cheval rangée dans le mois de son jeudi (D-064) ; **validée (D-065)** |
| Maquette Séance | **Construite le 2026-12-09** (`/mockups/activities/$id`) : type en 1 tap avec sa raison, tracé, profil lu au doigt, zones, tours, attribution (D-062) ; ouverte depuis le sheet et l'Accueil ; **à valider sur l'iPhone** ; carte du parcours : O-31 |
| Validation des maquettes sur l'iPhone (D-036) | En cours : Accueil (D-061) et Semaines + sheet (D-065) validées, Séance à valider |

### M2 — Backend
- Schéma Drizzle et migrations (voir [data-model.md](../architecture/data-model.md)).
- Better Auth (setup, passkey, mot de passe).
- Réglages de la clé Garmin (chiffrement).
- Pipeline d'ingestion (garde, queue, consumer, R2 ; dérivés calculés par le client et enregistrés par une server
  function, D-048), backfill avec progression (C-12), réconciliation.
- `sync.pull` / `sync.push`.

### M3 — Domaine et démo
- `src/domain/*` (règles de [business-rules.md](../specs/business-rules.md)), **testé à 100 % sur ses fonctions**.
- Calibrage des seuils de classification sur données réelles (H-16).
- Générateur de démo (Web Worker).

### M4 — Client core
- Dexie, moteur de sync, outbox ; décodage FIT et dérivés des séances `needs_client_decode` (D-048).
- Shell : tab bar / barre latérale, routes, sheet, gestes.
- PWA complète.

### M5 — Écrans
- Ordre : Accueil → Semaines + sheet → Séance (+ carte) → Stats → Records & courses → Réglages.

### M6 — Finition et mise en ligne
- États vides, erreurs et hors-ligne ; budgets de performance ; accessibilité.
- Domaine (D-034), Cloudflare Web Analytics (D-044).
- README et ADR (`docs/adr/`) ; page de confidentialité (D-044) ; attribution Garmin (O-03, O-21).

## Stratégie de vérification — VALIDATED (D-033, D-044)

### Tests unitaires (Vitest)
- Décodeur FIT comparé à l'oracle `@garmin/fitsdk` (dépendance de test uniquement) sur de vrais fichiers.
- Meilleurs efforts comparés à un brute-force O(n²) sur des données aléatoires (tests de propriété).
- Découpage en semaines aux changements d'heure et de fuseau.
- Cas de référence de la classification.
- VDOT comparé aux tables de Daniels.
- Régression EF sur des données synthétiques à réponse connue.

### Intégration
- Consumer d'ingestion sur les fixtures Garmin enregistrées en M0 (fetch mocké) et une base PGlite
  (`drizzle-orm/pglite`).
- Aller-retour `sync.pull` / `sync.push`, y compris le rejeu idempotent.

### End-to-end (Playwright, WebKit, viewport iPhone, mode démo)
- Accueil, liste des semaines, ouverture du sheet, page séance, changement de type, navigation hors-ligne
  (`context.setOffline`), service worker actif.

### Sur l'appareil (iPhone)
- Installation sur l'écran d'accueil ; connexion Face ID ; mode avion (lecture, édition en file, puis rejeu) ;
  pull-to-refresh, gestes du sheet et retour par glissement ; safe areas et barre d'état ; une nouvelle course apparaît
  dans les 15 min après la synchro de la montre (H-20).

### En production
- Temps CPU des invocations d'ingestion < 10 ms (Workers Observability).
- Heures de calcul Neon < 30 CU-h par mois (H-13).
- Opérations KV et Queue sous les quotas gratuits.
