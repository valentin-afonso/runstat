# Design, interactions et expérience mobile — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Dernière mise à jour : 2026-11-30.
> **Aucune maquette n'existe encore.** Le design doit être validé sur maquettes, sur l'iPhone du propriétaire, avant
> d'écrire les écrans (D-036, jalon M1).

## 1. Exigences d'origine — VALIDATED (D-001)
- **Mobile-first**, avec une **réelle impression d'app native** à la navigation.
- **Éviter impérativement tout design « AI slop »** (look générique).

## 2. Plateformes cibles

| Cible | Détail | Statut |
|---|---|---|
| **iPhone, Safari en mode standalone** (ajouté à l'écran d'accueil) | Cible n°1 | VALIDATED (D-016) |
| **Desktop** (démo pour recruteurs) | Navigation latérale, grille 2–3 colonnes, sheet → panneau latéral | VALIDATED (D-017) |
| Android | Non ciblé spécifiquement | Non discuté |

Contraintes iOS connues (faits) : pas de Background Sync, pas d'invite d'installation, notifications push uniquement si
l'app est sur l'écran d'accueil, stockage potentiellement évincé (H-10).

## 3. Identité visuelle « instrument de mesure » — VALIDATED (D-020, D-035)

| Règle | Statut |
|---|---|
| **Sombre uniquement**, fond **noir OLED** | VALIDATED (D-020, D-035) |
| **Chiffres en police tabulaire**, gros chiffres très contrastés | VALIDATED (D-020, D-035) |
| **Une seule couleur d'accent** + **palette des 7 types de séance** | VALIDATED (D-020) |
| Hiérarchie par la **typographie** et des **filets fins**, pas par cartes, ombres et dégradés | VALIDATED (D-020) |
| Inspiration : cadrans de montre GPS, instruments de bord | VALIDATED (D-020) |
| **Contrastes AA** (y compris les 7 couleurs de types) | VALIDATED (D-035) |
| Tokens prêts pour un futur thème clair | VALIDATED (D-035) |
| Thème actuel du template (dégradés radiaux, verre dépoli, polices Fraunces/Manrope, couleurs « lagoon/palm/sand ») **abandonné** | VALIDATED (présenté comme acquis en Q12 ; repris dans le plan validé, D-044) |
| Polices auto-hébergées (woff2) et précachées ; choix des polices en M1 | VALIDATED (D-044) ; choix des polices OPEN (O-08) |
| `prefers-reduced-motion` respecté | VALIDATED (D-044) |
| Icônes de la tab bar sur mesure | VALIDATED (D-044) |

Options écartées : « iOS système sobre » (police SF, listes groupées : peu distinctif) et « éditorial sportif » (typo
display, clair par défaut) — voir D-020.

## 4. Codes d'interaction iOS

Présentés comme acquis par Claude dans la question Q12, non contestés, et cohérents avec l'exigence « app native » (D-001).
Statut : **VALIDATED** (repris dans le plan validé, D-044).

- Tab bar en bas, respectant les safe areas.
- Grands titres.
- Sheets avec poignée et détentes.
- Inertie de scroll.
- Retour par glissement depuis le bord.

## 5. Navigation et interactions — VALIDATED

- **4 onglets** : Accueil, Semaines, Stats, Records & courses ; **Réglages** via une icône en haut de l'Accueil (D-037).
- **Semaine → bottom sheet** à deux détentes (mi-hauteur / pleine hauteur), fermeture en glissant vers le bas (D-038).
- **Séance → page plein écran** poussée, retour par glissement depuis le bord (D-038).
- **État dans l'URL** : le bouton retour ferme le sheet (D-038).
- **Pull-to-refresh** déclenche une synchronisation (D-019).

Aperçu de l'option validée en Q33 (indicatif) :
```
Semaines                 ┌─ sheet mi-hauteur ─┐
S48 ██████▓▓░░░  42 km   │   ─── poignée       │
S47 █████▓░░░░░  36 km   │ S48 · 42,3 / 45 km │
S46 ████▓▓░░░░░  33 km   │ D+ 312 m · 4 h 02  │
                         │ FC moy 146 · 5:43  │
                         │ 81 % en zone EF    │
                         │────────────────────│
                         │ Lun EF      8,0  › │─► page séance
                         │ Mer Fract. 10,2  › │   carte, tours,
                         │ Dim SL     18,3  › │   zones, type
                         └────────────────────┘
```

