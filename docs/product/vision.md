# Vision produit — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Décisions détaillées : [decision-log.md](../decisions/decision-log.md).
> Dernière mise à jour : 2026-11-30.

## En une phrase

**runstat** (nom de travail, O-15) est une **PWA mobile-first pour iPhone** qui récupère les séances de course à pied du
propriétaire depuis **Garmin Connect** et les analyse (semaines, types de séance, records, forme aérobie), avec une
**sensation d'app native**, une **identité visuelle distinctive**, un fonctionnement **hors-ligne complet**, un coût de
**0 €**, et une **démo publique à données synthétiques** pour le portfolio du propriétaire.

## Le besoin

Le propriétaire court avec une montre **Garmin Forerunner 255** (GPS + FC) [VALIDATED, D-007] et veut suivre et analyser
ses séances mieux que ne le permettent les apps existantes, autour d'une idée centrale : **la page Semaines**, où chaque
semaine est une barre colorée qui montre la répartition des types de séance [VALIDATED, D-001].

Il veut aussi que ce projet serve de **vitrine de développeur fullstack** : code public, démo accessible sans compte,
architecture soignée [VALIDATED, D-002, D-033].

## Utilisateurs

| Utilisateur | Accès | Statut |
|---|---|---|
| **Le propriétaire** (unique utilisateur réel) | Compte unique, passkey Face ID + mot de passe de secours, inscription désactivée | VALIDATED (D-008, D-023) |
| **Visiteurs de la démo** (recruteurs, souvent sur ordinateur) | Sans compte, données synthétiques générées dans le navigateur | VALIDATED (D-010, D-017) |
| Amis du propriétaire | **Hors v1** : les conditions Garmin Personal interdisent de partager la clé et d'agréger d'autres utilisateurs | SUPERSEDED (D-006 → D-008) ; voie future OPEN (O-05) |

## Objectifs

1. **Suivre et analyser** les séances : volume hebdomadaire par type, records, VO2max, allure max en endurance
   fondamentale (EF), tendances [VALIDATED, D-001].
2. **Sensation native sur iPhone** : navigation, gestes, lancement instantané, hors-ligne [VALIDATED, D-001, D-016, D-018].
3. **Zéro look générique (« AI slop »)** : identité « instrument de mesure » validée sur maquettes avant le code
   [VALIDATED, D-001, D-020, D-036].
4. **0 € de coût d'exploitation** : free tiers Cloudflare + Neon uniquement [VALIDATED, D-002, D-027].
5. **Application optimisée, rapide et sécurisée** [VALIDATED, D-002].
6. **Valeur portfolio** : repo public, CI/CD, démo crédible et consultable sur desktop [VALIDATED, D-010, D-017, D-033].

## Principes produit

| Principe | Statut | Origine |
|---|---|---|
| **Mobile-first, iPhone d'abord** (Safari standalone), mais vraie mise en page desktop pour la démo | VALIDATED | D-001, D-016, D-017 |
| **Local-first** : toutes les lectures se font sur le téléphone, hors-ligne compris ; le serveur ingère, stocke et synchronise | VALIDATED | D-018, D-026 |
| **Les données appartiennent au propriétaire** : FIT originaux archivés, tout est recalculable | VALIDATED | D-009 |
| **Le propriétaire a toujours le dernier mot** : la correction manuelle prime sur la classification automatique ; surcharges possibles (limite EF, VO2max, zones FC) | VALIDATED | D-011, D-013, D-029 |
| **Honnêteté des métriques** : une valeur estimée est étiquetée « estimée » ; l'allure max EF est affichée avec un indice de confiance | VALIDATED | D-011, D-030 |
| **Expliquer la classification** : la raison du type attribué est affichée sur la page séance | VALIDATED (plan) | D-044 |
| **La démo n'expose jamais de vraies données** | VALIDATED | D-010 |

## Périmètre v1

Détail des écrans et parcours : [features.md](features.md). Règles de calcul : [business-rules.md](../specs/business-rules.md).

| Élément | Statut | Décision |
|---|---|---|
| Accueil (semaine en cours, VO2max, allure max EF, plus longue sortie, meilleurs 5 et 10 km, compte à rebours course, dernière séance) | VALIDATED | D-001, D-011, D-030, D-037 |
| Semaines (page principale) + sheet de détail | VALIDATED | D-001, D-014, D-032, D-038 |
| Page séance (fiche) avec carte, tours, zones FC, correction du type | VALIDATED | D-022, D-038 |
| Stats (période au choix, moyennes par type, tendances) | VALIDATED | D-031 |
| Records & courses (records par distance, courses cibles passées et à venir) | VALIDATED | D-015, D-022, D-037 |
| Objectif hebdomadaire (défaut + surcharge par semaine) | VALIDATED | D-022 |
| Réglages (clé Garmin, zones FC / limite EF, objectif, déconnexion) | VALIDATED | D-028, D-029, D-037 |
| Démo publique synthétique | VALIDATED | D-010 |
| Hors-ligne complet + file d'écritures | VALIDATED | D-018 |
| Bandeaux d'information in-app | VALIDATED | D-040 |

## Hors périmètre v1

| Élément | Statut | Note |
|---|---|---|
| Amis / multi-utilisateur | REJECTED pour la v1 | O-05 pour la suite |
| Notifications push | REJECTED pour la v1 | « v2 » mentionné, non priorisé (O-19) |
| Widget santé (HRV, sommeil, Body Battery) | REJECTED pour la v1 | Seule la FC de repos est synchronisée (D-039) |
| Thème clair | REJECTED pour la v1 | Tokens prêts (D-035) |
| Interface multilingue | REJECTED pour la v1 | Textes centralisés (D-021) |
| Strava comme source | REJECTED | Possible plus tard via `DataSource` (D-008), avec les règles Strava |
| Envoi de séances ou de parcours vers la montre | Impossible avec le palier Personal (lecture seule, pas de Training/Courses API) | Fait, pas une décision |
| Coach IA | Non discuté pour Garmin | Était interdit par la Policy Strava ; aucune clause IA identifiée côté Garmin Personal (source tierce) |

## Évolution de la vision pendant la session du 2026-11-30

La vision a changé sur deux points structurants. Les deux changements sont tracés dans le journal des décisions :

1. **Strava → Garmin** (D-003 → D-004) : la demande initiale reposait sur Strava. La recherche a montré qu'une app API
   Strava exige désormais un abonnement et que sa Policy 2026 limite fortement la conservation et l'affichage. Le
   propriétaire a demandé d'utiliser Garmin Connect si un palier gratuit existait, ce qui est le cas (palier Personal).
2. **« Moi + quelques amis » → « moi seul + démo »** (D-002/D-006 → D-008) : la clé Garmin Personal est strictement
   personnelle et non partageable.

Une tension reste à clarifier : le propriétaire parle désormais de « projet SaaS », alors que le périmètre décidé est
personnel et non commercial (C-06, O-04).
