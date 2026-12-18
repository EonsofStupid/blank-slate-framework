# Journal

- 2026-12-18: Governance documents written before any app file: `AGENTS.md`, architecture notes, decision 0001.
- 2026-12-18: Platform scaffold created and stripped (decision 0002). shadcn/ui, Zod, ESLint and Prettier removed.
- 2026-12-18: Biome 2.6.11 configured; `noRestrictedImports` enforces the adapter boundary (docs/reference/biome.md).
- 2026-12-18: ArkType 3.0.10 added with `src/lib/schemas/shared.ts` (`assertInput`, `clampInt`) (decision 0003).
- 2026-12-18: Adapter contracts, registries and in-memory reference providers added for db, kpi and ai, with contract suites.
- 2026-12-18: Pass 2. `.ai/` governance layer added (map, lexicon, specs, plans, parking lot); `docs/` left in place pending the owner's decision.
- 2026-12-18: Lint: every `noRestrictedImports` message now starts with a `[bebop:<id>]` tag; new rules `boundary/feature-entry` and `boundary/coldlight-upward` (docs/reference/biome.md).
- 2026-12-18: BeBop added in `devtools/bebop/` with schemas `Finding`, `Rule`, `Registry`, `Config`, `Sarif`, `LogRecord`; registry in `devtools/rules/registry.json`; runs at the start of every build.
- 2026-12-18: Skeleton folders with READMEs: `tokens/`, `src/features/`, `src/lib/coldlight/`, `src/styles/`, `devtools/`.
- 2026-12-18: Hosting and provider-catalog direction recorded in `.ai/specs/hosting-and-providers.md`; nothing built.
