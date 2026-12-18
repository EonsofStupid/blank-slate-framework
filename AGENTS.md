# Project rules

Governance comes first: a rule here outranks habit, templates and generated defaults.

## Blank start
- Nothing from a template stays unless a decision in `docs/decisions/` chose it. Why: structure is deliberate, not inherited.
- No shadcn/ui: no `components.json`, no `src/components/ui`, no Radix/cva/tailwind-merge helpers pulled in for it. Why: the UI system is authored in its own pass.

## Adapters (dependency-agnostic layer)
- Every external dependency sits behind an adapter: `dbAdapter` (Supabase, Postgres, Neon), `kpiAdapter` (ClickHouse, DuckDB), `aiAdapter` (Anthropic, OpenAI). Why: providers must be swappable by configuration.
- App code imports only `@/adapters/<name>` (the contract and factory). Provider SDKs are imported only inside `src/adapters/<name>/providers/`. Why: one leak makes a swap a rewrite.
- The boundary is enforced by Biome `noRestrictedImports` overrides, never by convention alone.
- Every provider must pass the adapter's contract test suite in `src/test/adapters/`. Why: the suite is the definition of "swappable".
- A new external dependency needs a new adapter or a decision record explaining why not.

## Validation
- Runtime validation uses ArkType only; Zod is never added. Read `docs/reference/arktype.md` before writing a schema.
- Schemas live in `src/lib/schemas/`, defined at module scope; types are derived from schemas, not duplicated.

## Lint, format, types
- Biome 2.x only; ESLint and Prettier are never added. Rule changes go in `biome.json` and `docs/reference/biome.md`.
- Gate for every change: `bun run check`, `bun run lint:ci`, `bun run typecheck`, `bun run test`.

## Structure
- Folder ownership is defined in `docs/architecture/structure.md`; a new top-level folder needs a decision record.
- Tests live in `src/test/`, never in `src/routes/`.

## Records
- Decisions: one numbered file per decision in `docs/decisions/`.
- Notable changes (schemas, lint rules, structure): a dated line in `docs/JOURNAL.md`.
- Build plans are produced in passes, each starting from a freshly generated file tree (`docs/architecture/file-tree.md`).
