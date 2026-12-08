# Design, interactions et expérience mobile — runstat

> Statuts : voir [INDEX.md](../INDEX.md#légende-des-statuts). Dernière mise à jour : 2026-12-09 (maquette Semaines + sheet validée D-065, maquette Séance) ; 2026-12-08 (gestes D-063, maquette Semaines + sheet) ; avant : 2026-12-07 (polices D-054, couleurs D-055 et D-056, page `/design` D-057).
> Maquettes sur `/mockups` (D-060) : Accueil (D-061) et Semaines + sheet (D-065) validées, Séance à valider. Le
> design est validé sur maquettes, sur l'iPhone du propriétaire, avant d'écrire les écrans (D-036, jalon M1).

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
| Hiérarchie par la **typographie** et des **filets fins**, pas par ombres et dégradés | VALIDATED (D-020) |
| **Cartes réservées aux blocs qui ouvrent un autre écran** (fond `#161616`, coins de 16 px, ni bordure ni ombre) ; les lectures restent sur le noir avec filets et espace | VALIDATED (D-061, remplace la clause « pas par cartes » de D-020) |
| Inspiration : cadrans de montre GPS, instruments de bord | VALIDATED (D-020) |
| **Contrastes AA** (y compris les 7 couleurs de types) | VALIDATED (D-035) |
| Tokens prêts pour un futur thème clair | VALIDATED (D-035) |
| Thème actuel du template (dégradés radiaux, verre dépoli, polices Fraunces/Manrope, couleurs « lagoon/palm/sand ») **abandonné** | VALIDATED (présenté comme acquis en Q12 ; repris dans le plan validé, D-044) |
| Polices auto-hébergées (woff2) et précachées | VALIDATED (D-044) |
| **Famille Barlow seule** : texte en Barlow, chiffres en Barlow Semi Condensed, chiffres tabulaires | VALIDATED (D-054) ; graisses exactes à fixer avec la page de design system |
| Espace fine insécable (U+202F) absente de Barlow : le formateur de nombres la remplace par U+00A0 ; flèches de tendance en SVG | Conséquence de D-054 |
| `prefers-reduced-motion` respecté | VALIDATED (D-044) |
| Icônes de la tab bar sur mesure | VALIDATED (D-044) |
| Types colorés sur une **échelle d'intensité** (froid = facile, chaud = dur, blanc = course), partagée avec les zones FC | VALIDATED (D-055) |
| **Accent magenta**, réservé à ce qui est actif ou visé, jamais à une donnée, toujours doublé d'une forme | VALIDATED (D-056) |

Options écartées : « iOS système sobre » (police SF, listes groupées : peu distinctif) et « éditorial sportif » (typo
display, clair par défaut) — voir D-020.

### Palette — VALIDATED (D-055, D-056, D-058)

Couleurs définies en OKLCH, vérifiées dans le gamut sRGB. Contraste WCAG sur fond noir, valable aussi pour un texte
noir posé sur la couleur (AA : 4,5 pour du texte, 3 pour un graphique).

| Rôle | Zone FC | OKLCH | sRGB | Contraste sur noir |
|---|---|---|---|---|
| Récup | Z1 | `0.62 0.02 250` | `#7d8792` | 5,8 |
| EF | Z2 | `0.72 0.13 245` | `#56acf0` | 8,6 |
| Sortie longue | — | `0.80 0.11 195` | `#57d4d4` | 11,7 |
| Côtes | Z3 | `0.88 0.15 100` | `#efd956` | 14,7 |
| Seuil | Z4 | `0.76 0.16 60` | `#f99532` | 9,4 |
| Fractionné | Z5 | `0.66 0.21 25` | `#f84b4b` | 6,1 |
| Course | — | `0.97 0 0` | `#f5f5f5` | 19,3 |
| **Accent** (D-058) | — | `0.70 0.25 343` | `#ff46c6` | 6,9 |

Règles d'usage (D-056) :
- **Accent** : onglet courant, semaine ouverte, trait d'objectif, compte à rebours de la course cible, liens, focus ;
  jamais une donnée ; toujours doublé d'une forme (trait, contour, graisse).
- **Types lisibles sans couleur** : segments dans un ordre fixe (Récup, EF, Sortie longue, Côtes, Seuil, Fractionné,
  Course), séparateurs noirs de 2 px, nom du type dans les listes.
- **Pas de rouge d'erreur** : le rouge appartient à Fractionné ; les bandeaux (D-040) portent une icône et un texte.

Vérification (2026-12-07) : simulation des daltonismes par les matrices de Machado, Oliveira et Fernandes (2009),
sévérité maximale, puis distance OKLab × 100 entre couleurs. Repères indicatifs choisis par Claude : 10 et plus
distinct, 6 à 9 proche, moins de 6 confondu. Écart minimal entre types : 13 en vision normale. Aucun accent, quelle
que soit sa teinte, ne reste distinct des sept types sous les quatre visions (meilleur écart minimal : 6,7). À 340°
(D-056), l'écart accent / EF en deutéranopie valait 5,97 ; à 343° (D-058), l'accent n'est confondu avec aucun type,
pire cas 7,0 face à Fractionné en tritanopie. Ces garanties sont vérifiées par `src/client/design/tokens.test.ts`.

### Page de design system — VALIDATED (D-057, D-059)

La référence vivante de l'identité est la route **`/design`** de l'app ([src/client/design/](../../src/client/design/)).
Elle est construite avec les jetons de `src/styles.css` et les composants de `src/client/ui/`, lit les couleurs dans
la feuille de style et les mesure dans le navigateur. Proposé par Claude, **validé sur l'iPhone le 2026-12-07
(D-059)** :

| Élément | Valeur |
|---|---|
| Graisses | Barlow 400 et 600 ; Barlow Semi Condensed 500 et 600 (4 woff2 latins, ~88 Ko, précachés ; les deux faces du premier écran sont préchargées) |
| Échelle | `readout-xl` 88 px, `readout-l` 32, `readout-m` 20 (chiffres) ; `title-l` 34, `title` 22, `body` 17, `body-s` 15, `label` 13, `caption` 12 (axes seulement) |
| Gris (OKLCH, sRGB, contraste sur noir / sur surface) | fond `0 0 0` ; fond des cartes `0.2 0 0` `#161616` (D-061 ; gris tertiaire 4,6 dessus) ; surface du sheet `0.16 0 0` `#0d0d0d` ; texte principal `0.96 0 0` `#f2f2f2` (18,7 / 17,3) ; secondaire `0.74 0 0` `#ababab` (9,1 / 8,4) ; tertiaire `0.6 0 0` `#808080` (5,3 / 4,9) ; filets `0.27 0 0` `#262626` ; fond des barres `0.22 0 0` `#1b1b1b` |
| Mouvement | 120 ms (retours au toucher), 220 ms (changements d'état), `cubic-bezier(0.2, 0.8, 0.2, 1)` ; durées à 0 en mouvement réduit |
| Composants | lecture (valeur + unité), chip et pastille de type, barre et ligne de semaine, barre de zones FC, contrôle segmenté (segment choisi en accent), boutons (principal en accent plein, secondaire en contour, lien souligné), champ numérique, bandeau, barre d'onglets, icônes sur mesure (cadran, barres, courbe, podium) |

Les gestes (sheet à détentes, retour par glissement, pull-to-refresh) viennent avec les maquettes (H-24, D-063) : sheet et pull-to-refresh construits sur `/mockups/weeks` le 2026-12-08.

### Maquettes — VALIDATED (D-060) ; contenu à valider sur l'iPhone

Routes **`/mockups/*`** de l'app, sur les données fictives figées de `src/client/mockups/fixtures.ts` (« aujourd'hui »
= dimanche 6 décembre 2026, semaine 49), construites avec les composants de `/design`.

| Maquette | État |
|---|---|
| Accueil (`/mockups/home`) | **Traitement hybride validé (D-061)** le 2026-12-08 ; variantes A et B retirées. Historique : construite le 2026-12-07 ; jugée « un peu brouillon » par le propriétaire, puis restructurée (titres de section, espacement entre sections plus grand qu'à l'intérieur, grille à 2 colonnes, records en liste, confiance en indicateur à 3 barres, source de la VO2max affichée seulement si « estimée ») et déclinée en **3 variantes** à comparer (`?variant=a`, `b`, `c` : filets, cartes, hybride ; O-29). Contenu proposé par Claude : grand titre et icône Réglages ; total de la semaine en grand avec la barre empilée par type et le trait d'objectif, puis la distance de chaque jour (aujourd'hui souligné en accent) ; course cible avec date, objectif, temps prédit et badge J-x ; VO2max avec sa source ; allure max en EF avec tendance chiffrée signée (« −4 s/km en 30 jours », sans flèche) et confiance ; records 5 et 10 km (marqueur « compétition ») et plus longue sortie ; dernière séance (chip de type, date, distance, durée, allure, FC) ; barre d'onglets fixe |
| Test des gestes natifs (`/mockups/gestures`) | Construit le 2026-12-07 : retour par glissement depuis le bord, tirer vers le bas en haut de page (avec bascule de `overscroll-behavior`), en Safari et en app installée. Résultats du 2026-12-08 : retour par glissement natif dans les deux modes ; rechargement natif de Safari au pull ; dans l'app installée, rebond seul, sans rafraîchissement ; `overscroll-behavior` sans effet visible dans les deux modes. Suite : O-30 |
| Semaines + sheet (`/mockups/weeks`) | **Validée (D-065)** le 2026-12-08, construite le même jour. Contenu proposé par Claude, validé avec la maquette : grand titre ; carte de la course cible (badge J-42, nom, date) en tête quand la semaine courante est dans les 8 semaines de préparation ; semaines de la plus récente à la plus ancienne, **groupées par mois** (titre collant, total du mois ; semaine à cheval dans le mois de son jeudi, D-064), semaines vides comprises ; chaque ligne : « S48 », barre empilée par type, trait d'objectif, total, et « S-7 » sous le numéro pendant la préparation ; semaine ouverte marquée d'un filet accent. **Sheet** ouvert par `?week=2026-W48` : poignée, titre « Semaine 48 », dates (et S-x), bouton Fermer ; **à mi-hauteur** : total / objectif et barre, temps, allure moy., FC moy., D+, % en zone EF, puis les séances (type, km, jour, durée, allure, FC) ; **en pleine hauteur** : objectif de la semaine modifiable (« par défaut 45 km », retour au défaut), répartition par type (km, %), zones FC de la semaine. **Pull-to-refresh** dans l'app installée (D-063), synchronisation simulée. Détails techniques : [overview.md](../architecture/overview.md#choix-dimplémentation-de-m1), n° 14 à 22 |
| Séance (`/mockups/activities/$id`) | **Construite le 2026-12-09**, à valider sur l'iPhone. Ouverte depuis les séances du sheet et la carte « Dernière séance » de l'Accueil, poussée par une transition de page (glissement depuis la droite) ; le bouton retour ou le glissement iOS ramène au sheet, réaffiché tel qu'il était. Contenu proposé par Claude (PROPOSED) : barre de retour (« Semaine 49 » ou « Accueil ») ; date en grand titre, heure et terrain ; distance en grand, puis durée, allure moy., FC moy., FC max, D+, cadence ; **Type** : les 7 types visibles, correction en 1 tap (D-013), raison du classement automatique, retour au type automatique ; **Parcours** : tracé seul sur un quadrillage de 1 km, le fond de carte restant à décider (O-31) ; **Profil** : allure, FC et altitude le long de la distance, lus au doigt, le point lu marqué aussi sur le tracé ; **Zones FC** : % en zone EF, barre et tableau des zones (plages en bpm, temps, part) ; **Tours** tels qu'enregistrés (étapes d'une séance structurée, sinon 1 km), bascule Tours / Km pour une séance structurée ; « Source : Garmin Connect » en bas (D-062 ; la maquette montre l'app du propriétaire, pas la démo). Pas de barre d'onglets. Détails techniques : [overview.md](../architecture/overview.md#choix-dimplémentation-de-m1), n° 23 à 31 |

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
  vérifié le geste natif sur l'appareil** (H-24). **Précisé par D-063** (2026-12-08) : retour par glissement **natif**
  (pas de code maison) ; dans Safari, rechargement natif au pull ; pull-to-refresh fait maison dans l'app installée
  seulement ; sheet fait maison.
