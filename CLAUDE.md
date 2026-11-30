# runstat — instructions pour Claude Code

PWA mobile-first (iPhone) d'analyse de course à pied, alimentée par l'API Garmin Connect « Personal », pour son
propriétaire seul + une démo publique à données synthétiques. Hébergement 0 € (Cloudflare Workers + Neon), vitrine
portfolio. Stack : TanStack Start (SPA mode), TypeScript, Drizzle, Neon, Tailwind, Better Auth, Dexie, pnpm.

## Phase actuelle

**Conception terminée, implémentation non démarrée.** Ne rien implémenter ni modifier dans le code sans demande
explicite du propriétaire (décision D-043).

## Documentation : source de vérité

- **Toujours commencer par [docs/INDEX.md](docs/INDEX.md)** : statuts, carte des documents, règles de maintenance.
- Décisions : [docs/decisions/decision-log.md](docs/decisions/decision-log.md).
- Questions ouvertes, hypothèses, contradictions : [docs/open-questions.md](docs/open-questions.md).
- Ce fichier reste court : les détails vivent dans `docs/`.

## Règles de travail

- Respecter les statuts VALIDATED / PROPOSED / HYPOTHESIS / REJECTED / OPEN / SUPERSEDED définis dans `docs/INDEX.md`.
- Ne jamais présenter une proposition ou une hypothèse comme une décision. Le silence du propriétaire ne vaut pas validation.
- Ne pas prendre de décision produit ou stratégique à la place du propriétaire : proposer, recommander, puis demander.
- Ne jamais écraser une décision : la passer en SUPERSEDED avec un renvoi et signaler le conflit.
- Après une décision ou une vérification, mettre à jour `docs/` (journal, documents concernés, `open-questions.md`, index).
- Le repo sera public : aucun secret, aucune clé, aucune donnée personnelle ou de santé dans `docs/` ni dans le code.
- Ne pas lire ni afficher `.env.local` (secrets locaux).
- `.cursorrules` contient les consignes shadcn du template, contraires à D-042 : ne pas les suivre.

## Conventions (D-021)

- Interface en français, code en anglais (identifiants, routes, fichiers) ; textes de l'interface centralisés.
- Unités métriques ; allure en min/km ; semaine du lundi au dimanche, en heure locale de l'activité.
- Gestionnaire de paquets : pnpm (le scaffold est encore configuré pour npm ; passage prévu au jalon M0).