## 6. Composants — VALIDATED (D-042, D-044)

- **Retirer les styles shadcn/ui** (source majeure du look générique).
- **Primitives accessibles headless** (**Base UI**, D-044 ; Radix en alternative citée) **seulement pour les pièces
  difficiles** : dialog, popover, toast.
- **Composants maison** stylés avec les tokens de l'identité « instrument ».
- **Bottom sheet fait maison** (détentes iOS), D-044. L'option validée en Q37 citait le sheet parmi les pièces confiées
  à une primitive ; le plan validé, plus récent et plus précis, l'emporte (C-04, résolue).

Choix par défaut du plan (VALIDATED, D-044) : TanStack Virtual pour la liste des semaines ; **pas de bibliothèque Motion**
(transitions CSS, View Transitions, petit helper de ressort) ; **graphiques en SVG maison** (barres empilées, sparklines,
nuage FC/vitesse) ; MapLibre GL + tuiles OpenFreeMap avec un style sombre maison.

## 7. Processus de design — VALIDATED (D-036)

Jalon **M1**, avant tout écran :
1. **Page de design system** : polices, chiffres tabulaires, accent, **7 couleurs de types vérifiées** (contraste), composants,
   mouvement.
2. **Maquettes HTML interactives** : Accueil, Semaines + sheet, page Séance (le plan ajoute la page Séance ; Q31 citait
   Accueil, Semaines et drawer).
3. **Validation sur l'iPhone** du propriétaire.

Aucune app de référence n'a été fournie (Q31 en laissait la possibilité) : à demander en M1.

## 8. Détails PWA / iOS — VALIDATED (D-044)

- Manifest standalone (fond `#000`, icônes maskable + `apple-touch-icon`).
- `viewport-fit=cover`, barre d'état `black-translucent`.
- CSS : `env(safe-area-inset-*)`, `100dvh`, `overscroll-behavior: none`, pas de surbrillance au tap, hover uniquement sous
  `@media (hover: hover)`, champs de saisie ≥ 16 px (évite le zoom iOS).
- Pull-to-refresh, détentes du sheet et retour par glissement **faits maison** (pointer events + ressorts), **après avoir
  vérifié le geste natif sur l'appareil** (H-24).
- View Transitions (Safari 18+) ; retour haptique facultatif via `<input type="checkbox" switch>` (iOS 18).
- Fiche « Ajouter à l'écran d'accueil » ; `navigator.storage.persist()`.
- Service worker : précache du shell, des assets hachés et des polices ; repli de navigation sur le shell ;
  stale-while-revalidate plafonné pour les tuiles de carte ; **aucun cache** pour `/_serverFn/*` et `/api/*` ; bandeau
  « Nouvelle version » puis `skipWaiting` et rechargement.

**Implémenté en M0 (2026-11-30)**, vérifié en local, l'iPhone restant à tester : manifest standalone (fond `#000`),
meta `viewport-fit=cover` et barre d'état `black-translucent`, safe areas, `100dvh`, `overscroll-behavior: none`,
pas de surbrillance au tap, champs ≥ 16 px. Service worker : précache, repli de navigation, aucun cache pour
`/_serverFn/*` et `/api/*`, bandeau « Nouvelle version disponible ». **Provisoire** (PROPOSED, à remplacer en M1) :
icônes à trois barres blanches sur fond noir, police système, bandeau non stylé. Non encore fait : polices
(O-08), tuiles de carte (M5), fiche « Ajouter à l'écran d'accueil ». `navigator.storage.persist()` n'est appelé que
depuis la page de diagnostic.

## 9. Budgets de performance et d'accessibilité — VALIDATED (D-044)

| Budget | Cible |
|---|---|
| JS initial | < 150 Ko gzip (MapLibre dans un chunk séparé, chargé à la demande) |
| Lancement répété (depuis le service worker) | < 500 ms |
| Rendu d'un écran depuis IndexedDB | < 50 ms |
| Contrastes | AA (VALIDATED par D-035) |
| Mouvement | `prefers-reduced-motion` respecté |
