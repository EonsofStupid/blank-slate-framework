# Adapters

An adapter is a contract the app owns plus interchangeable providers.

| Adapter | Purpose | Candidate providers |
| --- | --- | --- |
| `dbAdapter` | Transactional application data | Supabase, Postgres, Neon |
| `kpiAdapter` | Analytical events and metric queries | ClickHouse, DuckDB |
| `aiAdapter` | Model calls | Anthropic (Claude), OpenAI (ChatGPT/Codex) |

## Shape

```text
src/adapters/<name>/
  contract.ts     the interface and its data types; no vendor types leak out
  index.ts        registerProvider(id, factory) and create<Name>Adapter(id)
  providers/
    memory.ts     in-process reference provider used by tests and local work
    <vendor>.ts   added in Pass 2 or later
```

## Rules
1. Contracts use only app-owned types. A vendor type in a contract is a leak.
2. App code imports `@/adapters/<name>` and nothing deeper. `providers/` is private.
3. Vendor SDK imports are allowed only under `providers/`. Biome enforces this; `src/test/governance/` proves the rule fires.
4. Every provider passes the shared contract suite in `src/test/adapters/<name>.contract.ts`. Adding a provider means adding one file and one line that runs the suite against it.
5. The provider is selected by configuration, never by an import in app code.
6. Contracts stay minimal until Pass 2 defines real needs; widening a contract requires every provider to keep passing.

## Adding a provider
1. Create `providers/<vendor>.ts` implementing the contract.
2. Register it in `index.ts`.
3. Add the vendor package to the allowed list for that folder in `biome.json`.
4. Run the contract suite against it.
5. Record the choice in `docs/decisions/`.
