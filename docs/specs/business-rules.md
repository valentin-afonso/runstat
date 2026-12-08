# Spécifications fonctionnelles — règles métier et calculs

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Dernière mise à jour : 2026-11-30.
>
> Ce document décrit **ce que** l'app calcule et **selon quelles règles**. Le **principe** de chaque règle est VALIDATED
> (décision citée) ; les **paramètres et algorithmes précis** viennent du plan d'implémentation, VALIDATED depuis D-044
> (marqués « plan »). Les seuils chiffrés restent à calibrer sur données réelles quand c'est indiqué (H-xx).
> Implémentation prévue : fonctions TypeScript pures dans `src/domain/`, partagées entre le client, le serveur et le
> générateur de démo (plan, D-044).

## 1. Conventions générales — VALIDATED (D-021)

| Règle | Valeur |
|---|---|
| Langue de l'interface | Français ; textes centralisés pour une traduction future |
| Langue du code | Anglais (identifiants, routes, fichiers) |
| Allure | min/km (affichage principal) ; vitesse en km/h en secondaire |
| Unités | Métriques |
| Semaine | Du **lundi au dimanche**, dans **l'heure locale de l'activité** |
| Activités prises en compte | Course sur **route, trail, piste et tapis** (les autres sports sont ignorés) |
| Tapis | **Exclu des records** et **des calculs allure/FC** (allure max EF, régression) |
| Activités manuelles | **Exclues des records** (D-015) |

Détails (plan, D-044) : semaine identifiée par son lundi ISO calculé depuis `start_local` ; libellés « S48 » (numéro ISO) ;
temps stockés en UTC + heure locale + décalage en minutes.

## 2. Types de séance — VALIDATED (D-012)

Sept types, **un seul type par séance** :

| Type | Sens |
|---|---|
| **EF** | Endurance fondamentale |
| **Sortie longue** | Sortie nettement plus longue que l'habitude |
| **Fractionné** | VMA / intervalles |
| **Seuil / tempo** | Blocs longs à allure seuil |
| **Côtes** | Séance à fort dénivelé |
| **Course** | Compétition |
| **Récup** | Footing de récupération |

Chaque type a sa couleur (palette de 7 couleurs, D-020) et ses moyennes sur la page Stats (D-031). Les couleurs
suivent une échelle d'intensité partagée avec les zones FC (D-055) : voir
[ui-ux.md](../design/ui-ux.md#palette--validated-d-055-d-056-d-058).

## 3. Classification automatique — VALIDATED (D-013)

- Chaque séance reçoit un type par une **cascade de règles déterministes**. La première règle qui s'applique l'emporte.
- La **correction manuelle** est persistée et **prime toujours**.
- Ordre de la cascade (validé) :

| # | Règle | Résultat |
|---|---|---|
| 1 | Correction manuelle existante | Ce type |
| 2 | Type d'événement Garmin = course, **ou** course cible liée | Course |
| 3 | Séance structurée (étapes FIT) : répétitions courtes et rapides | Fractionné |
| 3 bis | Séance structurée : blocs longs à allure seuil | Seuil |
| 4 | Effet d'entraînement principal Garmin (s'il est exposé, H-01) : VO2max / anaérobie | Fractionné |
| 4 bis | Effet principal : tempo / seuil | Seuil |
| 4 ter | Effet principal : récupération | Récup |
| 5 | Mots-clés du titre : « VMA », « 10x400 », « fract… » | Fractionné |
| 5 bis | Mots-clés : « seuil », « tempo » | Seuil |
| 5 ter | Mots-clés : « côtes », « EF », « récup » | Le type correspondant |
| 6 | D+ ≥ **20 m/km** | Côtes |
| 7 | Distance ≥ **1,5 ×** la moyenne des **8 dernières semaines** | Sortie longue |
| 8 | ≥ **20 %** du temps en **Z4 ou plus** | Seuil |
| 9 | Sinon | EF |

- **Seuils** (lignes 6, 7, 8) : « indicatifs, ajustables » → HYPOTHESIS (H-16), à calibrer sur les données réelles.
- **Distinction EF / Récup** sans signal explicite : non définie → OPEN (O-12).
- Plan (D-044) : la fonction renvoie `{ type, reason }` ; la raison est affichée sur la page séance ; les seuils sont
  centralisés dans un objet de configuration.
- Ligne 7, « la moyenne des 8 dernières semaines » : comprise comme la **distance moyenne des séances** des 8 semaines
  précédentes, une moyenne hebdomadaire écartant toute sortie — lecture de Claude dans la maquette Séance (PROPOSED),
  à confirmer avec le calibrage des seuils (H-16, M3).

