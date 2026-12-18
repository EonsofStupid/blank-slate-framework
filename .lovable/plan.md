# Pass 2b: knowledge base, domain layout and contracts

Written against a freshly regenerated file tree. Pass 3 (design tokens) stays next and is not started here.

## Scope

Builds: the required knowledge-base files, their taxonomy, size limits, the ledger, link checks, the `src/domain/` layout, a base contract for each kind of code, and a generator for the plumbing.

Does not build: product screens, sign-in, a database, tokens, the phone app, or any real product domain.

## My readings, correct any that are wrong

1. `src/domain/user/feature/` means `src/domain/<domain>/<feature>/`. "user" is an example domain and "feature" is a named folder such as `profile`, not a folder literally called `feature`.
2. `src/domain/` replaces `src/features/`, which is empty today. It is not a second home beside it.
3. Approving this plan is your acceptance of the `AGENTS.md` text and the decisions listed below, so I apply them. This ends the open question from Pass 2. Outside an approved plan I still only propose.

## Where this differs from common practice

- Base files are factory functions, not base classes. In TypeScript and React a hook or a component cannot usefully extend a class. Each kind gets `defineService()`, `defineHook()` and so on, which check the shape and return a typed result.
- "Generated dynamically" becomes generated files that are committed and checked for drift. Code invented at runtime cannot be typechecked, reviewed or read by the AI. This is how TanStack already treats `routeTree.gen.ts`.
- Generation covers plumbing only: entry files, registries and index tables. Business logic is always authored.
- The 15-line minimum applies to the root set only. A nested `AGENTS.md` with four real rules must not be padded.
- A line cap alone is weak, because one long table row is one line. Each cap is lines plus bytes.
- `System.md` is not read by any tool, so it is not created. `AGENTS.md` does that job.

## Knowledge base

### Required files

| File | Kind | Job | Today |
| --- | --- | --- | --- |
| `AGENTS.md` | rules | What holds on every message, plus pointers | exists |
| `README.md` | orientation | For people: what this is, how to run it | missing |
| `.ai/MAP.md` | orientation | Which file answers which question | exists |
| `.ai/PHILOSOPHY.md` | principles | The few principles that settle a tie | missing |
| `.ai/specs/architecture.md` | spec | Layers and who may import whom | exists |
| `.ai/lexicon/README.md` | lexicon | What each word means | exists |
| `.ai/decisions/` | decision | Accepted decisions, never rewritten | in `docs/decisions/` |
| `.ai/ledger/<year>-<month>.md` | ledger | Dated, append-only record | `docs/JOURNAL.md` |
| `.ai/parking-lot.md` | open | What is undecided and what it blocks | exists |
| `<boundary>/AGENTS.md` | rules | Only what differs inside that boundary | none |
| `<boundary>/README.md` | orientation | The boundary's job and public entry | partial |

A major boundary is a domain, an adapter, a devtool, `src/core/` and `src/lib/coldlight/`. A feature inside a domain gets a README only.

`docs/` folds into `.ai/`: decisions to `.ai/decisions/`, architecture notes to `.ai/specs/`, tool references to `.ai/reference/`, the journal to the ledger. Governance then has one home.

### Taxonomy

Every `.ai/` file opens with four fields: `kind`, `parent`, `owner` and `status`. `AGENTS.md` and `README.md` are classified by name and carry none, so Lovable reads them unchanged. Kinds: rules, orientation, principles, spec, decision, plan, ledger, reference, lexicon, open.

### Limits

