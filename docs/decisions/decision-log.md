# Journal des décisions — runstat

> Source canonique des décisions du projet. Les autres documents renvoient ici par identifiant (`D-xxx`).
> Légende des statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts).
> Questions ouvertes, hypothèses et contradictions : voir [open-questions.md](../open-questions.md).

## Règles de tenue du journal

- Une décision n'est **VALIDATED** que si le propriétaire l'a choisie ou formulée explicitement. Une recommandation de Claude
  acceptée par une sélection explicite est VALIDATED ; une recommandation non soumise au vote reste **PROPOSED**.
- Une décision remplacée n'est jamais effacée : elle passe en **SUPERSEDED** avec un renvoi vers la décision qui la remplace.
- Chaque entrée indique son **origine** (message d'ouverture, question `Qn` de la session de grilling, plan final, ou
  session de consolidation).
- Les numéros `Qn` sont ceux de la session de grilling du 2026-11-30 (voir
  [history/2026-11-30-grilling-session.md](../history/2026-11-30-grilling-session.md)). Ils ne sont pas chronologiques
  (Q15–Q17 ont été posées pendant le round 1).

## Vue d'ensemble

| ID | Sujet | Statut | Origine |
|---|---|---|---|
| D-001 | Exigences produit initiales | VALIDATED | Message d'ouverture |
| D-002 | Contraintes initiales (usage, coûts, portfolio) | VALIDATED (partie « amis » SUPERSEDED par D-008) | Message d'ouverture |
| D-003 | Stack envisagée | VALIDATED (partie « Strava API » SUPERSEDED par D-004) | Message d'ouverture |
| D-004 | Source de données : API Garmin Connect « Personal » | VALIDATED | Q1 |
| D-005 | Stockage : cache ≤ 7 j + dérivés (contexte Strava) | SUPERSEDED par D-009 | Q2 |
| D-006 | Accès : propriétaire + amis + démo | SUPERSEDED par D-008 | Q3 |
| D-007 | Matériel : montre GPS + FC (Garmin Forerunner 255) | VALIDATED | Q4 |
| D-008 | Accès : propriétaire seul + démo, interface `DataSource` | VALIDATED | Q3 révisée |
| D-009 | Stockage : tout persister (FIT dans R2 + Postgres) | VALIDATED | Q2 révisée |
| D-010 | Démo : données synthétiques | VALIDATED | Q15 |
| D-011 | VO2max : depuis le FIT, sinon estimation VDOT | VALIDATED | Q16 |
| D-012 | Types de séance : 7 types | VALIDATED | Q5 |
| D-013 | Classification : automatique + correction en 1 tap | VALIDATED | Q6 |
| D-014 | Barre hebdomadaire : distance par type | VALIDATED | Q7 |
| D-015 | Records : meilleur effort sur n'importe quelle portion | VALIDATED | Q8 |
| D-016 | Téléphone cible : iPhone | VALIDATED | Q9 |
| D-017 | Desktop : vraie mise en page desktop | VALIDATED | Q17 |
| D-018 | Hors-ligne : lecture complète + file d'écritures | VALIDATED | Q10 |
| D-019 | Fraîcheur : cron 15 min + sync à l'ouverture | VALIDATED | Q11 |
| D-020 | Identité visuelle : « instrument de mesure » | VALIDATED ; clause « pas par cartes » SUPERSEDED par D-061 | Q12 |
| D-021 | Conventions (langue, unités, semaine, activités) | VALIDATED | Q13 |
| D-022 | Périmètre v1 | VALIDATED | Q14 |
| D-023 | Authentification : Better Auth + passkey | VALIDATED | Q18 |
| D-024 | Rendu : TanStack Start en SPA mode | VALIDATED | Q19 |
| D-025 | Base : Neon + garde KV | VALIDATED | Q20 |
| D-026 | Données client : réplique locale (IndexedDB/Dexie) | VALIDATED | Q21 |
| D-027 | Budget : 0 € strict | VALIDATED | Q22 |
| D-028 | Clé Garmin : chiffrée en base + écran Réglages | VALIDATED | Q23 |
| D-029 | Limite EF : haut de la zone 2 Garmin | VALIDATED | Q24 |
| D-030 | Allure max EF : régression allure ↔ FC | VALIDATED | Q25 |
| D-031 | Page Stats : période au choix + tendances | VALIDATED | Q26 |
| D-032 | Page Semaines : semaines vides visibles | VALIDATED | Q27 |
| D-033 | Repo public + CI + CD | VALIDATED | Q28 |
| D-034 | Domaine : sous-domaine d'un domaine personnel | VALIDATED | Q29 |
| D-035 | Thème : sombre uniquement | VALIDATED | Q30 |
| D-036 | Maquettes validées avant le code des écrans | VALIDATED | Q31 |
| D-037 | Navigation : 4 onglets, « Records & courses » | VALIDATED | Q32 |
| D-038 | Interaction : sheet semaine → page séance | VALIDATED | Q33 |
| D-039 | Santé Garmin : FC de repos seulement | VALIDATED | Q34 |
| D-040 | Notifications : bandeaux in-app uniquement en v1 | VALIDATED | Q35 |
| D-041 | Import de l'historique complet en tâche de fond | VALIDATED | Q36 |
| D-042 | Composants : primitives headless + composants maison | VALIDATED (précisée par D-044 : Base UI, sheet maison) | Q37 |
| D-043 | Plan d'implémentation : « oui », mais aucune implémentation pour le moment | VALIDATED (aucune implémentation) ; clause « plan PROPOSED » SUPERSEDED par D-044 ; levée pour M0 par D-045 | Fin de session |
| D-044 | Plan détaillé et choix par défaut validés | VALIDATED ; gestes précisés par D-063 (retour par glissement natif) | Session de consolidation |
| D-045 | Démarrage de l'implémentation : jalon M0 | VALIDATED | Session d'implémentation M0 |
| D-046 | Mises à jour de dépendances : Dependabot | VALIDATED | Session d'implémentation M0 |
| D-047 | Décodage FIT : optimiser le décodeur puis remesurer | VALIDATED | O-26 (2026-12-01) |
| D-048 | Décodage FIT sur le client (repli de D-027 appliqué) | VALIDATED | O-27 (2026-12-01) |
| D-049 | Clé Garmin : validité de 365 jours | VALIDATED | O-02 (2026-12-01) |
| D-050 | Choix d'implémentation de M0 validés ; FIT archivé en ZIP | VALIDATED | O-24 (2026-12-01) |
| D-051 | Déploiement uniquement par la CI GitHub ; Workers Builds déconnecté | VALIDATED | Session M0 (2026-12-01) |
| D-052 | Clôture du jalon M0 ; vérifications iPhone de la plateforme reportées | VALIDATED | Session M0 (2026-12-01) |
| D-053 | Démarrage du jalon M1 (design), en commençant par les polices | VALIDATED | Session M1 (2026-12-07) |
| D-054 | Polices : famille Barlow seule (texte en Barlow, chiffres en Barlow Semi Condensed) | VALIDATED | O-08 (2026-12-07) |
| D-055 | Couleurs des types : échelle d'intensité, partagée avec les zones FC | VALIDATED | Session M1 (2026-12-07) |
| D-056 | Accent magenta et règles d'usage des couleurs | VALIDATED ; valeur `oklch(0.70 0.25 340)` SUPERSEDED par D-058 | Session M1 (2026-12-07) |
| D-057 | Page de design system dans l'app, route `/design` | VALIDATED | Session M1 (2026-12-07) |
| D-058 | Accent décalé de 340° à 343° (`#ff46c6`) | VALIDATED (remplace la valeur de l'accent de D-056) | O-28 (2026-12-07) |
| D-059 | Contenu de la page `/design` validé sur l'iPhone | VALIDATED | Session M1 (2026-12-07) |
| D-060 | Maquettes : routes `/mockups/*` de l'app, sur données fictives figées | VALIDATED | Session M1 (2026-12-07) |
| D-061 | Traitement hybride : filets pour les lectures, cartes pour ce qui s'ouvre | VALIDATED (remplace en partie D-020) | O-29 (2026-12-08) |
| D-062 | Attribution Garmin : mention en texte sur la page Séance, hors démo | VALIDATED | O-03 (2026-12-08) |
| D-063 | Gestes : natifs là où iOS les fournit, faits maison ailleurs | VALIDATED (précise D-044) | O-30 (2026-12-08) |
| D-064 | Semaine à cheval sur deux mois : rangée dans le mois de son jeudi | VALIDATED | O-22 (2026-12-08) |
| D-065 | Maquette Semaines + sheet validée ; maquette Séance lancée | VALIDATED | Session M1 (2026-12-08) |

---

## Décisions fondatrices (message d'ouverture du propriétaire)

### D-001 — Exigences produit initiales
- **Statut** : VALIDATED (formulées par le propriétaire, 2026-11-30).
- **Contexte** : demande d'ouverture de la session, avant tout échange avec Claude.
- **Contenu** :
  - PWA pour suivre et analyser ses séances de course à pied, **mobile-first**, avec une sensation et un design
    **aussi proches que possible d'une app native**. **Éviter impérativement tout design « AI slop »**.
  - **Accueil** : distance de chaque jour de la semaine en cours et total de la semaine ; VO2max ; plus longue distance
    (all time) ; meilleur temps sur 5 km ; meilleur temps sur 10 km ; « pourquoi pas » la vitesse max correspondant à
    l'EF (« à voir comment la calculer ») ; dernière activité.
  - **Semaines** (« page la plus importante ») : liste de toutes les semaines avec leur total de km ; chaque semaine est
    une barre divisée en couleurs, une par type de séance (fractionné, sortie longue, côtes…), proportionnelle à la part
    de la semaine (ex. 80 % en EF → 80 % de la barre) ; clic sur une semaine → détail ; objectif de km par semaine.
  - **Détail d'une semaine** (page ou drawer) : distance, dénivelé, FC moyenne, vitesse, temps.
  - **Stats** : reprend les stats principales ; pour chaque type de séance, cadence moyenne (spm) et vitesse moyenne.
  - **Best time** : records sur 5 km, 10 km, 20 km, semi-marathon, marathon.
  - **Autre** : possibilité d'ajouter un événement (une course) « s'il y a un intérêt ».
- **Conséquences** : base des décisions D-011 à D-022 et D-029 à D-038.

### D-002 — Contraintes initiales
- **Statut** : VALIDATED, sauf l'usage « avec quelques amis », **SUPERSEDED** par D-008.
- **Contenu** :
  - Utilisation par le propriétaire « et quelques amis » → remplacé par D-008 (propriétaire seul + démo).
  - Utiliser les **free tiers** de Cloudflare et de Neon → confirmé et durci par D-027 (0 € strict).
  - Ajouter l'app au **portfolio de développeur fullstack**, « pourquoi pas » avec un **compte démo / sandbox** → D-010.
  - Objectif affiché : une application **optimisée, rapide et sécurisée**.
  - Méthode : challenger le projet **avant** toute implémentation (« Ne développe rien pour le moment »).

### D-003 — Stack envisagée
- **Statut** : VALIDATED pour TanStack Start + TypeScript, Drizzle ORM, Tailwind CSS, Cloudflare et pnpm (choix du
  propriétaire, ouverts au challenge, non remis en cause). Neon : confirmé par D-025. **Strava API : SUPERSEDED par D-004.**
- **Contenu** : TanStack Start (TypeScript), Neon, Drizzle ORM, Tailwind CSS, Cloudflare, Strava API, pnpm.
  Le propriétaire utilise habituellement Better Auth et demandait s'il restait nécessaire avec Strava → tranché par D-023.
- **Conséquences** : le scaffold existant est conservé comme base (voir [architecture/overview.md](../architecture/overview.md#état-actuel-du-code)).

---

## Round 1 — Produit et fondations

### D-004 — Source de données : API Garmin Connect « Personal » (remplace Strava)
- **Statut** : VALIDATED (Q1). Réponse libre du propriétaire, aucune des options proposées n'ayant été retenue telle quelle :
  « Je possède une Garmin Forerunner 255 et donc Garmin Connect, utilise cette API si celle-ci est accessible avec un
  free-tier. » La condition (« accessible avec un free-tier ») a été vérifiée ensuite : le palier Personal est gratuit et
  sans validation.
- **Contexte** : la recherche documentaire (2026-11-30) a montré que créer une app API Strava exige désormais un
  **abonnement Strava payant**, et que la Policy API Strava en vigueur depuis le 2026-06-01 est restrictive (voir
  [research/external-facts.md](../research/external-facts.md#strava-écarté-d-004)).
- **Problème** : trouver une source de données gratuite, exploitable et conforme.
- **Alternatives étudiées** :
  - Strava API avec abonnement → **REJECTED** (coût, cache limité à 7 jours, affichage au seul propriétaire des données,
    interdiction de l'IA, purges obligatoires).
  - Import manuel de fichiers FIT/GPX ou de l'export Strava → non retenu comme source principale (manuel). Gardé comme
    piste future via `DataSource` (D-008).
  - Intervals.icu comme intermédiaire → **REJECTED** par analyse de Claude, entériné par la validation du plan (D-044) : son API n'expose pas les
    données Strava, et l'accès aux données Garmin via son API était annoncé comme menacé (octobre 2026).
- **Décision** : utiliser l'**API Garmin Connect, palier « Personal »** (lancé en octobre 2026).
- **Raisons** : gratuite, clé en libre-service sans validation, accès aux activités (résumés + FIT original), à la santé
  quotidienne et aux zones FC du propriétaire ; il s'agit de ses propres données (pas de règle de cache type Strava).
- **Conséquences** :
  - Pull uniquement (pas de webhook) → D-019.
  - Clé strictement personnelle, « not intended for commercial applications serving multiple end users » → D-008.
  - Pas de VO2max exposée par l'API → D-011.
  - Plus de fournisseur OAuth pour la connexion → D-023.
  - Quotas non publiés et API récente → rythme prudent et spikes en M0 (voir [planning/roadmap.md](../planning/roadmap.md)).
  - Réévaluation de D-005 et D-006 (remplacées par D-009 et D-008).

### D-005 — Stockage : cache ≤ 7 jours + métriques dérivées (contexte Strava)
- **Statut** : **SUPERSEDED par D-009** (validée en Q2, puis remplacée après le passage à Garmin).
- **Contexte** : posée quand Strava était encore la source. La Policy Strava §6.2 interdit de garder les données Strava
  en cache plus de 7 jours.
- **Décision d'alors** : résumés d'activités resynchronisés en continu (jamais plus vieux que 7 jours), streams bruts
  jamais stockés, métriques propres extraites à l'import, données saisies par l'utilisateur persistées.
- **Alternative écartée à l'époque** : tout persister (contraire à une lecture stricte du §6.2).
- **Raison du remplacement** : avec Garmin, ce sont les données du propriétaire ; la règle Strava des 7 jours ne s'applique
  plus. La Q2 a été reposée (Q2 révisée → D-009).

### D-006 — Accès : propriétaire + amis + démo
- **Statut** : **SUPERSEDED par D-008** (validée en Q3, puis remplacée).
- **Décision d'alors** : schéma multi-utilisateur dès le départ, palier Strava « 10 athlètes », accès sur liste blanche,
  chacun ne voit que ses données ; démo synthétique.
- **Raison du remplacement** : la clé Garmin Personal est strictement personnelle (« may not be … disclosed, or shared
  with any third party ») ; les amis ne peuvent pas brancher leur propre clé sur l'app.

### D-007 — Matériel : montre GPS avec fréquence cardiaque
- **Statut** : VALIDATED (Q4 : « Montre GPS + FC » ; modèle précisé en Q1 : Garmin Forerunner 255).
- **Conséquences** : la FC est disponible sur la plupart des sorties, ce qui rend possibles les calculs fondés sur la FC
  (limite EF D-029, allure max EF D-030, % du temps en zone EF D-014, classification D-013).

### D-008 — Accès : propriétaire seul + démo, derrière une interface `DataSource`
- **Statut** : VALIDATED (Q3 révisée, option recommandée par Claude et choisie explicitement).
- **Contexte** : D-004 rend impossible le partage avec des amis via Garmin Personal.
- **Alternatives étudiées** :
  - Amis via import FIT (chacun dépose ses fichiers) → REJECTED pour la v1 (manuel à chaque séance).
  - Amis via Strava (abonnement Strava du propriétaire, règles Strava pour les données des amis, deux pipelines) → REJECTED.
- **Décision** : app **mono-propriétaire** en v1 + **démo publique** sans compte. L'import passe par une interface
  « source de données » (`DataSource`), Garmin aujourd'hui, pour que l'ajout futur d'un import FIT ou de Strava ne touche
  pas au reste de l'app.
- **Conséquences** : pas de gestion d'invitations ; inscription désactivée (D-023) ; conflits de sync en last-write-wins
  (suffisant en mono-utilisateur, plan, D-044).

### D-009 — Stockage : tout persister (FIT original dans R2 + base Postgres)
- **Statut** : VALIDATED (Q2 révisée, option recommandée et choisie). Remplace D-005.
- **Problème** : que conserver, sachant que les quotas Garmin ne sont pas publiés et que les règles de calcul évolueront.
- **Alternatives étudiées** : base seulement, sans archive FIT (un recalcul complet impose de tout retélécharger) ;
  dérivés seulement (contrainte inutile hors Strava).
- **Décision** : le **fichier FIT original** de chaque séance est archivé dans **Cloudflare R2** (10 Go gratuits,
  ~100–300 Ko par séance) ; résumés, tours, métriques dérivées et santé quotidienne en **Postgres**.
- **Raisons** : tout est recalculable (nouvelles règles de classification, zones FC modifiées) sans re-solliciter Garmin ;
  les données survivent à une éventuelle fermeture de l'API.

### D-010 — Démo : données synthétiques
- **Statut** : VALIDATED (Q15, option recommandée et choisie).
- **Alternatives étudiées** : copie figée des vraies données (expose publiquement la FC) ; miroir en lecture seule des vraies
  données (exposition permanente de la FC, des horaires et des habitudes) → REJECTED.
- **Décision** : générateur **déterministe** d'environ 18 mois réalistes (bloc de préparation semi, records, courses, une
  coupure blessure…), toutes les fonctionnalités visibles, aucune donnée personnelle exposée. Le générateur est lui-même
  une pièce de portfolio.
- **Conséquences** : avec D-026, la démo est générée **dans le navigateur, sans requête serveur** ; le générateur sert aussi
  de fixtures de test (plan, D-044).

### D-011 — VO2max : depuis le FIT si possible, sinon estimation VDOT
- **Statut** : VALIDATED (Q16, option recommandée et choisie). La présence de la VO2max dans le FIT est une **hypothèse**
  (H-04).
- **Contexte** : l'API Garmin Personal n'expose ni VO2max, ni prédicteur de course, ni seuil lactique (test tiers).
- **Alternatives étudiées** : saisie manuelle uniquement ; estimation uniquement → REJECTED.
- **Décision** : tenter d'extraire la VO2max Garmin du FIT (vérification en spike) ; à défaut, VO2max **estimée** par la
  méthode VDOT de Jack Daniels à partir des meilleures performances des **90 derniers jours**, **étiquetée « estimée »**,
  avec **surcharge manuelle** possible.
- **Conséquences** : règles détaillées dans [specs/business-rules.md](../specs/business-rules.md#9-vo2max--validated-d-011).

### D-012 — Types de séance : 7 types
- **Statut** : VALIDATED (Q5, option recommandée et choisie).
- **Alternatives étudiées** : 4 types simplifiés (Facile, Sortie longue, Qualité, Course) ; types personnalisables (nom +
  couleur) → REJECTED (stats moins fines / classification et palette plus complexes).
- **Décision** : **EF** (endurance fondamentale), **Sortie longue**, **Fractionné** (VMA / intervalles), **Seuil / tempo**,
  **Côtes**, **Course** (compétition), **Récup**. **Une séance = un seul type.**
- **Conséquences** : 7 couleurs dans la palette (D-020) ; moyennes par type sur la page Stats (D-031).

### D-013 — Classification : automatique + correction en 1 tap
- **Statut** : VALIDATED (Q6, option recommandée et choisie). Les **seuils** de la cascade sont « indicatifs,
  ajustables » (H-16).
- **Problème** : Garmin ne fournit pas de type EF / fractionné / côtes.
- **Alternatives étudiées** : convention de titre (préfixe saisi dans Garmin Connect, demande de la discipline) ; manuel
  uniquement (non tagué = EF) → REJECTED.
- **Décision** : cascade de **règles déterministes** sur les signaux Garmin, et **correction manuelle persistée qui prime
  toujours**. Ordre validé (aperçu de l'option) :
  1. correction manuelle → ce type ;
  2. type d'événement Garmin = course, ou course cible liée → Course ;
  3. séance structurée (étapes FIT) : répétitions courtes et rapides → Fractionné ; blocs longs à allure seuil → Seuil ;
  4. effet d'entraînement principal Garmin (s'il est exposé) : VO2max / anaérobie → Fractionné ; tempo / seuil → Seuil ;
     récupération → Récup ;
  5. mots-clés du titre (VMA, 10x400, fract… → Fractionné ; seuil, tempo → Seuil ; côtes / EF / récup → idem) ;
  6. D+ ≥ 20 m/km → Côtes ;
  7. distance ≥ 1,5 × la moyenne des 8 dernières semaines → Sortie longue ;
  8. ≥ 20 % du temps en Z4+ → Seuil ;
  9. sinon → EF.
- **Conséquences** : la raison de la classification est affichée sur la page séance (plan, D-044) ; bandeau
  « séance classée automatiquement à vérifier » (D-040).

### D-014 — Barre hebdomadaire : distance par type
- **Statut** : VALIDATED (Q7, option recommandée et choisie).
- **Alternatives étudiées** : intensité réelle (chaque km coloré selon sa zone FC — perd la structure des séances) ;
  les deux avec bascule (double le design et le calcul) → REJECTED.
- **Décision** : chaque séance pèse **sa distance** dans la couleur **de son type** (ex. 30 km d'EF + 10 km de fractionné
  = 75 % / 25 %, **échauffement compris dans le fractionné**). Le **détail de semaine** affiche en plus le **% du temps
  réellement couru en zone EF**, calculé sur la FC.

### D-015 — Records : meilleur effort sur n'importe quelle portion
- **Statut** : VALIDATED (Q8, option recommandée et choisie).
- **Alternatives étudiées** : compétitions uniquement (peu de points) ; les deux séparés (entraînement / compétition) → REJECTED.
- **Décision** : le 5 km le plus rapide **même au milieu d'une sortie plus longue**, calculé sur les données seconde par
  seconde du FIT ; un **marqueur** signale quand c'était en compétition ; **tapis et activités manuelles exclus**
  (distance non fiable). Distances : 5 km, 10 km, 20 km, semi-marathon, marathon (D-001).

### D-016 — Téléphone cible : iPhone
- **Statut** : VALIDATED (Q9, réponse factuelle, sans recommandation de Claude).
- **Conséquences** : cible n°1 = **Safari iOS en mode standalone** (écran d'accueil). Contraintes : pas de synchronisation
  en arrière-plan, pas d'invite d'installation, notifications push seulement une fois l'app ajoutée à l'écran d'accueil.
  Safe areas, gestes, barre d'état, guide d'ajout manuel à l'écran d'accueil.

### D-017 — Desktop : vraie mise en page desktop
- **Statut** : VALIDATED (Q17, option recommandée et choisie).
- **Contexte** : la démo sera souvent ouverte par des recruteurs sur ordinateur.
- **Alternatives étudiées** : cadre de téléphone centré (fait « maquette ») ; mobile uniquement + QR code → REJECTED.
- **Décision** : mobile-first, mais sur grand écran : **navigation latérale**, **grille 2–3 colonnes**, le drawer de semaine
  devient un **panneau latéral**.

### D-018 — Hors-ligne : lecture complète + file d'écritures
- **Statut** : VALIDATED (Q10, option recommandée et choisie).
- **Alternatives étudiées** : dernières vues seulement (trous hors-ligne) ; installable sans offline → REJECTED.
- **Décision** : l'app s'ouvre instantanément depuis le cache (shell + données en IndexedDB) ; **tout l'historique est
  consultable sans réseau** ; les modifications (type de séance, objectif…) sont **mises en file** et **rejouées au retour
  du réseau** (iOS ne sait pas les envoyer en arrière-plan).

### D-019 — Fraîcheur des données : cron 15 min + sync à l'ouverture
- **Statut** : VALIDATED (Q11, option recommandée et choisie).
- **Contexte** : Garmin Personal est en pull uniquement.
- **Alternatives étudiées** : à l'ouverture seulement ; bouton manuel uniquement → REJECTED.
- **Décision** : une **tâche planifiée toutes les 15 minutes** (~100 appels/jour, sobre car quotas non publiés) ; l'app
  synchronise aussi **à l'ouverture** et au **pull-to-refresh**. Délai typique : quelques minutes après la synchro
  montre → Garmin Connect (H-20).
- **Conséquences** : risque de réveiller Neon toutes les 15 min → D-025 (garde KV).

### D-020 — Identité visuelle : « instrument de mesure »
- **Statut** : VALIDATED (Q12, option recommandée et choisie).
- **Alternatives étudiées** : iOS système sobre (peu distinctif pour un portfolio) ; éditorial sportif (typo display, clair
  par défaut) → REJECTED.
- **Décision** : **sombre par défaut (noir OLED)**, **chiffres en police tabulaire**, **une seule couleur d'accent + la
  palette des 7 types**, hiérarchie par la **typographie et des filets fins** plutôt que par cartes, ombres et dégradés.
  Inspiration : cadrans de montre GPS, instruments de bord.
- **Note** : la question présentait comme acquis les codes d'interaction iOS (tab bar en bas, sheets avec poignée, grands
  titres, safe areas, inertie de scroll) et l'abandon du thème du template (dégradés radiaux, verre dépoli,
  Fraunces/Manrope). Ces deux points n'ont pas fait l'objet d'un vote séparé ; ils découlent de l'exigence « app native,
  zéro AI slop » de D-001 et n'ont pas été contestés. Ils figurent pour l'essentiel dans le plan validé par D-044 et
  sont donc VALIDATED.
- **Conséquences** : D-035 (sombre uniquement), D-036 (maquettes d'abord), D-042 (composants).
- **SUPERSEDED (en partie, 2026-12-08)** : la clause « pas par cartes » est remplacée par D-061 (cartes réservées aux
  blocs qui ouvrent un autre écran). Le reste de D-020 (noir OLED, chiffres tabulaires, un accent, filets fins, ni
  ombres ni dégradés) reste en vigueur.

### D-021 — Conventions
- **Statut** : VALIDATED (Q13, « Oui, tout ça »).
- **Alternatives étudiées** : interface en anglais ; FR + EN dès la v1 (i18n) → REJECTED.
- **Décision** :
  - interface **en français**, **code en anglais** ; textes de l'interface **centralisés** pour pouvoir traduire plus tard ;
  - **allure en min/km**, vitesse en km/h en secondaire ;
  - **semaine du lundi au dimanche**, dans **l'heure locale de l'activité** ;
  - **unités métriques** ;
  - activités prises en compte : **route, trail, piste et tapis** ; le **tapis est exclu des records et des calculs
    allure/FC**.

### D-022 — Périmètre v1
- **Statut** : VALIDATED (Q14, choix multiple). Les trois options recommandées **et** l'option non recommandée « Carte du
  parcours » ont été sélectionnées.
- **Décision** : en plus d'Accueil, Semaines (+ drawer), Stats et Records, la v1 inclut :
  - **Courses cibles** : course (date, distance, objectif de temps) ; compte à rebours sur l'Accueil ; semaines numérotées
    S-8…S-1 avant le jour J ; temps prédit via le VDOT ; rattachement automatique de l'activité du jour J ;
  - **Fiche séance** (depuis le drawer de semaine) : tours/splits, temps en zones FC, correction du type en 1 tap ;
  - **Objectif par semaine** : objectif par défaut + surcharge semaine par semaine ;
  - **Carte du parcours** : tracé GPS dans la fiche séance (MapLibre + tuiles gratuites).
- **Conséquences signalées au moment du choix** : la carte alourdit le bundle (chunk chargé à la demande) et la démo aura
  besoin de tracés synthétiques.

---

## Round 2 — Choix techniques et règles de calcul

### D-023 — Authentification : Better Auth + passkey
- **Statut** : VALIDATED (Q18, option recommandée et choisie). Fonctionnement des passkeys en PWA standalone iOS :
  hypothèse H-09.
- **Contexte** : question initiale du propriétaire (« Better Auth n'est pas nécessaire ? »). Avec Strava, la réponse était
  « a priori non » (Strava OAuth comme fournisseur d'identité) ; avec Garmin Personal, il n'y a plus de fournisseur OAuth.
- **Alternatives étudiées** : authentification maison (SimpleWebAuthn + sessions, ~300 lignes, plus de surface à sécuriser) ;
  Cloudflare Access (redirections hors de l'app en standalone iOS, peu de valeur portfolio) → REJECTED.
- **Décision** : Better Auth (outil déjà maîtrisé), **passkey = Face ID** sur iPhone, **mot de passe de secours**,
  **inscription désactivée** (compte créé par script), **sessions glissantes de 60 jours** en cookie httpOnly, adaptateur
  Drizzle, compatible Workers. **Accès démo sans compte.**

### D-024 — Rendu : TanStack Start en SPA mode
- **Statut** : VALIDATED (Q19, option recommandée et choisie). Faisabilité sur Cloudflare : hypothèses H-11 et H-12.
- **Contexte** : Workers Free = 10 ms de CPU par requête ; l'offline iOS repose sur un shell en cache.
- **Alternative étudiée** : SSR classique (CPU limité à 10 ms, offline plus complexe, aucun gain SEO derrière un login) → REJECTED.
- **Décision** : **shell prérendu au build**, servi en **asset statique** (gratuit, illimité, depuis le CDN) et **précaché
  par le service worker** → lancement instantané, même hors-ligne. Le **Worker ne sert que les server functions** (sync,
  mutations, auth). **Balises OG statiques** pour l'aperçu du lien (LinkedIn).

### D-025 — Base de données : Neon (Postgres) + garde KV
- **Statut** : VALIDATED (Q20, option recommandée et choisie). Efficacité de la garde : H-13.
- **Contexte** : réveiller Neon toutes les 15 min pour le cron consommerait ~60 % des 100 CU-h mensuelles gratuites.
- **Alternative étudiée** : Cloudflare D1 (SQLite natif, pas de réveil à froid, 500 Mo gratuits, mais moins de puissance SQL
  et moins vendeur sur un CV) → REJECTED.
- **Décision** : Postgres Neon (atout CV, stack prévue). Le cron interroge **d'abord Garmin** et compare avec l'état
  mémorisé dans **Workers KV** : **Neon n'est réveillé que s'il y a du nouveau** ou quand le propriétaire utilise l'app.
  Driver **`neon-http`** ; réveil (quelques centaines de ms) masqué par la réplique locale.
- **Précision ultérieure (VALIDATED, D-044)** : la comparaison porte sur une empreinte des 20 dernières activités, et non
  sur le seul dernier ID (C-08, résolue).

### D-026 — Données côté client : réplique locale
- **Statut** : VALIDATED (Q21, option recommandée et choisie).
- **Alternatives étudiées** : cache de requêtes persisté (TanStack Query + IndexedDB : offline partiel, la démo sollicite
  le serveur) ; TanStack DB (maturité offline à vérifier) → REJECTED.
- **Décision** : l'app garde une **copie complète** des données dans **IndexedDB (Dexie)**, ~1–2 Mo pour des années de
  course (estimation, H-18). **Toutes les lectures sont locales** (zéro spinner) ; une **sync delta** (curseur +
  suppressions) met la réplique à jour ; une **outbox** rejoue les modifications. La **démo est générée dans le
  navigateur**, sans requête serveur.

### D-027 — Budget : 0 € strict
- **Statut** : VALIDATED (Q22, option recommandée et choisie). Mesure du temps CPU : H-05.
- **Contexte** : décoder un FIT (~3 600 points par heure de course) peut dépasser les 10 ms CPU de Workers Free.
- **Alternative étudiée** : Workers Paid à 5 $/mois (30 s de CPU par invocation) → REJECTED.
- **Décision** : d'abord un **décodeur FIT minimal et optimisé** (seulement les messages utiles) ; s'il ne suffit pas, le
  **décodage se fait sur l'iPhone** à l'ouverture de l'app (Web Worker), le serveur se contentant d'archiver le FIT dans R2.
  Un **spike** mesure ce point en premier.

### D-028 — Clé Garmin : chiffrée en base + écran Réglages
- **Statut** : VALIDATED (Q23, option recommandée et choisie). Précisée par D-044 : une copie chiffrée de la clé est aussi
  conservée dans KV pour que le cron n'ait pas besoin de Neon (C-05, résolue).
- **Contexte** : la clé Personal expire (1 an maximum) et sert à générer un jeton de 24 h.
- **Alternative étudiée** : secret Worker (`wrangler secret put` : rotation en ligne de commande, aucune alerte) → REJECTED.
- **Décision** : clé **chiffrée AES-GCM** (clé maître en secret Worker) ; écran **Réglages** « Clé Garmin : expire dans
  N j » avec **bandeau d'alerte** et collage d'une nouvelle clé ; **jeton 24 h mis en cache dans KV**.

### D-029 — Limite EF : haut de la zone 2 Garmin
- **Statut** : VALIDATED (Q24, option recommandée et choisie). Disponibilité des zones via l'API : H-06.
- **Alternatives étudiées** : 75 % de la FC max ; Karvonen (FC repos + 70 % de la réserve) → REJECTED.
- **Décision** : on **importe les zones FC configurées sur la montre** (via l'API) ; la limite EF = **haut de la zone 2** ;
  **modifiable dans les Réglages**. Sert à l'allure max EF, au « % réellement en EF » et à la classification.

### D-030 — Allure max EF : régression allure ↔ FC
- **Statut** : VALIDATED (Q25, option recommandée et choisie).
- **Alternatives étudiées** : percentile (90ᵉ) des km courus sous la limite EF (sensible au terrain et à la chaleur) ;
  % de la VMA estimée (très théorique) → REJECTED.
- **Décision** : sur les **6 dernières semaines** (sorties EF et longues, **tapis exclu**) : segments **stables d'au moins
  3 min**, **après 10 min d'échauffement**, **corrigés du dénivelé** ; **régression robuste vitesse = f(FC)** lue à la
  limite EF ; affichée avec un **indice de confiance** et sa **tendance** (progression aérobie).

### D-031 — Page Stats : période au choix + tendances
- **Statut** : VALIDATED (Q26, option recommandée et choisie).
- **Alternatives étudiées** : période au choix sans tendance ; tout l'historique seulement → REJECTED.
- **Décision** : sélecteur **4 sem / 12 sem / année / tout** ; moyennes **pondérées par le temps de course** ;
  **mini-courbe de tendance mensuelle par type**.

### D-032 — Page Semaines : semaines vides visibles
- **Statut** : VALIDATED (Q27, option recommandée et choisie).
- **Alternative étudiée** : seulement les semaines actives (les trous d'entraînement disparaissent) → REJECTED.
- **Décision** : **toutes les semaines depuis la première séance, y compris à 0 km** (une coupure doit se voir),
  **regroupées par mois avec total mensuel**, **liste virtualisée**, numérotation **« S48 »** + **badge « J-42 »** quand une
  course cible approche, **objectif hebdo marqué d'un trait** sur la barre.

### D-033 — Code et déploiement : repo public + CI + CD
- **Statut** : VALIDATED (Q28, option recommandée et choisie).
- **Alternatives étudiées** : repo public avec déploiement manuel ; repo privé → REJECTED.
- **Décision** : **GitHub public**, README soigné (architecture, décisions, captures) ; **GitHub Actions** : typecheck,
  lint, tests **Vitest** (logique métier) et **Playwright** (sur la démo) ; **déploiement automatique sur Cloudflare** à
  chaque merge sur `main` ; secrets uniquement côté Cloudflare / GitHub.
- **Conséquence** : la documentation de `docs/` sera publique → n'y mettre ni secret ni donnée personnelle.

### D-034 — Domaine : sous-domaine d'un domaine personnel
- **Statut** : VALIDATED (Q29, option recommandée et choisie). Domaine exact : **OPEN** (O-01).
- **Contexte** : l'origine doit rester stable ; changer de domaine oblige à réinstaller la PWA et à recréer la passkey.
- **Alternatives étudiées** : `*.workers.dev` (moins pro) ; nouveau domaine dédié (~10–15 €/an) → REJECTED.
- **Décision** : sous-domaine (ex. `runstat.<domaine>.dev`) d'un **domaine déjà possédé**, DNS chez Cloudflare.

---

## Round 3 — Design, navigation et périmètre fin

### D-035 — Thème : sombre uniquement
- **Statut** : VALIDATED (Q30, option recommandée et choisie).
- **Alternative étudiée** : sombre + clair selon l'OS (meilleure lisibilité en plein soleil, double les vérifications de
  contraste) → REJECTED pour la v1.
- **Décision** : un seul thème travaillé à fond (**contrastes AA**, noir OLED, gros chiffres très contrastés). Les
  **tokens restent prêts** pour un thème clair plus tard.

### D-036 — Maquettes validées avant le code des écrans
- **Statut** : VALIDATED (Q31, option recommandée et choisie). Aucune app de référence n'a été citée par le propriétaire.
- **Alternative étudiée** : itérer directement dans le code → REJECTED.
- **Décision** : avant le front, une **page de design system** (typo, chiffres, palette des 7 types, composants) +
  **Accueil, Semaines et drawer en maquettes HTML interactives**, **à valider sur l'iPhone** du propriétaire (jalon M1).

### D-037 — Navigation : 4 onglets, « Records & courses »
- **Statut** : VALIDATED (Q32, option recommandée et choisie).
- **Alternatives étudiées** : 5ᵉ onglet « Courses » ; courses gérées dans les Réglages → REJECTED.
- **Décision** : tab bar **Accueil, Semaines, Stats, Records & courses**. L'onglet Records devient « Records & courses » :
  records, courses passées avec résultats, prochaine course cible. **Compte à rebours sur l'Accueil.** **Réglages via une
  icône en haut de l'Accueil** (clé Garmin, zones FC, objectif, déconnexion).

### D-038 — Interaction : sheet semaine → page séance
- **Statut** : VALIDATED (Q33, option recommandée et choisie).
- **Alternatives étudiées** : sheets empilés (lourd sur petit écran, gestes imbriqués) ; tout en pages (moins natif que le
  drawer demandé) → REJECTED.
- **Décision** : la semaine s'ouvre en **bottom sheet iOS** (mi-hauteur : totaux + séances ; tiré vers le haut : tout le
  détail ; glisser vers le bas pour fermer). Un tap sur une séance **pousse une page plein écran** (carte, tours, zones,
  type) avec **retour par glissement depuis le bord**. **État dans l'URL** : le bouton retour ferme le sheet.

### D-039 — Santé Garmin : FC de repos seulement
- **Statut** : VALIDATED (Q34, option recommandée et choisie). Disponibilité via l'API : H-07.
- **Alternatives étudiées** : widget « Forme » en v1 (FC repos, HRV, sommeil des 7 derniers jours) ; rien → REJECTED pour la v1.
- **Décision** : synchroniser uniquement la **FC de repos quotidienne**, utilisée pour les calculs (VO2max estimée, réserve
  cardiaque, confiance des calculs), **sans écran dédié**. « Le reste en v2 » (HRV, sommeil, Body Battery) : mentionné dans
  l'option retenue, sans priorisation v2 discutée (PROPOSED).

### D-040 — Notifications : bandeaux in-app uniquement en v1
- **Statut** : VALIDATED (Q35, option recommandée et choisie).
- **Alternative étudiée** : push dès la v1 (VAPID, gestion des abonnements, chiffrement côté Worker) → REJECTED pour la v1.
- **Décision** : pas de push en v1 ; **bandeaux dans l'app** : clé Garmin qui expire, import en cours, séance classée
  automatiquement à vérifier. Push « en v2 » : mentionné dans l'option retenue, sans priorisation discutée (PROPOSED).

### D-041 — Import de l'historique complet en tâche de fond
- **Statut** : VALIDATED (Q36, option recommandée et choisie). Profondeur réelle accessible : H-02.
- **Alternative étudiée** : 12 derniers mois seulement (records et plus longue sortie limités) → REJECTED.
- **Décision** : au premier branchement de la clé, **toutes les séances depuis le début**, importées **progressivement**
  (rythme prudent, quotas non publiés), avec **barre de progression**, **les plus récentes d'abord** ; l'app est
  utilisable tout de suite.

### D-042 — Composants : primitives headless + composants maison
- **Statut** : VALIDATED (Q37, option recommandée et choisie). Précisée par D-044 : Base UI, sheet fait maison (C-04, résolue).
- **Contexte** : le scaffold inclut shadcn/ui, dont les composants par défaut sont une grande source du look « générique ».
- **Alternatives étudiées** : shadcn restylé (son empreinte visuelle ressort) ; tout fait main (accessibilité à refaire)
  → REJECTED.
- **Décision** : **retirer les styles shadcn** ; **primitives accessibles headless** (Base UI **ou** Radix ; **Base UI** retenue par D-044,
  O-07 résolue) seulement pour les pièces difficiles (le texte de l'option cite **sheet, dialog, popover, toast**) ; **nos propres
  composants** stylés avec les tokens de l'identité « instrument ».

### D-043 — Plan d'implémentation : « oui », mais aucune implémentation pour le moment
- **Statut** : VALIDATED, avec une portée précise :
  - **VALIDATED** : on n'implémente rien tant que le propriétaire ne le demande pas explicitement.
  - **Plan détaillé** : le propriétaire a répondu « oui mais n'implémente rien pour le moment » à la présentation du plan
    complet. Ce « oui » global porte sur un plan rédigé par Claude, qui contient de nombreux détails jamais discutés
    individuellement (schéma de base, cascade de crons, algorithmes, outillage). Ces détails ont d'abord été
    documentés comme PROPOSED (question O-18). **SUPERSEDED par D-044** : le plan détaillé est VALIDATED.
  - **Choix par défaut** listés à part dans le plan (Biome, Base UI, OpenFreeMap, Workers Logs sans Sentry…) : Claude avait
    demandé « Dis-moi si l'un d'eux ne te convient pas » ; aucune objection, mais aucune validation explicite →
    PROPOSED (O-06). **SUPERSEDED par D-044** : choix par défaut conservés, donc VALIDATED.
- **Conséquences** : le dépôt n'a pas été modifié pendant la session de grilling. La présente documentation (2026-11-30)
  remplace le fichier de plan hors dépôt comme source de vérité.
- **Suite** : le propriétaire a demandé explicitement l'implémentation du jalon M0 (D-045) ; la règle reste en
  vigueur pour les jalons suivants.

---

## Après la session de grilling — consolidation documentaire (2026-11-30)

### D-044 — Plan détaillé et choix par défaut validés
- **Statut** : VALIDATED (2026-11-30, session de consolidation). Réponse exacte du propriétaire : « Le plan détaillé passe
  en VALIDATED, garde les choix par défaut ».
- **Contexte** : lors de la consolidation, le plan de fin de grilling avait été classé PROPOSED faute d'examen point par
  point (D-043, O-18), de même que ses « choix par défaut » non soumis au vote (O-06). Ces deux points ont été soumis au
  propriétaire.
- **Problème** : savoir si l'implémentation peut s'appuyer sur le plan détaillé sans le renégocier point par point.
- **Alternatives** : revalider le plan point par point ; ne valider que les grandes lignes.
- **Décision** :
  - Le **plan détaillé** devient VALIDATED : architecture, modèle de données, pipeline d'ingestion, sync, auth et
    réglages, domaine et algorithmes, frontend, démo, PWA/iOS, budgets, CI/CD, jalons M0–M6, stratégie de vérification,
    risques et parades.
  - Les **choix par défaut** sont **conservés**, donc VALIDATED : Biome ; Vitest ; PGlite ; Playwright WebKit ; zod v4 ;
    **Base UI** pour dialog, popover et toast (Radix en alternative citée) ; **sheet fait maison** (détentes iOS) ;
    TanStack Virtual ; pas de Motion (transitions CSS, View Transitions, helper de ressort) ; graphiques SVG maison ;
    polices auto-hébergées ; icônes de tab bar sur mesure ; MapLibre GL + tuiles OpenFreeMap ; Workers Logs + endpoint
    d'erreurs client + Cloudflare Web Analytics, pas de Sentry ; UUIDv7 côté client ; temps en UTC + heure locale +
    décalage ; en-têtes de sécurité (CSP stricte, HSTS, Referrer-Policy, Permissions-Policy).
  - Interprétation retenue : « garde les choix par défaut » = « adopte-les ». À corriger si l'intention était de les
    laisser en PROPOSED.
- **Ce que cette décision ne change pas** :
  - D-043 reste en vigueur : **aucune implémentation sans demande explicite**.
  - Les **hypothèses** (H-xx) ne deviennent pas des faits : les chiffres du plan (budgets CPU, CU-h Neon, seuils de
    classification…) sont des cibles validées dont la faisabilité reste à mesurer.
  - Ce que le plan ne tranchait pas reste OPEN : polices (O-08), Renovate ou Dependabot (O-23), domaine (O-01), etc.
  - Les mentions « v2 » de D-039 et D-040, absentes du plan, restent PROPOSED.
  - Les ajouts de Claude faits pendant la consolidation, hors plan, restent PROPOSED ou OPEN (ex. O-22).
- **Conséquences** :
  - Questions résolues : O-06, O-07 (Base UI), O-09 (sheet maison), O-10 (copie chiffrée de la clé en KV), O-13 (page
    de confidentialité et suppression des données), O-14 (Neon en région EU Frankfurt), O-18.
  - Contradictions résolues : C-04 (le plan validé, plus récent et plus précis, l'emporte sur le texte de l'option Q37 :
    sheet maison), C-05, C-08, C-09.
  - D-043 : clause « plan détaillé et choix par défaut PROPOSED » → SUPERSEDED. D-042 : précisée (Base UI, sheet maison).
  - Le rejet d'Intervals.icu, présent dans l'annexe du plan, est désormais entériné.
  - Dans `docs/`, les mentions « PROPOSED (plan) » sont devenues « VALIDATED (plan, D-044) ».

---

## Implémentation — jalon M0 (2026-11-30)

### D-045 — Démarrage de l'implémentation : jalon M0
- **Statut** : VALIDATED (2026-11-30). Demande exacte du propriétaire : « Implémente la premiere phase de
  l'application ».
- **Contexte** : D-043 interdisait toute implémentation sans demande explicite. La feuille de route place M0
  (socle et spikes) en premier jalon ; M1 (maquettes) pouvait aussi démarrer avant M0.
- **Interprétation retenue** : « la première phase » = **jalon M0** (premier jalon de la feuille de route). À
  corriger si l'intention était M1.
- **Décision** : implémenter M0 : hygiène du scaffold (écarts C-10), CI squelette, spikes Garmin, FIT et
  plateforme.
- **Ce que cette décision ne change pas** : D-043 reste en vigueur pour la suite ; **chaque jalon suivant ne
  démarre que sur demande explicite**.
- **Conséquences** : écarts C-10 corrigés ; spikes écrits et vérifiés en local ; les vérifications qui demandent
  la clé Garmin, un compte Cloudflare et l'iPhone restent à faire par le propriétaire
  ([spikes/README.md](../../spikes/README.md)). Les choix d'implémentation faits par Claude au-delà du plan sont
  **PROPOSED** et listés dans [architecture/overview.md](../architecture/overview.md#choix-dimplémentation-de-m0--validated-d-050)
  (question O-24, tranchée par D-050).

### D-046 — Mises à jour de dépendances : Dependabot
- **Statut** : VALIDATED (2026-11-30, option recommandée par Claude et choisie : « Dependabot (Recommended) »).
- **Contexte** : le plan validé (D-044) citait « Renovate ou Dependabot » sans trancher (O-23, bloquante pour M0).
- **Alternative étudiée** : Renovate (regroupements et planification plus fins, tableau de bord ; nécessite
  d'installer l'app GitHub Mend Renovate) → REJECTED.
- **Décision** : **Dependabot**, hebdomadaire, pour npm/pnpm et GitHub Actions, avec des groupes (TanStack,
  Cloudflare, React, Drizzle, outillage de dev).
- **Raisons** : intégré à GitHub, aucune app tierce, gère pnpm (lockfile v9) et les GitHub Actions.
- **Conséquences** : `.github/dependabot.yml` ; O-23 résolue.

### D-047 — Décodage FIT : optimiser le décodeur puis remesurer
- **Statut** : VALIDATED (2026-12-01). Réponse exacte du propriétaire à O-26 : « Optimise le décodeur et remesure ».
- **Contexte** : mesuré sur Cloudflare, le décodage d'un vrai FIT de ~53 min coûtait 5 à 29 ms de CPU (médiane ≈ 11 ms)
  pour une limite de 10 ms en Workers Free (H-05). D-027 prévoit, si le décodeur ne suffit pas, le décodage sur l'iPhone.
- **Alternative étudiée** : appliquer tout de suite le repli de D-027 (`needs_client_decode`) → non retenue à ce stade ;
  elle reste le plan B validé par D-027.
- **Décision** : une passe d'optimisation du décodeur, à sortie strictement identique, puis une remesure sur le Worker
  déployé.
- **Réalisation** (choix d'implémentation PROPOSED, voir [architecture/overview.md](../architecture/overview.md#54-décodage-fit-et-métriques-dérivées-srcdomainfit-srcdomainmetrics)) :
  boucle principale sans fermetures, messages ignorés réduits à l'en-tête et à la taille, horodatages lus à la demande,
  records lus par une petite fonction via une disposition compilée par définition (repli générique si un champ s'écarte
  du profil), colonnes dans un seul buffer non pré-rempli, messages objets limités aux champs utiles. Sortie identique à
  l'ancien décodeur sur le vrai FIT et le FIT synthétique ; 4 tests ajoutés.
- **Conséquences** : O-26 résolue. Remesure (H-05) : ~3 ms à chaud, mais ~12 ms (4 à 20) dans un isolate neuf, cas
  normal en production → nouvelle question O-27 (repli D-027, serveur avec repli sur échec, ou spike WebAssembly).
  Script de mesure ajouté : `pnpm spike:fit:remote`.

### D-048 — Décodage FIT sur le client (repli de D-027 appliqué)
- **Statut** : VALIDATED (2026-12-01). Réponse exacte du propriétaire à O-27 : « applique le repli D-027 ».
- **Contexte** : après optimisation (D-047), le décodage tient à chaud (~3 ms) mais coûte ~12 ms de CPU (4 à 20) dans un
  isolate neuf, cas normal en production ; la route seule coûte déjà 2 à 9 ms à son premier appel (H-05).
- **Alternatives étudiées** (O-27) : serveur d'abord avec repli sur échec (repose sur une tolérance de Cloudflare non
  documentée) ; décodeur WebAssembly (le reste du traitement resterait du JavaScript froid). Non retenues.
- **Décision** : le décodage du FIT et le calcul des dérivés (tours, métriques, trace, VO2max du message 140) se font
  **dans le navigateur du propriétaire**, dans un Web Worker. Le serveur s'en tient au résumé de l'API, à l'archivage
  du FIT dans R2 et à l'enregistrement des dérivés envoyés par le client. D-027 s'applique telle quelle : pas de
  Workers Paid.
- **Conséquences** :
  - Ingestion (M2) : `activity{id}` → résumé + FIT dans R2 → `ingest_status = needs_client_decode`, qui devient l'état
    normal et non plus une exception ; le client décode à la sync, envoie les dérivés, la séance passe en `complete`.
    Détail PROPOSED : [architecture/overview.md](../architecture/overview.md) §5.3.
  - Les dérivés d'une nouvelle séance n'existent qu'après l'ouverture de l'app (iPhone ou desktop, D-017) ; le cron
    garde son rôle pour les résumés.
  - L'import de l'historique (D-041) demande de décoder tout l'historique côté client : tension C-12, à traiter en M2.
  - Le décodeur `src/domain/fit/` sert tel quel côté client : module `src/client/fit/decode.ts` (Web Worker) écrit en
    M0 ; l'endpoint `/api/spike/fit-decode` n'a plus d'usage après M0.
  - Vitesse sur l'iPhone : H-26. O-27 résolue.

### D-049 — Clé Garmin : validité de 365 jours
- **Statut** : VALIDATED (2026-12-01). Réponse du propriétaire à O-02 : « Clé garmin a une durée de 365 jours ».
- **Contexte** : la clé Personal se crée pour 30, 90, 180 ou 365 jours ; elle ne s'affiche qu'une fois et Garmin envoie
  un email environ une semaine avant l'expiration (D-028).
- **Décision** : durée maximale, **365 jours** : un seul renouvellement par an.
- **Conséquences** : la clé du spike, générée autour du 2026-12-01, expire autour du 2027-12-01 ; le bandeau de D-028
  (« Clé Garmin : expire dans N j ») et l'email de Garmin préviennent avant. Au renouvellement, la copie chiffrée dans
  KV (D-044) est remplacée avec celle de la base. O-02 résolue.

### D-050 — Choix d'implémentation de M0 validés ; FIT archivé en ZIP
- **Statut** : VALIDATED (2026-12-01). Les 17 choix d'implémentation de M0 ont été présentés un par un au propriétaire
  (O-24) ; il a choisi l'option recommandée pour chacun.
- **Décision** : les 17 choix de la liste
  [architecture/overview.md](../architecture/overview.md#choix-dimplémentation-de-m0--validated-d-050) passent de PROPOSED à VALIDATED. **Choix n° 6
  modifié** : le FIT est archivé dans R2 **dans le ZIP livré par Garmin** (`fit/{activityId}.zip`), et non plus extrait.
- **Alternative écartée** (n° 6) : archiver le `.fit` extrait, choix initial de Claude → REJECTED par le propriétaire.
- **Raisons** (n° 6) : depuis D-048, c'est le client qui télécharge et décode ; le ZIP pèse ~45 % du `.fit`, ce qui
  divise par deux stockage et téléchargements, notamment pour l'historique (C-12) ; le FIT original reste intact dans
  l'archive (D-009 respectée) ; le serveur n'a plus rien à décompresser.
- **Conséquences** : data-model §4 (`fit/{activityId}.zip`) ; le client extrait l'archive avec `DecompressionStream`
  (`src/domain/fit/unzip.ts`, déjà utilisé par `FitDecodeWorker`). O-24 résolue.

### D-051 — Déploiement uniquement par la CI GitHub ; Workers Builds déconnecté
- **Statut** : VALIDATED (2026-12-01, option recommandée par Claude et choisie : « CI GitHub seule (Recommended) »).
- **Contexte** : la liste des déploiements Cloudflare montre trois déploiements que Claude n'a pas lancés, aux
  moments des push sur `main` : l'intégration Git de Cloudflare (**Workers Builds**), sans doute créée avec le Worker,
  construit et déploie à chaque push ; c'est elle qui affiche le statut « Ready » sur GitHub. Ses versions fonctionnent
  (10 tests e2e verts en production), mais elle n'attend pas la CI : un push qui casse les tests partirait en
  production. La CI GitHub a passé au vert à son premier passage (2026-12-01).
- **Alternative étudiée** : garder Workers Builds (rien à configurer, mais aucun garde-fou de tests, et les migrations de
  M2 à y greffer) → REJECTED.
- **Décision** : on ne déploie que par le job `deploy` de la CI GitHub (`.github/workflows/ci.yml`), qui ne s'exécute
  qu'après le job de vérification (typecheck, lint, tests, build, e2e) et accueillera `drizzle-kit migrate` en M2.
  Choix n° 12 de D-050 : le job passe de « préparé » à actif.
- **Conséquences** — à faire par le propriétaire, dans cet ordre :
  1. Cloudflare → Workers → `runstat` → Settings → Build : déconnecter le dépôt Git (Workers Builds).
  2. Créer un jeton API Cloudflare (modèle « Edit Cloudflare Workers » ; ajouter R2 et Queues en édition si le premier
     déploiement les réclame).
  3. GitHub → Settings → Secrets and variables → Actions : secrets `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`,
     variable `DEPLOY_ENABLED` = `true`.
  4. Vérification : au push suivant, un seul déploiement apparaît, après la CI.
- **Mise en œuvre (2026-12-07)** : étapes 1 à 4 faites par le propriétaire. Premier déploiement par la CI réussi
  (commit `24c9c22`, run relancé), seul déploiement apparu côté Cloudflare. Piège rencontré : `DEPLOY_ENABLED` doit
  être une **variable de dépôt** (onglet Variables, « Repository variables ») ; créée comme secret, ou comme variable
  de l'environnement `production`, elle n'est pas vue par la condition du job, qui est alors ignoré sans erreur. Seule
  une relance d'un run déclenché par un push sur `main` peut déployer (pas un run de pull request).

### D-052 — Clôture du jalon M0 ; vérifications iPhone de la plateforme reportées
- **Statut** : VALIDATED (2026-12-01). Demande exacte du propriétaire : « clos M0 maintenant, on vérifiera l'éviction
  plus tard ».
- **Contexte** : M0 (D-045) a levé ses hypothèses principales : API Garmin (H-01, H-06, H-08, H-22, H-25…), FIT (H-04,
  H-17), CPU du décodage (H-05 → D-047, D-048), décodage sur l'iPhone (H-26), plateforme sur Cloudflare (H-12), CI
  verte. Les contrôles de la plateforme sur l'iPhone réel (standalone, service worker, persistance, hors-ligne,
  éviction dans la durée) n'ont pas été rapportés.
- **Alternative étudiée** : garder la page de diagnostic une semaine pour suivre l'éviction (H-10) → non retenue.
- **Décision** : M0 est clos. Le code de spike est supprimé : page `/spike/platform`, endpoints `/api/spike/*`,
  `src/server/spike/`, `src/client/spike/`, lien de l'accueil, script `spike:fit:remote`, test e2e du décodage sur
  l'appareil, secret `SPIKE_TOKEN` (`wrangler.jsonc` et Cloudflare). Restent les scripts locaux `spikes/garmin/` et
  `spikes/fit/` (inspect, bench) et le module `src/client/fit/` (D-048).
- **Conséquences** : H-10 et H-11 sur l'iPhone réel, éviction comprise, à vérifier dans l'app réelle (jalon M4) ; H-09
  (passkeys) avec la partie « auth » de M2. Les tests e2e couvrent désormais l'accueil, un lien profond servi par le
  shell et le rechargement hors-ligne. D-043 reste en vigueur : **M1 ne démarre que sur demande explicite**.

## Design — jalon M1 (2026-12-07)

### D-053 — Démarrage du jalon M1 (design), en commençant par les polices
- **Statut** : VALIDATED (2026-12-07). Demande exacte du propriétaire : « ok lance M1, commence par les polices ».
- **Contexte** : M0 clos (D-052) ; D-043 réserve le démarrage de chaque jalon à une demande explicite. Claude avait
  proposé de commencer M1 par O-08 (polices), dont dépend toute la page de design system.
- **Décision** : M1 démarre (contenu : [roadmap.md](../planning/roadmap.md#m1--design)). Ordre suivi : polices, puis
  accent et couleurs des types, puis page de design system, puis maquettes.
- **Conséquences** : D-043 continue de s'appliquer aux jalons suivants (M2 et au-delà).

### D-054 — Polices : famille Barlow seule (texte en Barlow, chiffres en Barlow Semi Condensed)
- **Statut** : VALIDATED (2026-12-07, recommandation de Claude choisie). Réponse exacte du propriétaire : « Barlow, une
  seule famille ». Interprétation : pas de mélange avec une autre famille ; Barlow Semi Condensed appartient à la
  famille Barlow et faisait partie de la proposition retenue.
- **Contexte** : O-08 ; D-020 exige des chiffres tabulaires ; D-044 prévoit des polices auto-hébergées (woff2) et
  précachées. Claude a présenté un spécimen comparatif (cinq candidates appliquées aux contenus de l'app : total de
  semaine, records, tours, liste des semaines, texte français), rendu sous WebKit à la largeur d'un iPhone et consulté
  par le propriétaire.
- **Alternatives étudiées** (soumises au propriétaire) → REJECTED par le propriétaire :
  - **B612** (écrans de cockpit Airbus) : histoire la plus proche de D-020, mais deux graisses et aucune version étroite.
  - **Saira** (formes de cadran) : connotation techno dans le texte, 0 et O identiques, 97 Ko.
  - **Hubot Sans** (GitHub) : identité reconnaissable par un public de développeurs, zéro barré qui rappelle un θ.
  - **IBM Plex Sans** : identité IBM, la plus neutre des cinq.
  - **Mélange de familles** (ex. B612 pour les chiffres) : écarté par « une seule famille ».
- **Écartées par Claude avant présentation** (présélection, non soumises au vote) : Inter, Geist, Space Grotesk (look
  générique, contraire à D-001) ; Big Shoulders (pas de chiffres tabulaires) ; Archivo, Mona Sans, Instrument Sans (même
  rôle qu'une candidate, moins de caractère) ; Atkinson Hyperlegible Next (rien d'un instrument).
- **Raisons** (de la recommandation) : allure de compteur et de signalisation (lignée DIN), gros chiffres compacts en
  semi-étroite, texte courant confortable en français, graisses nombreuses pour hiérarchiser sans couleur. Défaut
  accepté : police répandue, l'identité se distinguera par la mise en page, les filets et la palette.
- **Décision** : texte en **Barlow** ; chiffres en **Barlow Semi Condensed** ; chiffres tabulaires
  (`font-variant-numeric: tabular-nums`, fonctionnalité `tnum`) partout où des valeurs s'alignent ou changent.
- **Conséquences** :
  - Faits mesurés sur les fichiers : [external-facts.md](../research/external-facts.md#polices-jalon-m1-2026-12-07).
  - Pas de fichier variable : un woff2 par graisse et par largeur (~22 Ko chacun). Les graisses exactes seront fixées
    avec la page de design system ; le spécimen utilisait Barlow 400/500/600 et Semi Condensed 500/600 (~110 Ko),
    PROPOSED.
  - **Formatage des nombres** : la police n'a pas d'espace fine insécable (U+202F), que `Intl.NumberFormat('fr-FR')`
    insère comme séparateur de milliers et avant les unités. Le formateur de l'app la remplacera par une espace
    insécable (U+00A0), sinon le caractère vient d'une police de secours.
  - **Flèches de tendance** en icônes SVG (pas de ↑ ↓ dans Barlow).
  - 0 et O, I, l et 1 sont proches : sans conséquence tant que les chiffres restent dans des contextes numériques.
  - Intégration au code (fichiers dans le repo, `@font-face`, précache du service worker) : pas encore faite ;
    `src/styles.css` garde la police système provisoire.
  - O-08 résolue.

### D-055 — Couleurs des types : échelle d'intensité, partagée avec les zones FC
- **Statut** : VALIDATED (2026-12-07, recommandation de Claude choisie). Réponse exacte du propriétaire : « échelle
  d'intensité et magenta, ok pour les règles ». Interprétation : l'échelle acceptée est celle du spécimen, couleurs
  comprises. Claude avait signalé deux choix pouvant surprendre, **Course en blanc** et **Récup en gris** (risque d'un
  air « désactivé ») ; ils n'ont pas été commentés séparément et sont considérés comme acceptés avec l'échelle.
- **Contexte** : D-020 (une palette de 7 types), D-035 (contrastes AA, y compris les 7 types), D-014 (barre de
  semaine empilée par type, % du temps en zone EF). Claude a présenté un spécimen interactif (écrans de l'app recolorés,
  contrastes et simulations de daltonisme calculés), rendu sous WebKit à la largeur d'un iPhone.
- **Alternatives étudiées** : palette catégorielle (sept teintes sans ordre : un peu plus d'écart entre types, mais
  aucune lecture facile / dur et des zones FC à colorier à part) → REJECTED par le propriétaire ; Course en or (trop
  proche de Côtes et de Seuil, surtout en daltonisme) → écartée par Claude dans le spécimen, entériné par ce choix.
- **Décision** : les couleurs suivent l'intensité, froides pour les séances faciles, chaudes pour les dures, blanc pour
  la course : **Récup** ardoise, **EF** bleu, **Sortie longue** cyan, **Côtes** jaune, **Seuil** orange,
  **Fractionné** rouge, **Course** blanc. Les zones FC reprennent l'échelle : **Z1** Récup, **Z2** EF, **Z3** Côtes,
  **Z4** Seuil, **Z5** Fractionné. Valeurs (OKLCH, sRGB, contrastes) : [ui-ux.md](../design/ui-ux.md#palette--validated-d-055-d-056-d-058).
- **Raisons** : la limite EF étant le haut de Z2 (business-rules § 7), la part froide d'une barre de semaine se lit
  comme la part facile de l'entraînement ; une seule échelle pour les types et les zones ; contrastes de 5,8 à 19,3 sur
  noir ; écart entre types d'au moins 13 en vision normale (distance OKLab × 100).
- **Conséquences** : ordre fixe des segments dans les barres (du plus facile au plus dur, Course en dernier) ; séparateurs
  noirs de 2 px ; nom du type dans les listes (règles de D-056). Un futur thème clair (D-035) demandera ses propres
  valeurs, calculées de la même façon.

### D-056 — Accent magenta et règles d'usage des couleurs
- **Statut** : VALIDATED (2026-12-07, recommandation de Claude choisie, même réponse que D-055).
- **Contexte** : D-020 prévoit une seule couleur d'accent. Le spécimen comparait quatre accents (magenta, vert, orange,
  cyan) face à l'échelle de D-055, sous quatre visions (normale, deutéranopie, protanopie, tritanopie).
- **Constats** (calculés) : un balayage de tout le cercle chromatique montre qu'**aucun accent ne reste distinct des
  sept types sous les quatre visions** (meilleur écart minimal : 6,7) ; c'est structurel avec sept couleurs de données.
  Orange et cyan sont confondus avec Seuil et Sortie longue même en vision normale ; le vert, avec Côtes (protanopie) et
  Sortie longue (tritanopie) ; le magenta n'est confondu avec aucun type (au pire « proche » d'EF en deutéranopie).
- **Alternatives étudiées** : accents orange (aiguille), cyan (écran), vert (phosphore) → REJECTED par le propriétaire.
- **Décision** : accent **magenta** (sur les écrans de cockpit, le magenta marque les consignes et la route active).
  Règles d'usage :
  1. L'accent marque ce qui est actif ou visé : onglet courant, semaine ouverte, trait d'objectif, compte à rebours de
     la course cible, liens, focus. **Jamais une donnée.**
  2. L'accent est **toujours doublé d'une forme** (trait, contour, graisse), puisqu'aucun accent ne survit à tous les
     daltonismes.
  3. Les types restent lisibles sans couleur : ordre fixe dans les barres, séparateurs noirs de 2 px, nom du type dans
     les listes.
  4. **Pas de rouge réservé aux erreurs** (il appartient à Fractionné) : les bandeaux (D-040) portent une icône et un
     texte.
- **Conséquences** : les gris (texte secondaire, filets, fonds surélevés) et les noms des jetons CSS seront fixés avec
  la page de design system.
- **Note (2026-12-07, implémentation)** : le test des jetons mesure l'écart accent / EF en deutéranopie à **5,97**,
  affiché « 6,0 » (arrondi) dans le spécimen présenté au propriétaire. Le test compare donc au dixième, la précision
  affichée lors de la validation ; un décalage de teinte qui donnerait une vraie marge est soumis au propriétaire (O-28).
- **SUPERSEDED (valeur seulement)** : la valeur `oklch(0.70 0.25 340)` est remplacée par `oklch(0.70 0.25 343)`
  (D-058). Le choix du magenta et les règles d'usage restent en vigueur.

### D-057 — Page de design system dans l'app, route `/design`
- **Statut** : VALIDATED (2026-12-07, recommandation de Claude choisie). Réponse exacte du propriétaire : « dans l'app,
  route /design ».
- **Contexte** : D-036 prévoit une page de design system avant les maquettes. Deux options présentées : la construire
  dans l'app, ou continuer en pages publiées hors du dépôt comme les spécimens des polices et des couleurs.
- **Alternative étudiée** : pages publiées hors du dépôt, intégration au code en M4 (plus rapide à itérer, mais tout à
  retranscrire ensuite) → REJECTED par le propriétaire.
- **Décision** : la page de design system est une route de l'app, `/design`, construite avec les vrais jetons
  (`src/styles.css`) et les composants maison (`src/client/ui/`), qui serviront aux maquettes puis aux écrans.
- **Conséquences** : polices (D-054) et couleurs (D-055, D-056) intégrées au code dès M1 ; choix d'implémentation de
  Claude listés, PROPOSED, dans [overview.md](../architecture/overview.md#choix-dimplémentation-de-m1) ;
  validation de la page sur l'iPhone (D-036).

### D-058 — Accent décalé de 340° à 343° (`#ff46c6`)
- **Statut** : VALIDATED (2026-12-07, recommandation de Claude choisie). Demande exacte du propriétaire : « décale
  l'accent à 343 et commit ». Remplace la **valeur** de l'accent fixée par D-056 (le magenta et ses règles restent).
- **Contexte** : O-28. Le test des jetons mesurait l'écart accent / EF en deutéranopie à 5,97, sous le seuil
  « confondu » de 6, alors que le spécimen l'affichait arrondi à 6,0.
- **Alternative étudiée** : garder 340° et comparer au dixième dans le test → REJECTED par le propriétaire.
- **Décision** : accent `oklch(0.70 0.25 343)`, soit `#ff46c6`.
- **Mesures** (2026-12-07) : contraste 6,9 sur noir et 6,4 sur la surface du sheet ; dans le gamut sRGB ; type le plus
  proche, par vision : Fractionné 17,4 (normale), EF 7,3 (deutéranopie), Récup 10,5 (protanopie), Fractionné 7,0
  (tritanopie). Plus aucun type n'est « confondu » avec l'accent.
- **Conséquences** : le test des jetons compare désormais sans arrondi ; [ui-ux.md](../design/ui-ux.md#palette--validated-d-055-d-056-d-058)
  porte la nouvelle valeur ; O-28 résolue.

### D-059 — Contenu de la page `/design` validé sur l'iPhone
- **Statut** : VALIDATED (2026-12-07). Réponse exacte du propriétaire : « ok je valide le design sur l'Iphone ».
- **Contexte** : D-036 (validation sur l'iPhone avant les maquettes) ; contenu de `/design` proposé par Claude (D-057).
- **Décision** : sont validés les graisses (Barlow 400 et 600, Semi Condensed 500 et 600), l'échelle de tailles, les
  gris, le mouvement et l'aspect des composants, tels que décrits dans
  [ui-ux.md](../design/ui-ux.md#page-de-design-system--validated-d-057-d-059).
- **Interprétation** : les choix d'implémentation **visibles sur la page** (n° 7 à 10 de
  [overview.md](../architecture/overview.md#choix-dimplémentation-de-m1) : segment choisi et bouton principal en
  accent plein, lien souligné, icônes d'onglets, libellé « Records ») sont considérés comme validés avec le design.
  Les choix **techniques** (n° 1 à 6 et 11) n'ont pas été commentés : ils restent PROPOSED.

### D-060 — Maquettes : routes `/mockups/*` de l'app, sur données fictives figées
- **Statut** : VALIDATED (2026-12-07, recommandation de Claude choisie). Réponse exacte du propriétaire : « Pour la
  question : Où vivent les maquettes, ta recommandation me va. »
- **Alternative étudiée** : construire directement les vrais écrans (`/`, `/weeks`…), ce qui brouille la frontière
  « maquette validée avant le code des écrans » de D-036 → REJECTED par le propriétaire.
- **Décision** : les maquettes sont des routes de l'app alimentées par des données fictives figées
  (`src/client/mockups/fixtures.ts`), construites avec les composants de `/design` ; les écrans de M5 les reprendront en
  remplaçant les données.
- **Ajustement** : la recommandation citait l'exemple `/maquettes/accueil` ; D-021 (routes en anglais) conduit à
  **`/mockups/home`**, `/mockups/weeks`, etc. Le libellé des pages reste en français.
- **Conséquences** : index `/mockups`, maquette de l'Accueil, page de test des gestes natifs `/mockups/gestures`
  (H-24) ; Semaines + sheet après les résultats de H-24, Séance après O-03.

### D-061 — Traitement hybride : filets pour les lectures, cartes pour ce qui s'ouvre
- **Statut** : VALIDATED (2026-12-08, recommandation de Claude choisie, O-29). Réponse exacte du propriétaire : « ok,
  je valide le style hybride ». **Remplace en partie D-020** (clause « pas par cartes »).
- **Contexte** : première maquette de l'Accueil jugée « un peu brouillon » par le propriétaire, filets peut-être trop
  légers, cartes suggérées. Diagnostic de Claude : la structure plus que les filets. Structure corrigée (titres de
  section, plus d'espace entre les blocs qu'à l'intérieur, grille à 2 colonnes, records en liste, moins de légendes),
  puis trois traitements comparés sur l'iPhone.
- **Alternatives étudiées** → REJECTED par le propriétaire : **A**, filets seuls (D-020 telle que validée) ; **B**,
  cartes partout (look générique des tableaux de bord, contraire à l'esprit de D-001).
- **Décision** : **C**. Les lectures restent sur le noir, séparées par un filet et de l'espace ; seul un bloc qui
  **ouvre un autre écran** (course cible, dernière séance) est posé sur une **carte** : fond `oklch(0.2 0 0)`
  (`#161616`), coins arrondis de 16 px, ni bordure ni ombre. La carte prend un sens : « ceci se touche ».
- **Interprétation** : « le style » est pris comme une règle pour toute l'app, appliquée d'abord à l'Accueil. Le fond
  des cartes, proposé avec les variantes et vu sur l'iPhone, est validé avec ce choix.
- **Conséquences** : jeton `--color-raised` et utilitaire `card` dans `src/styles.css` ; le test des jetons vérifie
  l'AA sur ce fond (gris tertiaire 4,6) ; sur une carte, le fond des barres prend la couleur des filets ; règle et
  exemple sur `/design` ; variantes A et B retirées du code ; O-29 résolue.

### D-062 — Attribution Garmin : mention en texte sur la page Séance, hors démo
- **Statut** : VALIDATED (2026-12-08, recommandation de Claude choisie). Réponse exacte du propriétaire : « ok, pour
  l'attribution Garmin O-03 fait ta recommendation ».
- **Contexte** : O-03. Le plan validé (D-044) prévoit une mention « Garmin Connect » sur la page séance. Les API Brand
  Guidelines de Garmin demandent une attribution sur les écrans, les données exportées et dérivées, mais leur document
  détaillé n'a pas pu être lu et leur application au palier Personal n'est pas confirmée ; les conditions
  d'utilisation n'ont pas été lues non plus (O-21).
- **Alternatives étudiées** : logo officiel (règles d'usage du logo non lues) ; mention sur plus d'écrans (Stats,
  Records, Réglages) → non retenues à ce stade, à reconsidérer avec O-21.
- **Décision** : une mention **en texte**, « Source : Garmin Connect », en petit, **en bas de la page Séance** ; **sans
  logo** ; affichée **seulement pour les séances issues de Garmin**, jamais dans la démo publique, dont les données sont
  fictives (D-010) et où la mention serait trompeuse.
- **Conséquences** : la maquette Séance n'attend plus O-03 ; forme à revoir avant la mise en ligne (M6), quand O-21
  sera tranchée ; O-03 résolue pour la forme, les obligations exactes restant suivies par O-21.

### D-063 — Gestes : natifs là où iOS les fournit, faits maison ailleurs
- **Statut** : VALIDATED (2026-12-08, recommandation de Claude choisie, O-30). Réponse exacte du propriétaire : « ok je
  valide ». **Précise le plan validé** (D-044, ui-ux.md §8), qui prévoyait les trois gestes « faits maison » après
  vérification du geste natif.
- **Contexte** : constats de H-24 sur l'iPhone du propriétaire (2026-12-08) : retour par glissement natif dans Safari
  et dans l'app installée ; dans Safari, tirer vers le bas recharge la page ; dans l'app installée, seulement un rebond ;
  `overscroll-behavior` sans effet visible dans les deux modes.
- **Décision** :
  - **retour par glissement** : celui d'iOS, sans code maison ; l'état du sheet reste dans l'URL pour que ce geste le
    ferme (D-038) ;
  - **tirer vers le bas dans Safari** : rechargement natif, l'app synchronisant à l'ouverture (D-019) ;
  - **tirer vers le bas dans l'app installée** : pull-to-refresh fait maison (indicateur, puis synchronisation), posé
    sur le rebond natif sans le bloquer ;
  - **sheet** (deux détentes, fermeture vers le bas) : fait maison, comme prévu ;
  - `overscroll-behavior: none` gardé.
- **Conséquences** : la maquette Semaines + sheet est débloquée. Ordre des maquettes suivantes proposé par Claude
  (PROPOSED, non tranché) : Semaines + sheet, puis Séance.

### D-064 — Semaine à cheval sur deux mois : rangée dans le mois de son jeudi
- **Statut** : VALIDATED (2026-12-08, recommandation de Claude choisie, O-22). Réponse exacte du propriétaire : « pour
  O-22 je valide le mois du jeudi ».
- **Contexte** : la page Semaines regroupe les semaines par mois avec un total mensuel (D-032) ; le rattachement d'une
  semaine à cheval n'était pas précisé. La consolidation avait proposé le mois du lundi (PROPOSED) ; la maquette
  `/mockups/weeks` a montré le défaut : la semaine courante S49 (30 nov. – 6 déc. 2026) serait rangée en novembre alors
  qu'elle compte six jours de décembre.
- **Alternative étudiée** : le mois du lundi → REJECTED par le propriétaire.
- **Décision** : une semaine est rangée dans le **mois de son jeudi**, c'est-à-dire celui qui contient la majorité de
  ses jours ; c'est la règle qu'ISO 8601 applique déjà à l'année (la S53 de 2026 appartient à 2026 alors qu'elle finit
  en 2027). Le **total d'un mois est la somme de ses semaines**, pour que les chiffres affichés s'additionnent.
- **Conséquences** : règle reportée dans business-rules.md §4.1 ; déjà appliquée par la maquette
  (`monthOfWeek` dans `src/client/mockups/calendar.ts`) ; à reprendre dans `src/domain/` au jalon M3.

### D-065 — Maquette Semaines + sheet validée ; maquette Séance lancée
- **Statut** : VALIDATED (2026-12-08). Réponse exacte du propriétaire : « je valide la maquette Semaines + sheet,
  implémente la suite ».
- **Contexte** : maquette `/mockups/weeks` construite le 2026-12-08, contenu proposé par Claude
  ([ui-ux.md](../design/ui-ux.md), §3, Maquettes), mois d'une semaine à cheval tranché par D-064 ; étape suivante de
  M1 : la validation sur l'iPhone (D-036).
- **Décision** : le contenu de la liste des semaines et du sheet est validé tel que la maquette le montre, avec ses
  comportements visibles : ressort du sheet, détente intermédiaire sous les totaux, fermeture, pull-to-refresh de
  l'app installée, mise en page de la liste, bande noire sous la barre d'état (choix n° 15 à 17, 19, 20 et 22 de
  [overview.md](../architecture/overview.md#choix-dimplémentation-de-m1)).
- **Hors validation** : les choix techniques invisibles restent PROPOSED : n° 14 (écouteurs tactiles natifs), n° 18
  (comportement modal et accessibilité), n° 21 (calendrier dans `src/client/mockups/`).
- **Interprétation** : « implémente la suite » est compris comme la maquette Séance, dernière maquette de M1 selon la
  feuille de route ; aucun jalon suivant n'est démarré (D-043).
- **Conséquences** : H-24 vérifiée pour le sheet et le pull-to-refresh, par la validation de la maquette (aucun
  constat détaillé rapporté) ; maquette Séance construite le 2026-12-09 (`/mockups/activities/$id`), ouverte
  depuis les séances du sheet et la carte « Dernière séance » de l'Accueil, à valider sur l'iPhone ; carte du
  parcours : O-31.

---

## Options écartées (récapitulatif)

| Option | Écartée par | Raison principale | Décision liée |
|---|---|---|---|
| Strava API comme source | Propriétaire (Q1, puis Q3 révisée) | Abonnement payant requis ; Policy 2026 : cache ≤ 7 j, affichage au seul propriétaire, pas d'IA, purges | D-004 |
| Intervals.icu comme intermédiaire | Claude (analyse), entériné par la validation du plan (D-044) | API sans données Strava ; accès Garmin annoncé comme menacé (oct. 2026) | D-004 |
| Amis via import FIT ou via Strava | Propriétaire (Q3 révisée) | Manuel / deux pipelines et règles Strava | D-008 |
| Copie figée ou miroir des vraies données pour la démo | Propriétaire (Q15) | Exposition publique de données de santé | D-010 |
| Cloudflare D1 | Propriétaire (Q20) | Moins de puissance SQL, moins vendeur | D-025 |
| SSR classique | Propriétaire (Q19) | 10 ms de CPU, offline complexe, pas de SEO utile | D-024 |
| Auth maison / Cloudflare Access | Propriétaire (Q18) | Surface de sécurité / UX standalone iOS | D-023 |
| Workers Paid (5 $/mois) | Propriétaire (Q22) | Budget 0 € strict | D-027 |
| shadcn restylé / tout fait main | Propriétaire (Q37) | Look générique / accessibilité | D-042 |
| Push en v1, widget santé en v1 | Propriétaire (Q35, Q34) | Périmètre | D-040, D-039 |
| Thème clair en v1, i18n en v1 | Propriétaire (Q30, Q13) | Coût de design et de maintenance | D-035, D-021 |
| `*.workers.dev`, nouveau domaine | Propriétaire (Q29) | Moins pro / dépense | D-034 |
| Renovate | Propriétaire (O-23) | App tierce à installer ; Dependabot suffit | D-046 |
| Archiver le `.fit` extrait du ZIP | Propriétaire (O-24) | Deux fois plus lourd à stocker et à télécharger sur le client | D-050 |
| Polices B612, Saira, Hubot Sans, IBM Plex Sans ; mélange de familles | Propriétaire (O-08) | Voir D-054 (graisses, identité tierce, lisibilité) | D-054 |
| Polices Inter, Geist, Space Grotesk, Big Shoulders, Archivo, Mona Sans, Instrument Sans, Atkinson Hyperlegible Next | Claude (présélection, non soumise) | Look générique, pas de chiffres tabulaires ou rôle redondant | D-054 |
| Palette catégorielle des types | Propriétaire (session M1) | Aucune lecture facile / dur ; zones FC à colorier à part | D-055 |
| Course en or | Claude (spécimen), entériné par D-055 | Trop proche de Côtes et de Seuil, surtout en daltonisme | D-055 |
| Accents orange, cyan, vert | Propriétaire (session M1) | Confondus avec un type (Seuil, Sortie longue, Côtes) en vision normale ou en daltonisme | D-056 |
| Accueil en filets seuls (A) ; cartes partout (B) | Propriétaire (O-29) | A jugée trop légère ; B générique | D-061 |
| Accent à 340° avec un test arrondi au dixième | Propriétaire (O-28) | Écart de 5,97 avec EF en deutéranopie, sous le seuil de confusion | D-058 |
