# Conventions du projet — agents et outils

Remplace l'ancien `.cursorrules` du template (consignes shadcn, contraires à D-042). La source de vérité du projet
est [docs/INDEX.md](docs/INDEX.md) ; les règles de travail détaillées sont dans [CLAUDE.md](CLAUDE.md).

## Règles

- Ne rien implémenter ni modifier sans demande explicite du propriétaire ; chaque jalon démarre sur demande (D-043).
- Ne jamais présenter une proposition ou une hypothèse comme une décision (statuts : [docs/INDEX.md](docs/INDEX.md)).
- Interface en français, code en anglais ; textes de l'interface centralisés dans `src/client/strings.ts` (D-021).
- Pas de shadcn/ui : primitives headless Base UI et composants maison (D-042, D-044), dans `src/client/ui/`.
- Couleurs, polices et tailles : uniquement les jetons de `src/styles.css` (D-054 à D-056), gardés par
  `src/client/design/tokens.test.ts` ; référence visuelle sur la route `/design` (D-057).
- Fonctions pures du domaine dans `src/domain/`, sans I/O, partagées par le client, le serveur et la démo (D-044).
- Le dépôt est public : aucun secret, aucune donnée personnelle ou de santé dans le code, la doc, les fixtures ou les
  logs (D-033). Les sorties des spikes (`spikes/**/out/`) ne se committent jamais.

## Outillage

- pnpm uniquement (autorisations de scripts de build dans `pnpm-workspace.yaml`).
- `pnpm typecheck` · `pnpm lint` (Biome) · `pnpm test` (Vitest) · `pnpm build` · `pnpm test:e2e` (Playwright, après
  `pnpm build`).
- `pnpm dev` : Vite + workerd (KV, R2, Queues simulés) ; secrets locaux dans `.dev.vars` (voir `.dev.vars.example`).
