# Pass 2: Lovable-native layout, the `.ai` documentation layer and the architecture notes

This pass produces documentation, decisions and a small enforced skeleton. It builds no screens, no data sources and no database. Pass 3 (design tokens and UI foundations) follows once these notes are approved.

## What "Lovable-native" means

This is the layout Lovable itself expects, confirmed from this project's files and Lovable's own guides:

```text
project root        the web app lives here, not in a subfolder
  package.json      one package, installed with bun (bun.lock)
  vite.config.ts    TanStack Start on Vite
  src/routes/       one file per page
  src/lib/          server functions and helpers
  expo/             the phone app, created by Lovable when requested (not yet)
```

- Web and phone do not share source through workspace packages. The phone app talks to the web app through public API routes, and Lovable generates a typed client for the phone from those routes' schemas.
- So the brief's goal (one domain, one API, one set of tokens for both) is met by keeping those as strict folders inside `src/` with enforced import rules, instead of `packages/*`.
- Not confirmed: whether the phone app can import shared source files from `src/` directly. The plan does not depend on it.

## How this differs from common practice (so students see both)

| Topic | Common practice | What we do here | Why |
| --- | --- | --- | --- |
| Multi-app repos | pnpm or bun workspaces with Turborepo, `apps/*` and `packages/*` | Single package at the root, strict folders | It is what Lovable previews and publishes; boundaries are enforced by lint instead of package walls |
| Agent rules | `AGENTS.md` at the root is the cross-tool convention | `AGENTS.md` stays the entry point and links into `.ai/` | `.ai/` is our convention, not a standard; the root file keeps other tools working |
| Decision records | Usually `docs/adr/` or `docs/decisions/` | `.ai/adrs/` | Your brief; the format stays the standard one plus a mandatory Invariants section |
| Access control | Roles hold permissions; a role is assigned to a person at a scope; groups carry assignments | Same model, checked through `can(user, capability)` | "Primary and secondary tier" is not standard wording; the mapping is below |

## Step 1: Document Lovable's defaults (the teaching reference)

One reference file, `.ai/reference/lovable-defaults.md`, built from what was recorded when the scaffold arrived (`docs/architecture/scaffold-inventory.md`) and what was removed (decision 0002):

- What the default template is: TanStack Start, Vite, Tailwind v4, React Query, and shadcn/ui (46 components, its config file and about twenty helper packages), Zod, ESLint and Prettier.
- For each default: what it is for, whether Lovable needs it to run, and whether we kept, replaced or removed it.
- What Lovable adds later on its own: backend client files when Lovable Cloud is switched on, the `expo/` folder for a phone app, the archived plans under `.lovable/plan/`.
- Which files Lovable owns and we never hand-edit (lockfile, generated route tree, generated backend types).

## Step 2: Create the `.ai` layer and move the existing docs into it

```text
AGENTS.md                 <= 120 lines: mission, commands, hard boundaries, links into .ai/
README.md                 <= 150 lines: human quickstart, pointer to .ai/INDEX.md
.ai/
  INDEX.md                master map of everything below
  boundaries/             rules per area, each <= 150 lines
    web-tanstack.md
    mobile-expo.md
    core-and-modules.md
    ops-plane.md
    rbac-and-flags.md
    providers-adapters.md
    signals-taxonomy.md
    validation-and-lint.md
  adrs/                   decisions, numbered, never rewritten, only superseded
  plans/                  dev plans, numbered and dated
  reference/              verified facts: lovable-defaults, arktype, biome, file-tree
  memory/
    lessons-learned.md    dated entries, each ending in the rule it produced
    journal.md            dated one-line change log
```

- The current `docs/` folder is retired: the three decision records are renumbered into `.ai/adrs/`, architecture notes become boundary files, references and the journal move across.
- New ADRs: template with `## Invariants (Do Not Violate)`, Lovable-native layout (supersedes the monorepo idea), core and modules, ops plane, access model, design tokens in DTCG format.
- Nested `AGENTS.md` (<= 60 lines) in `src/core/`, `src/modules/`, `src/adapters/` and `src/ops/`, each linking to its boundary file.

## Step 3: Dev plan lifecycle (scratchpad to saved plan)

```text
draft        .lovable/plan.md            the scratchpad Lovable shows for approval
approved     .lovable/plan/<name>.md     Lovable's own archive
saved        .ai/plans/NNNN-title.md     our organized copy
```