| Files | Lines | Bytes |
| --- | --- | --- |
| Root `AGENTS.md` (outside Lovable's block) | 15 to 175 | 5 KB |
| `README.md`, `PHILOSOPHY.md`, `MAP.md`, specs, lexicon, reference | 15 to 175 | 8 KB |
| Nested `AGENTS.md` | up to 60 | 3 KB |
| Decisions, boundary and feature READMEs | up to 175 | 8 KB |
| Ledger month file | no cap, a new file each month | |
| Generated files, archived plans | exempt | |

A file over its cap is split and the parent links to the parts. It is never trimmed to fit.

### Ledger

- One line per event: date, kind (decision, structure, rule, schema, dependency), what changed, a link to the file that owns it, and what it supersedes.
- Append-only. An old line is corrected by a new line that names it.
- A decision is accepted only when the ledger has its line.

### Links, warp points and breadcrumbs

- A warp point is a real markdown link to the one file that owns a fact, never a copy of the fact.
- Every `.ai/` file names its parent, so each one leads back to the root.
- Every governed file is reachable from the root `AGENTS.md` in three hops or fewer.

## Domain layout

```text
src/domain/
  README.md
  <domain>/
    AGENTS.md        local rules only
    README.md        what the domain owns
    index.ts         generated: the only entry other code imports
    <feature>/
      README.md
      feature.ts     authored: the manifest, what this feature provides
      schema.ts      authored: ArkType schemas and derived types
      <feature>.server.ts      authored when needed: the service
      <feature>.functions.ts   authored when needed: server functions
      hooks.ts       authored when needed
      plugin.ts      authored when needed
      ui/            authored when needed
      index.ts       generated
```

- File names follow TanStack Start: `*.functions.ts` and `*.server.ts` keep their meaning.
- Pages stay thin files in `src/routes/` that import a domain. Generating route files from manifests is tested in a later pass, not here.
- Import order becomes: tokens, generated output, `src/core/`, `src/lib/coldlight/`, `src/domain/`, `src/routes/`.
- A domain imports another domain only through its `index.ts`. A feature imports a sibling feature the same way.
- `src/domain/` ships with no product domain. The proof runs on a fixture domain inside the tests.

## Contracts

`src/core/contracts/` holds one base file per kind: feature, service, util, plugin, hook, ui.

Each base file has three parts:

- an ArkType schema for what a unit of that kind must declare
- a `define<Kind>()` function that checks it and returns the typed unit
- a contract test suite that any unit of that kind must pass, the same way adapter providers do today

Changing a kind for the whole platform means changing its one base file. The checks then list every unit that no longer fits.

## Generator

`devtools/scaffold/`, extractable like BeBop: it imports nothing from `src/` and takes its paths and templates from a config file at the project root.

- `bun run new <domain>/<feature>` writes the authored starting files from templates.
- `bun run gen` writes the generated files: each `index.ts`, the domain registry, and the file tree. Each carries a "generated" header.
- A drift check fails the build when running `gen` would change any file.

## Checks

Each is a fitness function in `devtools/fitness/` that writes SARIF, so BeBop's existing reader picks it up and attaches the remediation from the registry.

| Rule id | Fails when |
| --- | --- |
| `kb/required-file` | a required file is missing |
| `kb/size` | a file is outside its line or byte limit |
| `kb/taxonomy` | an `.ai/` file lacks its four fields or uses an unknown kind |
| `kb/link` | a link points at nothing |
| `kb/reachable` | a governed file is more than three hops from the root |
| `kb/ledger` | a ledger line is malformed, out of order, or an earlier line changed |
| `domain/shape` | a domain or feature has a missing or unexpected file |
| `domain/entry` | an import, alias or relative, reaches past an `index.ts` |
| `contract/define` | a unit file does not export a `define<Kind>()` result |
| `gen/drift` | generated files are stale |

`domain/entry` closes parking-lot item 6 and replaces `boundary/feature-entry`.

## Decisions accepted by approving this plan

- ADR-BEBOP-001, ADR-LAYOUT-001, ADR-GOV-001 as drafted in Pass 2.
- ADR-LAYERS-002: `src/domain/<domain>/<feature>/` replaces `src/features/`; adds `src/core/`. Supersedes ADR-LAYERS-001.
- ADR-KB-001: required files, taxonomy, limits, ledger and link rules.
- ADR-CONTRACT-001: one base file per kind; generated plumbing is committed and drift-checked.

ADR-PLATFORM-001 stays proposed because its open questions are unanswered.

## Build order

Each step starts by regenerating the file tree and ends with the full gate and a ledger line.

1. **Knowledge base.** Move `docs/` into `.ai/`, write the missing files, add the four fields, turn pointers into links, start the ledger, update `AGENTS.md`. Add the six `kb/` checks.
2. **Domain and contracts.** Remove `src/features/`, add `src/domain/` and `src/core/contracts/` with the six base files and their suites. Add the `domain/` and `contract/` checks.
3. **Generator.** Build `devtools/scaffold/`, the `new` and `gen` commands and the drift check.
4. **Proof.** In a fixture domain: scaffold a feature, generate, pass the gate, render its UI unit in a test, act on it and assert the result. Then break each rule in turn and confirm the build fails with BeBop's message for that rule. Then confirm the home page still loads in the browser.

Stop after step 4.

## Technical details

- Fitness functions and the scaffolder are plain TypeScript run with bun, validated with ArkType schemas kept inside each devtool.
- BeBop's config gains the fitness SARIF files as sources. No detection logic enters BeBop.
- `kb/ledger` compares against the last commit when git is available and reports "not checked" otherwise, never a pass.
- Biome: `boundary/feature-entry` is removed; `boundary/coldlight-upward` gains `src/domain/`; a new `boundary/core-upward` stops `src/core/` importing domains or routes.
- Existing governance tests are updated for the moved paths and must still fail when their rule is switched off.

## Not confirmed

- Whether the generator and fitness steps run cleanly in Lovable's publish build. Only the sandbox build is tested, which is why generated files are committed.
- Whether a failed build's message reaches the AI without the gate being run by hand. Unchanged from Pass 2.
