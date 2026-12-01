# Stratégie et modèle — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Dernière mise à jour : 2026-11-30.

## Nature du projet

| Point | Contenu | Statut |
|---|---|---|
| Type de projet | Projet personnel (outil d'entraînement du propriétaire) **et** vitrine portfolio de développeur fullstack | VALIDATED (D-002) |
| Utilisateurs réels | Le propriétaire seul | VALIDATED (D-008) |
| Public secondaire | Visiteurs de la démo (recruteurs), sans compte | VALIDATED (D-010, D-017) |
| Modèle économique | **Aucun discuté.** Pas de monétisation, pas d'utilisateurs payants. | OPEN (O-04) |
| Qualification « SaaS » | Employée par le propriétaire dans la demande de consolidation, mais **non cohérente** avec les décisions actuelles (voir ci-dessous) | OPEN (C-06, O-04) |

### Tension « SaaS » ↔ décisions actuelles (à clarifier, rien n'est tranché ici)

Les décisions VALIDATED décrivent une application **mono-propriétaire, non commerciale**. Toute évolution vers un SaaS
(plusieurs utilisateurs, éventuellement payant) se heurterait aux faits suivants (vérifiés le 2026-11-30, voir
[research/external-facts.md](../research/external-facts.md)) :

- **Garmin Personal** : clé « for your personal use only », « may not be … shared with any third party », et l'API « is
  not intended for commercial applications serving multiple end users ».
- **Garmin Business / Starter** : candidature requise, livraison **push uniquement**, **historique non inclus**, capacité
  « limitée », prix non publié. **Enterprise** : conditions commerciales sur mesure.
- **Strava** : abonnement requis pour créer une app ; données affichables à leur seul propriétaire ; cache ≤ 7 jours ;
  interdiction de facturer l'accès aux données Strava (Policy 5.8) ; revue obligatoire au-delà de 10 athlètes.

L'interface `DataSource` (D-008) garde la porte ouverte techniquement, mais aucun scénario d'évolution n'a été choisi.

## Modèle de coûts

| Poste | Choix | Statut |
|---|---|---|
| Hébergement app + API | Cloudflare Workers Free (assets statiques gratuits et illimités, 100 000 requêtes/jour, 10 ms CPU/requête) | VALIDATED (D-002, D-024, D-027) |
| Base de données | Neon Free (1 Go, 100 CU-h/mois, mise en veille après 5 min) avec garde KV | VALIDATED (D-025) |
| Archive FIT | Cloudflare R2 (10 Go gratuits) | VALIDATED (D-009) |
| Files et cache | Cloudflare Queues (10 000 opérations/jour) et KV | VALIDATED (D-025, D-028, D-044) |
| Source de données | Garmin Personal API (gratuite) | VALIDATED (D-004) |
| Domaine | Sous-domaine d'un domaine déjà possédé (pas de nouvel achat) | VALIDATED (D-034) |
| Repli si le CPU ne suffit pas | Décodage sur l'iPhone, **pas** de Workers Paid (5 $/mois) — **appliqué** (D-048) | VALIDATED (D-027, D-048) |
| **Total visé** | **0 €** | VALIDATED (D-027) |

Indicateurs de surveillance (VALIDATED, plan, D-044) : CPU des invocations d'ingestion < 10 ms ; Neon < 30 CU-h/mois ;
opérations KV et Queue sous les quotas gratuits.

## Stratégie portfolio

| Levier | Statut | Décision |
|---|---|---|
| Démo publique sans compte, données synthétiques crédibles (~18 mois, préparation semi, blessure…) | VALIDATED | D-010 |
| Le générateur de démo lui-même comme pièce de portfolio | VALIDATED (texte de l'option retenue) | D-010 |
| Vraie mise en page desktop (recruteurs sur ordinateur) | VALIDATED | D-017 |
| Repo GitHub public, README soigné (architecture, décisions, captures) | VALIDATED | D-033 |
| CI (typecheck, lint, Vitest, Playwright) + déploiement continu | VALIDATED | D-033 |
| Balises OG statiques pour l'aperçu du lien (LinkedIn) | VALIDATED | D-024 |
| Identité visuelle distinctive (« instrument de mesure ») | VALIDATED | D-020 |
| Postgres plutôt que D1 (« atout CV ») | VALIDATED | D-025 |
| Courtes ADR dans `docs/adr/` (Garmin vs Strava, local-first, SPA mode, garde KV, décodeur FIT) | VALIDATED (plan, jalon M6) | D-044 |
| Cloudflare Web Analytics (sans cookie) | VALIDATED (choix par défaut) | D-044 |

## Contraintes structurantes

### Business et contractuelles
- **Conditions Garmin Personal** : usage personnel, clé non partageable, pas d'application commerciale multi-utilisateur
  → app mono-propriétaire (D-008). Attribution Garmin probablement requise (O-03, O-21).
- **Démo** : ne doit jamais afficher de vraies données (santé, horaires, habitudes) → synthétique (D-010).
- **Budget** : 0 € strict (D-027).

### Techniques (conséquences des free tiers)
- **10 ms de CPU par requête** sur Workers Free → SPA mode (D-024), décodeur FIT optimisé ou décodage côté client (D-027),
  pages de sync courtes (D-044).
- **100 CU-h/mois** sur Neon → garde KV pour le cron (D-025), sessions avec cache cookie (D-044), démo 100 % client (D-026).
- **Quotas Garmin non publiés** → rythme prudent (1 requête/s max, backoff, D-044), backfill étalé (D-041).
- **iOS** : pas de sync en arrière-plan, pas d'invite d'installation, push seulement en mode écran d'accueil → sync à
  l'ouverture (D-019), outbox rejouée au retour en ligne (D-018), bandeaux in-app (D-040).

## Risques stratégiques

| Risque | Parade | Statut |
|---|---|---|
| API Garmin Personal récente (octobre 2026) : endpoints, conditions ou quotas peuvent changer | Interface `DataSource` ; FIT archivés dans R2 (les données survivent à une fermeture de l'API) ; rythme prudent ; spike M0 | VALIDATED (D-008, D-009, D-044) |
| Dépassement des 10 ms CPU | Décodeur optimisé (D-047), insuffisant à froid → décodage sur le client (D-048) | VALIDATED (D-027, D-048) |
| VO2max absente des FIT | VDOT estimé, clairement étiqueté | VALIDATED (D-011) |
| Particularités des PWA iOS (éviction du stockage, mises à jour du SW, gestes) | Réplique reconstructible depuis le serveur ; tests sur l'appareil à chaque jalon | VALIDATED (D-044) |
| Budget de calcul Neon | Garde KV, cache des sessions, démo 100 % client, surveillance mensuelle | VALIDATED (D-025, D-044) |
| Passkeys en standalone iOS | Spike M0 ; mot de passe de secours | VALIDATED (D-023) |
| Look générique | Maquettes validées sur iPhone avant le code ; composants maison | VALIDATED (D-036, D-042) |
