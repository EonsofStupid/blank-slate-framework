# Pass 1: Blank foundation and governance

This is the first of several plan passes. It covers only the empty foundation and the rules everything else must follow. Product architecture, UI and features each get their own pass later.

## Where we are

- The project is already empty. It contains one ignore file and nothing else: no template, no shadcn, no app. There is nothing to wipe today.
- A web app in Lovable is created through a single scaffold step, and it is always a TanStack Start app. That step is where template files would arrive.
- I could not confirm in advance exactly what the scaffold brings. The platform's styling guide refers to a shadcn-style color token pattern, so shadcn leftovers should be expected.

## How this compares to normal practice

Removing shadcn is a normal, low-risk move. shadcn is not a library you depend on; it is source files copied into the project plus a few helper packages. Deleting those files and packages removes it completely. The framework underneath (TanStack Start, Vite, Tailwind) is separate and is not something Lovable lets us swap out.

## Steps

1. Write the governance documents first, before any app file exists.
   - Root rules file: adapter rule, validation rule, lint and format rule, folder ownership, "nothing from a template stays unless chosen".
   - Architecture notes: overview, folder structure, adapter contracts.
   - Decision log: one short entry per decision, starting with "blank start, no shadcn".
2. Create the web app scaffold and record its full file tree as a reference document.
3. Strip the scaffold to the minimum.
   - Remove every shadcn component, its config file, and helper packages nothing else uses.
   - Reduce the app to one empty page and the root layout.
   - Reset the stylesheet to an empty token file with no borrowed theme.
   - Keep only what the platform needs to run and publish.
4. Set up tooling to match the workspace rules: Biome for lint and format, ArkType for runtime validation, a test runner.
5. Lay down the adapter layer as contracts only, with no provider chosen yet.
6. Verify and record the final file tree.

## Technical details

Proposed structure after stripping:

```text
AGENTS.md
docs/
  architecture/   overview.md, structure.md, adapters.md, file-tree.md
  decisions/      0001-blank-start.md, ...
  reference/      arktype.md
src/
  adapters/
    db/           contract.ts, index.ts, providers/
    kpi/          contract.ts, index.ts, providers/
    ai/           contract.ts, index.ts, providers/
  lib/            server functions (platform convention)
  routes/         __root.tsx, index.tsx
  styles.css
  test/
```

Adapter rule:
- dbAdapter covers Supabase, Postgres, Neon. kpiAdapter covers ClickHouse, DuckDB. aiAdapter covers Anthropic, OpenAI.
- App code imports only `src/adapters/<name>` (the contract). Provider SDKs may be imported only inside `providers/`.
- Enforced by a Biome restricted-imports rule, not by convention alone.
- Each contract ships with a contract test suite any provider must pass, so swapping providers is a config change.

Known tension to resolve in this pass: the platform's own guides show Zod in route and server-function validators, while the workspace rule is ArkType. ArkType supports the Standard Schema interface; I will confirm TanStack's validators accept it in this project, record the result in the decision log, and remove Zod only if confirmed.

Verification:
- Build log clean, Biome clean.
- Browser check that the empty page renders with no shadcn styles or markup.
- A search proving no shadcn files or packages remain.
- A test that deliberately imports a provider SDK outside `providers/` and must fail lint; contract tests run against an in-memory provider.

## Assumptions to correct if wrong

- Platform is web only. A phone app would change the structure (shared adapters across two apps).
- Tailwind stays as the styling engine, with an empty theme. Say so if you want it gone too.
- No backend is switched on in this pass; the adapters stay provider-free.

## Later passes

- Pass 2: architecture planning. What the product is, domain model, data flow, which providers sit behind each adapter. This needs your description of the product.
- Pass 3: design system and UI foundations, built from scratch.
- Pass 4 onward: feature build plans, each regenerated from the then-current file tree.
