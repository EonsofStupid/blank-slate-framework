<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->

# Adapters

An adapter is a contract the app owns plus interchangeable providers.

| Adapter       | Purpose                                | Candidate providers                        |
| ------------- | -------------------------------------- | ------------------------------------------ |
| `dbAdapter`   | Transactional application data         | Supabase, Postgres, Neon                   |
| `authAdapter` | Who a person is: accounts and sessions | Supabase Auth                              |
| `kpiAdapter`  | Analytical events and metric queries   | ClickHouse, DuckDB                         |
| `aiAdapter`   | Model calls                            | Anthropic (Claude), OpenAI (ChatGPT/Codex) |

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

| Adapter       | Operations                                                                                |
| ------------- | ----------------------------------------------------------------------------------------- |
| `dbAdapter`   | `select`, `insert`, `update`, `remove` on the tables in `schema.ts`; `ping`; `withAccess` |
| `authAdapter` | `signUp`, `signIn`, `verify`, `refresh`, `signOut`                                        |
| `kpiAdapter`  | `track(event)`, `count({ name, from, to })` with `from` inclusive and `to` exclusive      |
| `aiAdapter`   | `complete({ messages })` returning text and token usage                                   |

[`src/adapters/shared.ts`](../../src/adapters/shared.ts) holds `createRegistry`, used by every adapter's `index.ts`.

## Library adapters

A borrowed library (animation, canvas, table, state, pacing, hotkeys, accessible behavior) is not a service with interchangeable providers. It gets one owning folder, `src/adapters/<name>/`, and nothing else imports the package. There is no provider-neutral contract, registry or suite: the folder's `index.ts` is the surface, written when the first component needs it. Written so far: `aria`, `table` and `state` ([0027](../decisions/0027-table-and-state-adapters.md)). The list and the reasons are in decisions [0013](../decisions/0013-library-adapters.md) and [0018](../decisions/0018-react-aria-adapter.md); the folders are listed in [the adapters README](../../src/adapters/README.md).

Check: lint rule `boundary/library-owner`. Style Dictionary is fenced the same way, to [`devtools/renderforge/`](../../devtools/renderforge/README.md).

## Platform-generated files

Lovable writes `src/integrations/supabase/` when Supabase is connected, and wires one import into [`src/start.ts`](../../src/start.ts). Those files are never edited and are left out of lint. Only `src/adapters/db/providers/` and `src/start.ts` may import them. Decision: [0014](../decisions/0014-platform-generated-supabase.md).

Check: lint rule `boundary/platform-generated`. The Supabase providers do not import these files.

## Providers today

`dbAdapter` has `memory`, `postgres` and `supabase`; `authAdapter` has `memory` and `supabase`; the other two have `memory` only. Server code gets its database from [`src/lib/db.server.ts`](../../src/lib/db.server.ts) and its sign-in provider from [`src/lib/auth.server.ts`](../../src/lib/auth.server.ts). The Supabase providers use plain `fetch`, so no SDK is imported. Tables, access and stand-ins: [the content model](content-model.md), decisions [0028](../decisions/0028-content-model-and-table-contract.md) and [0029](../decisions/0029-auth-adapter-and-site-owner.md).

## Pinned versions

The package list and owner paths live in `deps.packages` in `fitness.config.json`. Each listed package has an exact version and an existing owning folder; imports of the package and its subpaths stay within that owner. Check: `deps/pinned-owner`. Missing packages are errors unless explicitly recorded as pending.

Query is a library adapter with an intentionally transparent surface at `@/adapters/query`; it preserves the existing cache API and one client per SSR request. Remotion and its player belong to `src/adapters/video/` but have no app implementation yet. TanStack AI belongs to the AI boundary but is not a model provider and makes no model calls here.

Stack packages keep their platform-required imports in `src/`. Vite and Lovable's build configuration keep explicit `vite.config.ts` exceptions. Supabase's platform-generated files and test fixtures are excluded from the fitness import scan; Biome still tests library boundaries in test files. Tailwind is build infrastructure owned alongside RenderForge; no new Tailwind plugin is added.

The existing 24-hour package guard stays on. The owner's four explicitly approved exemptions are Start, Router, router-plugin and TanStack AI; their internal dependencies are not implicitly exempt. Decision: [0035](../decisions/0035-pinned-library-owners.md).
