# runstat — instructions pour Claude Code

PWA mobile-first (iPhone) d'analyse de course à pied, alimentée par l'API Garmin Connect « Personal », pour son
propriétaire seul + une démo publique à données synthétiques. Hébergement 0 € (Cloudflare Workers + Neon), vitrine
portfolio. Stack : TanStack Start (SPA mode), TypeScript, Drizzle, Neon, Tailwind, Better Auth, Dexie, pnpm.

## Phase actuelle

**Jalon M0 (socle et spikes) en cours** depuis le 2026-11-30, sur demande explicite du propriétaire (D-045). Le code
du socle et des spikes est écrit ; il reste les vérifications qui demandent les comptes et l'iPhone du propriétaire
(voir [spikes/README.md](spikes/README.md)). Chaque jalon suivant ne démarre que sur demande explicite (D-043).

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
- Ne pas lire ni afficher `.env.local` ni `.dev.vars` (secrets locaux).
- Ne pas lancer `pnpm spike:garmin` (appels avec la clé du propriétaire) sans son accord explicite.
- Conventions pour les autres outils et agents : [AGENTS.md](AGENTS.md) (remplace l'ancien `.cursorrules`).

## Conventions (D-021)

- Interface en français, code en anglais (identifiants, routes, fichiers) ; textes de l'interface centralisés.
- Unités métriques ; allure en min/km ; semaine du lundi au dimanche, en heure locale de l'activité.
- Gestionnaire de paquets : pnpm 12 (autorisations de scripts de build dans `pnpm-workspace.yaml`).
- Vérifications : `pnpm typecheck`, `pnpm lint` (Biome), `pnpm test` (Vitest), `pnpm build`, `pnpm test:e2e`
  (Playwright, après `pnpm build`).