## 4. Semaines

### 4.1 Liste des semaines — VALIDATED (D-032)
- Série **continue** de la semaine de la première séance jusqu'à la semaine courante, **semaines vides incluses** (0 km).
- Regroupement par **mois**, avec **total mensuel**.
- Libellé « S48 » ; **badge « J-x »** quand une course cible approche ; **trait d'objectif** sur la barre.
- Une semaine à cheval sur deux mois est rangée dans le **mois de son jeudi**, celui qui contient la majorité de ses
  jours (règle d'ISO 8601 pour l'année) ; le total d'un mois est la somme de ses semaines — VALIDATED (D-064).

### 4.2 Barre hebdomadaire — VALIDATED (D-014)
- La barre est découpée par **type de séance**, chaque séance pesant **sa distance totale** dans la couleur de son type.
- L'**échauffement et le retour au calme** comptent dans le type de la séance (ex. un fractionné de 10 km compte 10 km de
  Fractionné).
- Exemple : 30 km d'EF + 10 km de fractionné → 75 % EF / 25 % Fractionné.

### 4.3 Détail d'une semaine — VALIDATED (D-001, D-014)
- Distance, D+, FC moyenne, allure/vitesse, temps ; liste des séances.
- **% du temps réellement couru en zone EF** : part du temps où la FC est sous la limite EF (§ 7), calculée sur la FC
  seconde par seconde.
- Plan (D-044) : FC et allure moyennes **pondérées par le temps** ; % en EF calculé depuis l'histogramme FC de chaque séance
  (secondes par bpm), ce qui permet de le recalculer instantanément si la limite EF change.

## 5. Objectifs hebdomadaires — VALIDATED (D-022)
- Un **objectif par défaut** (km/semaine) + une **surcharge** possible pour une semaine donnée.
- Affiché sous forme « 42,3 / 45 km » et par un trait sur la barre (D-032).
- Valeur par défaut initiale : OPEN (O-16).

