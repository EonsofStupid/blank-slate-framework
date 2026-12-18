<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->

# Adapters

An adapter is a contract the app owns plus interchangeable providers.

| Adapter      | Purpose                              | Candidate providers                        |
| ------------ | ------------------------------------ | ------------------------------------------ |
| `dbAdapter`  | Transactional application data       | Supabase, Postgres, Neon                   |
| `kpiAdapter` | Analytical events and metric queries | ClickHouse, DuckDB                         |
| `aiAdapter`  | Model calls                          | Anthropic (Claude), OpenAI (ChatGPT/Codex) |

## Shape

```text
src/adapters/<name>/
  contract.ts     the interface and its data types; no vendor types leak out
  index.ts        the registry of providers, <name>ProviderIds and create<Name>Adapter(id)
  providers/
    memory.ts     in-process reference provider used by tests and local work
    <vendor>.ts   added in Pass 2 or later
```

## Rules

1. Contracts use only app-owned types. A vendor type in a contract is a leak.
2. App code imports `@/adapters/<name>` and nothing deeper. `providers/` is private.
3. Vendor SDK imports are allowed only under `providers/`. Biome enforces this; [`src/test/governance/`](../../src/test/governance/) proves the rule fires.
4. Every provider passes the shared contract suite in `src/test/adapters/<name>.contract.ts`. Adding a provider means adding one file and one line that runs the suite against it.
5. The provider is selected by configuration, never by an import in app code.
6. Contracts stay minimal until Pass 2 defines real needs; widening a contract requires every provider to keep passing.

## Adding a provider

1. Create `providers/<vendor>.ts` implementing the contract.
2. Add it to the registry in `index.ts`. That alone puts it under the contract suite, which runs against every registered id.
3. If its SDK is not yet listed in [`biome.json`](../../biome.json), add the package to the global restricted list and to the two other adapters' override lists, leaving it out of its own adapter's override.
4. Run `bun run test`.
5. Record the choice in [`.ai/decisions/`](../decisions/).

## Current contracts (provisional)

The contracts are intentionally small so the boundary, registry and test harness are real before the product is defined. They are expected to change in Pass 2.

| Adapter      | Operations                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `dbAdapter`  | `insert`, `get`, `list`, `update`, `remove` on records with a string `id`, grouped by collection |
| `kpiAdapter` | `track(event)`, `count({ name, from, to })` with `from` inclusive and `to` exclusive             |
| `aiAdapter`  | `complete({ messages })` returning text and token usage                                          |

[`src/adapters/shared.ts`](../../src/adapters/shared.ts) holds `createRegistry`, used by every adapter's `index.ts`.

## Known follow-up for Pass 2

When Lovable Cloud is switched on, the platform generates client files under `src/integrations/supabase/` that import the Supabase SDK outside [`src/adapters/`](../../src/adapters/). Those generated files will need a narrow lint exemption, and only the db provider should import them. This is decided when a provider is chosen, not now.