- View Transitions (Safari 18+) ; retour haptique facultatif via `<input type="checkbox" switch>` (iOS 18).
- Fiche « Ajouter à l'écran d'accueil » ; `navigator.storage.persist()`.
- Service worker : précache du shell, des assets hachés et des polices ; repli de navigation sur le shell ;
  stale-while-revalidate plafonné pour les tuiles de carte ; **aucun cache** pour `/_serverFn/*` et `/api/*` ; bandeau
  « Nouvelle version » puis `skipWaiting` et rechargement.

**Implémenté en M0 (2026-11-30)**, vérifié en local, l'iPhone restant à tester : manifest standalone (fond `#000`),
meta `viewport-fit=cover` et barre d'état `black-translucent`, safe areas, `100dvh`, `overscroll-behavior: none`,
pas de surbrillance au tap, champs ≥ 16 px. Service worker : précache, repli de navigation, aucun cache pour
`/_serverFn/*` et `/api/*`, bandeau « Nouvelle version disponible ». **Provisoire** (PROPOSED, à remplacer en M1) :
icônes à trois barres blanches sur fond noir. Polices et couleurs intégrées en M1 (D-054 à D-057), bandeau de mise à
jour restylé. Non encore fait : tuiles de carte (M5), fiche « Ajouter à l'écran d'accueil ». `navigator.storage.persist()` n'est appelé que
depuis la page de diagnostic.

## 9. Budgets de performance et d'accessibilité — VALIDATED (D-044)

| Budget | Cible |
|---|---|
| JS initial | < 150 Ko gzip (MapLibre dans un chunk séparé, chargé à la demande) |
| Lancement répété (depuis le service worker) | < 500 ms |
| Rendu d'un écran depuis IndexedDB | < 50 ms |
| Contrastes | AA (VALIDATED par D-035) |
| Mouvement | `prefers-reduced-motion` respecté |