## 6. Records — VALIDATED (D-015)
- Distances : **5 km, 10 km, 20 km, semi-marathon, marathon**.
- Record = **meilleur effort sur n'importe quelle portion** d'une activité (le 5 km le plus rapide peut être au milieu
  d'une sortie de 12 km), calculé sur les **données seconde par seconde du FIT**.
- **Marqueur « compétition »** quand le meilleur effort vient d'une séance de type Course.
- **Exclus** : tapis et activités manuelles.
- Plan (D-044) :
  - algorithme en fenêtre glissante à deux pointeurs sur la distance et le temps cumulés, avec interpolation à la
    frontière, en O(n) par distance ;
  - filtre anti-pics GPS (vitesse > 25 km/h ignorée) ;
  - calcul aussi du meilleur **1 km** (utilisé pour le VDOT, non affiché comme record) ;
  - date, lien vers la séance et progression historique des records.
- **Plus longue sortie (all time)** affichée sur l'Accueil : inclusion du tapis / des activités manuelles OPEN (O-11).

## 7. Limite EF — VALIDATED (D-029)
- Limite EF = **haut de la zone 2** des zones FC **configurées sur la montre**, importées via l'API (H-06).
- **Surchargeable** dans les Réglages (limite EF et zones FC).
- Utilisée par : l'allure max EF (§ 8), le % du temps en zone EF (§ 4.3), la classification (zones Z4+, § 3).
- Plan (D-044) : zones importées par le cron quotidien ; surcharge stockée séparément des zones importées.

## 8. Allure max en EF — VALIDATED (D-030)
Répond à la demande initiale « la vitesse max correspondant à mon EF (à voir comment la calculer) » (D-001).

- **Fenêtre** : les **6 dernières semaines** (42 jours).
- **Séances retenues** : EF et sorties longues, **tapis exclu**.
- **Segments retenus** : segments **stables d'au moins 3 min**, **après 10 min d'échauffement**, **corrigés du dénivelé**.
- **Calcul** : **régression robuste** vitesse = f(FC), **lue à la limite EF**, convertie en min/km.
- **Affichage** : avec un **indice de confiance** et sa **tendance** (progression aérobie).
- Plan (D-044) :
  - segments ≥ 180 s après 600 s, à faible variance d'allure et de FC ; pour chacun : FC moyenne, vitesse moyenne,
    pente moyenne, vitesse ajustée à la pente (coût énergétique de Minetti ; pentes > 3 % exclues) ;
  - régression de Theil-Sen ou de Huber (IRLS) ;
  - confiance selon le nombre de segments et la dispersion des résidus ; tendance par fenêtres glissantes mensuelles.

## 9. VO2max — VALIDATED (D-011)

### Règle d'affichage
1. **Surcharge manuelle** si elle existe (prime toujours).
2. Sinon, **VO2max Garmin extraite du FIT** si disponible (H-04).
3. Sinon, **VO2max estimée** par le VDOT de Jack Daniels sur les meilleures performances des **90 derniers jours**,
   **étiquetée « estimée »**.

Plan (D-044) : la valeur FIT n'est utilisée que si elle date de moins de **60 jours** ; extraction depuis le message FIT 140
(non documenté : `max_met × 3,5`).

### Formules VDOT (plan, D-044)
- v = vitesse en m/min, t = durée en minutes.
- VO2 = −4,60 + 0,182258·v + 0,000104·v²
- %VO2max = 0,8 + 0,1894393·e^(−0,012778·t) + 0,2989558·e^(−0,1932605·t)
- VDOT = VO2 / %VO2max ; valeur retenue = **maximum sur 90 jours** parmi les meilleurs efforts.
- Prédiction d'un temps de course : inversion de la formule par bissection.

## 10. Stats — VALIDATED (D-031)
- Période : **4 semaines, 12 semaines, année, tout**.
- Moyennes **pondérées par le temps de course** (une séance de 2 h pèse plus qu'une de 20 min).
- Par type : **cadence moyenne (spm)** et **allure moyenne** (D-001) ; **tendance mensuelle** (mini-courbe).
- Plan (D-044) : nombre de séances et km par type ; totaux de la période.
- Cadence : le FIT Garmin compte une jambe ; **pas/min = 2 × cadence FIT** (H-17, vérifiée le 2026-12-01).

## 11. Courses cibles — VALIDATED (D-022, D-037)
- Une course a : **nom** (plan), **date**, **distance**, **objectif de temps**, notes (plan).
- **Compte à rebours** sur l'Accueil ; semaines **S-8…S-1** avant le jour J ; badge **J-x** sur la page Semaines.
- **Temps prédit** via le VDOT (§ 9).
- **Rattachement automatique** de l'activité du jour J. Règle (plan, D-044) : même date locale, distance à ±10 %, séance de type
  Course de préférence.
- Une course rattachée force le type **Course** pour l'activité (cascade § 3, ligne 2).
- Les courses passées apparaissent avec leur résultat dans « Records & courses ».

## 12. Santé quotidienne — VALIDATED (D-039)
- Seule la **FC de repos quotidienne** est synchronisée (H-07), **sans écran dédié**.
- Usage : VO2max estimée, réserve cardiaque, indice de confiance des calculs.
- HRV, sommeil, Body Battery : hors v1.

## 13. Données, synchronisation et fraîcheur (vue fonctionnelle)

| Règle | Statut |
|---|---|
| Nouvelle séance détectée au plus tard 15 min après sa présence dans Garmin Connect ; immédiatement à l'ouverture de l'app ou au pull-to-refresh | VALIDATED (D-019) |
| Tout l'historique est importé au premier branchement de la clé, des plus récentes aux plus anciennes, avec progression | VALIDATED (D-041) |
| Le FIT original est archivé ; tout peut être recalculé sans redemander à Garmin | VALIDATED (D-009) |
| Une activité supprimée ou modifiée dans Garmin Connect est répercutée (réconciliation récente à chaque détection + réconciliation complète quotidienne à 03:30) | VALIDATED (plan, D-044) |
| Conflits d'écriture : last-write-wins | VALIDATED (plan, D-044) |
| Les données saisies par le propriétaire (correction de type, notes, objectifs, courses, surcharges) sont stockées à part des données importées, pour éviter tout conflit avec l'ingestion | VALIDATED (plan, D-044) |

## 14. Confidentialité et sécurité (vue fonctionnelle)

| Règle | Statut |
|---|---|
| La démo n'affiche **jamais** de vraies données | VALIDATED (D-010) |
| La clé Garmin est chiffrée ; elle n'est **jamais** réaffichée (seule son expiration l'est) | VALIDATED (D-028, D-044) |
| La clé Garmin n'est **jamais** envoyée au client (table exclue de la sync) | VALIDATED (plan, D-044) |
| L'identité de l'utilisateur côté serveur vient **toujours** de la session | VALIDATED (plan, D-044) |
| Suppression complète des données à la demande | VALIDATED (plan, D-044) |
