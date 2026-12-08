# Fonctionnalités et parcours utilisateurs — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Règles de calcul : [business-rules.md](../specs/business-rules.md).
> Design et interactions : [ui-ux.md](../design/ui-ux.md). Dernière mise à jour : 2026-12-09 (maquette Séance).
>
> Convention : le **principe** d'un écran est VALIDATED (décision citée) ; le **détail** issu du plan d'implémentation
> est VALIDATED depuis D-044 et marqué « plan ». Ce qui reste PROPOSED ou OPEN est signalé explicitement.

## Structure de navigation

- **Tab bar en bas** (mobile) : **Accueil**, **Semaines**, **Stats**, **Records & courses** [VALIDATED, D-037].
- **Réglages** : icône en haut de l'Accueil [VALIDATED, D-037].
- **Desktop (≥ 1024 px)** : navigation latérale, grille 2–3 colonnes, le sheet de semaine devient un panneau latéral
  [VALIDATED, D-017 ; seuil de 1024 px : plan, D-044].
- **Routes** (chemins en anglais) [VALIDATED, plan, D-044] : `/login`, `/setup`, puis dans le layout `_app` (session ou mode démo) :
  `/` (Accueil), `/weeks?week=2026-W48` (sheet piloté par l'URL), `/activities/$id`, `/stats?period=12w`, `/records`,
  `/settings`.

## Écrans

### Accueil
Demande initiale (D-001), complétée par D-011, D-022, D-030, D-037.

| Bloc | Statut |
|---|---|
| Distance de chaque jour de la semaine en cours + total de la semaine vs objectif | VALIDATED (D-001, D-022) |
| VO2max (valeur Garmin issue du FIT, ou estimée et étiquetée « estimée ») | VALIDATED (D-011) |
| Allure max en EF, avec sa tendance (et indice de confiance) | VALIDATED (D-030) |
| Plus longue sortie (all time) | VALIDATED (D-001) — règle d'inclusion du tapis : OPEN (O-11) |
| Meilleurs temps sur 5 km et 10 km | VALIDATED (D-001, D-015) |
| Compte à rebours de la prochaine course cible | VALIDATED (D-022, D-037) |
| Dernière séance (lien vers sa page) | VALIDATED (D-001) |
| Icône Réglages en haut | VALIDATED (D-037) |

Illustration (aperçu de l'option validée en Q12, indicatif, pas une maquette) :
```
SEMAINE 48                42.3 / 45 km
L    M    M    J    V    S    D
8.0  —    10.2 —    5.8  —    18.3
▂▂        ▃▃        ▂         ▇▇▇
──────────────────────────────────────
VO2MAX est.     EF MAX
52.1            5:42 /km
5 K             10 K
19:48           41:12
PLUS LONGUE     32.4 km
──────────────────────────────────────
DIM. · SORTIE LONGUE
18.3 km  1:41:07  5:31 /km  142 bpm
──────────────────────────────────────
Accueil  Semaines  Stats  Records
```

### Semaines (page la plus importante)
| Élément | Statut |
|---|---|
| Liste de **toutes les semaines** depuis la première séance, **y compris à 0 km** | VALIDATED (D-032) |
| Regroupement **par mois** avec total mensuel | VALIDATED (D-032) |
| Liste **virtualisée** (TanStack Virtual) | VALIDATED (D-032, D-044) |
| Pour chaque semaine : numéro « S48 », total km, **barre empilée par type** (distance par type) | VALIDATED (D-001, D-014, D-032) |
| **Trait d'objectif** hebdomadaire sur la barre | VALIDATED (D-032) |
| **Badge « J-42 »** quand une course cible approche | VALIDATED (D-032) |
| Tap sur une semaine → **sheet de détail** | VALIDATED (D-001, D-038) |

### Sheet de détail d'une semaine
| Élément | Statut |
|---|---|
| Bottom sheet iOS : mi-hauteur (totaux + séances), pleine hauteur (tout le détail), glisser vers le bas pour fermer | VALIDATED (D-038) |
| Distance, D+, FC moyenne, allure/vitesse, temps | VALIDATED (D-001) |
| % du temps réellement couru en zone EF | VALIDATED (D-014) |
| Liste des séances de la semaine (tap → page séance) | VALIDATED (D-038) |
| Édition de l'objectif de la semaine | VALIDATED (D-022, D-044) |
| État dans l'URL : le bouton retour ferme le sheet | VALIDATED (D-038) |

### Page séance (fiche)
| Élément | Statut |
|---|---|
| Page plein écran poussée depuis le sheet, retour par glissement depuis le bord | VALIDATED (D-038) |
| Type de séance en chip, **changement en 1 tap** | VALIDATED (D-013, D-022) |
| **Raison** de la classification automatique | VALIDATED (plan, D-044) |
| Métriques de la séance | VALIDATED (principe) ; liste exacte non précisée dans le plan ; liste de la maquette (PROPOSED) : distance, durée, allure moyenne, FC moyenne et maximale, D+, cadence |
| **Carte du parcours** (MapLibre, chargée à la demande) | VALIDATED (D-022, D-044) ; maquette : tracé seul en attendant (O-31) |
| Profil allure, FC et altitude le long de la distance, lu au doigt | PROPOSED (maquette Séance) |
| Tours / splits | VALIDATED (D-022) |
| Répartition par zones FC | VALIDATED (D-022) |
| Attribution « Garmin Connect » : mention en texte « Source : Garmin Connect » en bas de page, sans logo, absente de la démo | VALIDATED (D-044, D-062) ; obligations exactes OPEN (O-21) |

### Stats
| Élément | Statut |
|---|---|
| Stats principales | VALIDATED (D-001) |
| Sélecteur de période : 4 sem / 12 sem / année / tout (contrôle segmenté) | VALIDATED (D-031) |
| Par type de séance : cadence moyenne (spm), allure moyenne, volume | VALIDATED (D-001, D-031) ; « nombre » et « km » : plan, D-044 |
| Moyennes **pondérées par le temps de course** | VALIDATED (D-031) |
| Mini-courbe de **tendance mensuelle** par type (sparklines) | VALIDATED (D-031) |

### Records & courses
| Élément | Statut |
|---|---|
| Records sur 5 km, 10 km, 20 km, semi-marathon, marathon (meilleur effort sur n'importe quelle portion) | VALIDATED (D-001, D-015) |
| Marqueur « en compétition » | VALIDATED (D-015) |
| Date, lien vers la séance, progression des records | VALIDATED (plan, D-044) |
| Prochaine course cible : J-x, objectif de temps, temps prédit (VDOT) | VALIDATED (D-022, D-037) |
| Courses passées avec leurs résultats | VALIDATED (D-037) |
| Sheet d'ajout / d'édition d'une course | VALIDATED (plan, D-044) |

### Réglages
| Élément | Statut |
|---|---|
| Clé Garmin : coller une clé, voir son expiration (jamais la clé elle-même), alerte d'expiration | VALIDATED (D-028) ; choix de la durée dans l'écran : plan, D-044 |
| Zones FC et limite EF (surcharge) | VALIDATED (D-029) |
| Objectif hebdomadaire par défaut | VALIDATED (D-022, D-037) |
| Déconnexion | VALIDATED (D-037) |
| Progression de l'import de l'historique | VALIDATED (D-041, D-044) |
| Gestion des passkeys | VALIDATED (plan, D-044) |
| Surcharge manuelle de la VO2max | VALIDATED (D-011) ; emplacement non précisé dans le plan (mutation `setVo2maxOverride` prévue) |
| Supprimer toutes les données (base, R2, KV) | VALIDATED (plan, D-044) |
| À propos / confidentialité | VALIDATED (plan, D-044) |

### Connexion (`/login`) et installation (`/setup`)
| Élément | Statut |
|---|---|
| Connexion par passkey (Face ID), mot de passe de secours | VALIDATED (D-023) |
| Bouton « Voir la démo » (accès sans compte) | VALIDATED (D-010, D-023) ; libellé : plan, D-044 |
| Inscription désactivée ; compte unique créé par script | VALIDATED (D-023) |
| Mécanisme : route `/setup?token=…` protégée par un secret, qui crée l'unique compte puis demande une passkey, et se désactive dès qu'un utilisateur existe | VALIDATED (plan, D-044) |

### Mode démo
| Élément | Statut |
|---|---|
| Données synthétiques déterministes (~18 mois), générées dans le navigateur, sans requête serveur | VALIDATED (D-010, D-026) |
| Toutes les fonctionnalités visibles | VALIDATED (D-010) |
| Base locale séparée (`runstat-demo`), moteur de sync désactivé, « Synchroniser » simule une nouvelle séance, bouton « Réinitialiser la démo » | VALIDATED (plan, D-044) |
| Réinitialisation nocturne | Mentionnée dans D-006 (SUPERSEDED) ; remplacée dans le plan par un bouton de réinitialisation (génération locale) |

### Bandeaux d'information (in-app)
VALIDATED (D-040) : clé Garmin qui expire ; import en cours ; séance classée automatiquement à vérifier.
VALIDATED (plan, D-044) : « hors-ligne / N modifications en attente » ; « Nouvelle version disponible » (mise à jour du service
worker) ; « clé invalide / expirée » après erreurs 401 répétées.

## Parcours utilisateurs

Chaque étape renvoie aux décisions concernées. Les étapes marquées (P) viennent du plan (VALIDATED depuis D-044).

### P1 — Mise en route (une seule fois)
1. Le propriétaire ouvre l'URL `/setup?token=…` (P), crée son compte unique, puis enregistre une **passkey Face ID** (D-023).
2. Il génère une **clé Garmin Personal** dans Garmin Connect web (durée au choix : O-02) et la **colle dans les Réglages** (D-028).
3. L'**import de tout l'historique** démarre en tâche de fond, des plus récentes aux plus anciennes, avec une barre de
   progression ; l'app est utilisable immédiatement (D-041).
4. Une **fiche guide l'ajout à l'écran d'accueil** (iOS n'a pas d'invite d'installation) (D-016 ; fiche P).

### P2 — Après une course
1. La montre se synchronise avec Garmin Connect.
2. Au plus tard **15 min** après, le cron détecte la nouvelle séance ; ou immédiatement si le propriétaire ouvre l'app ou
   tire l'écran vers le bas (D-019 ; anti-rebond de 60 s P).
3. La séance est importée (résumé, FIT archivé, métriques dérivées) et **classée automatiquement** (D-009, D-013).
4. Un bandeau signale la **séance classée automatiquement à vérifier** ; la correction se fait **en 1 tap** et prime
   toujours (D-013, D-040).

### P3 — Analyser son entraînement
1. **Semaines** : coup d'œil sur la répartition par type et l'objectif ; les coupures sont visibles (semaines à 0 km) (D-032).
2. Tap sur une semaine → **sheet** (totaux, % en EF, séances) (D-038).
3. Tap sur une séance → **page séance** (carte, tours, zones, type) ; retour par glissement (D-038).
4. **Stats** : choix de la période, comparaison des types, tendances mensuelles (D-031).

### P4 — Fixer ses objectifs
- Objectif **par défaut** dans les Réglages ; **surcharge** pour une semaine donnée depuis son sheet (D-022 ; emplacement P).

### P5 — Préparer une course
1. Ajout d'une course cible (date, distance, objectif de temps) depuis **Records & courses** (D-022, D-037).
2. **Compte à rebours** sur l'Accueil ; semaines numérotées **S-8…S-1** et badge **J-x** sur la page Semaines (D-022, D-032).
3. **Temps prédit** via le VDOT (D-022).
4. Le jour J, l'activité est **rattachée automatiquement** à la course (D-022 ; règle de rattachement P), puis apparaît
   dans les courses passées avec son résultat (D-037).

### P6 — Hors-ligne
- Toute l'app et tout l'historique restent consultables sans réseau ; les modifications (type, objectif, course…) sont
  appliquées localement, mises en file et **rejouées au retour du réseau** (D-018) ; un bandeau indique les modifications
  en attente (P).

### P7 — Renouveler la clé Garmin
1. Un **bandeau d'alerte** prévient de l'expiration prochaine (D-028, D-040) ; Garmin envoie aussi un email une semaine avant.
2. Le propriétaire génère une nouvelle clé et la colle dans les Réglages (D-028).
3. En cas de clé invalide ou expirée (erreurs 401 répétées), un bandeau l'indique (P).

### P8 — Visiteur de la démo (recruteur)
1. Ouvre le lien (souvent sur ordinateur ; aperçu OG sur LinkedIn) (D-017, D-024).
2. Clique « Voir la démo » : données synthétiques générées localement, sans compte (D-010).
3. Parcourt toutes les fonctionnalités dans la mise en page desktop (D-017) ; peut réinitialiser la démo (P).

### P9 — Supprimer ses données (VALIDATED, plan, D-044)
- Depuis les Réglages : suppression de toutes les données en base, dans R2 et dans KV.