- Each saved plan carries: status (approved, in progress, done, superseded), the file tree it was written against, the ADRs it produced, and a closing "what actually happened" section.
- Pass 1 becomes `0001`, this pass `0002`.
- A lesson from a finished plan goes to `lessons-learned.md`, and a lesson that changes a rule becomes an ADR or a boundary edit. That is the loop that turns past work into patterns.

## Step 4: Architecture notes for core, modules and the ops plane

```text
src/
  core/            the kernel every module depends on, and nothing else
    module/        the module contract and the registry
    access/        roles, capabilities, can()
    flags/         server-enforced feature flags
    signals/       the event schema
  modules/<name>/  one folder per plug-in feature
    manifest.ts    id, capabilities it declares, flags, routes, signals
    schemas/       ArkType schemas, the single source for types and forms
    server/        server functions
    ui/            components (from Pass 3 on)
    index.ts       the only file other code may import
  ops/             the management plane, built as modules with their own area
  adapters/        dbAdapter, kpiAdapter, aiAdapter and the data-source provider contract
  design-tokens/   filled in Pass 3
  routes/          thin pages that mount module screens; no domain logic
```

Module rules, enforced by lint and tests rather than convention:

- A module imports `core` and `adapters` contracts only, never another module's internals. Modules talk through declared contracts.
- Adding or removing a module is one folder plus one registry line. A test proves the app still builds and routes with any single module removed.
- Every module declares its capabilities, flags and signals in its manifest; nothing is checked that was not declared.
- Schemas drive the UI: one ArkType schema gives the type, the server check and the form's inline messages.

Ops plane: a separate area (`/ops`) for managing people, roles, groups, flags, data sources and audit history. It uses the same module contract, every action in it requires a capability and writes an audit entry, and product modules never import from it.

## Step 5: Access model (my reading of "primary and secondary", please correct)

- Capability: one allowed action, declared by a module, for example `listings.publish`.
- Role: a named bundle of capabilities.
- Primary tier: exactly one platform role per person, setting their baseline (for example visitor, member, staff, administrator, owner).
- Secondary tier: additional grants layered on top, either through a group the person belongs to (for example "Calvert County moderators") or a specific grant to that one person, each limited to a scope such as a county or a module, and optionally time-limited.
- Effective access is the primary role's capabilities plus all secondary grants that match the scope. Checks are always `can(user, capability, scope)` on the server; role names are never compared in app code.
- This matches the standard model used by large platforms: role definitions, assignments at a scope, and groups as carriers of assignments.
- Before writing the ADR I will read Lovable's own roles guide so our storage pattern lines up with how Lovable Cloud protects role data.

## Step 6: A small enforced skeleton

Only enough code to make the rules real:

- The module contract and registry, with one empty example module.
- Access types and `can()` with ArkType schemas and tests taken from Step 5 (primary only, group grant, specific grant, out-of-scope grant refused, expired grant refused).
- Lint rules for the new folders, and governance tests: line caps on every capped file, every ADR has an Invariants section, every `.ai` file is listed in `INDEX.md`, no module imports another module's internals.

## Step 7: Verify and record

- Format, lint, typecheck and tests pass; the preview still shows the blank page.
- Regenerate the file tree into `.ai/reference/file-tree.md`.
- Save this plan to `.ai/plans/` with its closing section, and log open decisions in `lessons-learned.md`.

## Technical details

- `AGENTS.md`, `biome.json`, `scripts/tree.ts` and the governance tests currently point at `docs/`; they are updated in the same step that moves the files so no rule is left unenforced.
- Biome `noRestrictedImports` overrides gain entries for `src/core`, `src/modules/*`, `src/ops`.
- `src/core`, `src/modules`, `src/ops` and `src/design-tokens` are new top-level source folders; each gets its decision record, as the current rules require.
- ArkType 3.0.10 and Biome 2.6.11 stay pinned.

## Open decisions carried forward

- Lovable's phone-app API helper declares its schemas with Zod, which clashes with our ArkType-only rule. Decided in the phone pass, logged now.
- Which providers sit behind dbAdapter, kpiAdapter and aiAdapter.
- The actual list of roles, groups and first modules for somd.app.

## Later passes

- Pass 3: design tokens (DTCG format) and UI foundations, authored from scratch.
- Pass 4: backend and provider choices, access storage, the ops plane screens.
- Pass 5 onward: feature modules, each planned from the then-current file tree.
