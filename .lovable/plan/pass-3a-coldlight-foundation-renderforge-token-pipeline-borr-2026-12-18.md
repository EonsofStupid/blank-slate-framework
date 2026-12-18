# Pass 3a: ColdLight foundation, RenderForge token pipeline, borrowed libraries

Starts from the file tree generated today (`bun run gen`). Covers the dependency installs, Milestone 1 of your spec, the folder structure for tokens and components, and the decisions. It stops at Milestone 1's acceptance list, as the spec requires. Milestones 2 and 3 are later passes.

## What I found before planning

- The gate is red right now. Connecting Supabase wrote `src/integrations/supabase/` (7 files), and four of them import the Supabase SDK outside an adapter: 6 lint errors, BeBop fails. This pass fixes it.
- The Supabase SDK is already installed at the latest version (2.120.1). The connection also added `drizzle-kit`, `drizzle-orm` and `postgres` as dev dependencies.
- Your scaffold's token build runs here. In a temporary copy: 6 tests pass, the build writes 3 files, the check prints "Generated files are fresh", RF002 and RF900 both fail with exit code 1. So route 1 in section 6 of the spec (Lovable runs the script and commits) works in the sandbox. Whether the publish build can do it is still open.
- Milestone 4 (one BeBop feedback path) is already built and proven from Pass 2 and 2b. It is not repeated.

## Where your direction differs from common practice

1. **Style Dictionary compiles values, not component styles.** It writes variables. Something must still write the rules that use them, and hover or focus cannot be expressed inline. "AI never writes CSS" therefore needs RenderForge to generate a component stylesheet from recipe JSON, which is custom code on top of Style Dictionary, not its standard use. That design belongs to Milestones 2 and 3; this pass records it as open.
2. **`reactflow` is the old package** (last release 2024). The maintained one is `@xyflow/react`. I install that.
3. **Wrapping state, table and hotkey libraries behind an adapter is unusual.** Most teams import them directly, because they are already headless. I keep your rule in a lighter form: one owning folder per library, enforced by lint, with no provider-neutral contract invented before the first real use.
4. **The spec says "add no dependency this spec does not name"** and "do not write decisions or AGENTS.md". Your message asks for both, so your message wins; approving this plan is the approval those rules ask for.
5. **Style Dictionary pulls in Prettier as its own dependency.** We still never add it or run it ourselves.

## Installs (exact versions)

| Package | Version | Owning folder |
| --- | --- | --- |
| `style-dictionary` (dev) | 5.8.1 | `devtools/renderforge/` |
| `motion` | 15.0.3 | `src/adapters/motion/` |
| `@xyflow/react` | 13.1.0 | `src/adapters/flow/` |
| `@tanstack/react-table` | 9.3.1 | `src/adapters/table/` |
| `zustand`, `jotai` | 5.1.0, 3.1.0 | `src/adapters/state/` |
| `@tanstack/react-pacer` | 0.24.1 | `src/adapters/pacing/` |
| `@tanstack/react-hotkeys` | 1.0.1 | `src/adapters/hotkeys/` |
| `@supabase/supabase-js` | 2.120.1, already present | `src/adapters/db/providers/` |

Each new folder holds a README only. Lint stops any import of the package from outside its folder, so the first component that needs one must write the wrapper there. No wrapper is written before it has a user.

## Supabase files

- `src/integrations/supabase/` is treated as platform-generated: excluded from lint and format, never edited.
- Only `src/adapters/db/providers/` may import from it. Lint rule and BeBop registry entry added, with a test that breaks it.
- No Supabase db provider, table or sign-in is built in this pass; you asked for the install only.
- `supabase/migrations/` belongs to the platform, so the scaffold's README for it is not copied.

## What the scaffold becomes in this project

| Scaffold | Here | Why |
| --- | --- | --- |
| `tokens/` | copied as is, plus README-only `component/`, `recipes/`, `section-styles/`, `themes/` | matches our layout |
| `scripts/renderforge/*.mjs` | `devtools/renderforge/*.ts` | devtools live in `devtools/`, are TypeScript, and import nothing from `src/` |
| its `node --test` tests | `src/test/devtools/renderforge.test.ts`, the same six cases plus build, check, RF002 and RF900 on a temp project | tests live in `src/test/` |
| `style-dictionary.config.mjs` | kept at the root | read by the build and the check |
| `src/styles/tokens.css`, `src/lib/coldlight/generated/` | produced here by `bun run tokens:build`, not copied | output must come from our own build |
| `src/lib/coldlight/{resolver,primitives,components,patterns,templates}/` | README-only folders | structure now, code in later milestones |
| lexicon (15.5 KB) | split into files under `.ai/lexicon/`, each under the 8 KB cap | size rule |
| the spec | `.ai/specs/coldlight.md`, paths corrected | one home |
| `ADR-BEBOP-001` | decision 0012 below | our numbering |
| scaffold `AGENTS.md`, `MAP.md`, `architecture.md`, `parking-lot.md`, `src/features/README.md` | not copied; new facts merged into our files | ours are newer; `src/features` was replaced by `src/domain` in decision 0007 |
| `.github/workflows/renderforge.yml` | not installed; parked | never run, and a bot pushing commits can collide with Lovable's own; route 1 works |
| `coldlight.config.json`, `.ai/chats/`, `.ai/research/` | not added | nothing reads them yet |

Scripts: `tokens:build`, `tokens:check`, `tokens:test`. `tokens:check` also becomes a BeBop source, so a stale or invalid token fails the build with the same XML message as every other rule. Rules RF001 to RF004 and RF900 go in the registry with their fixes.

## The rule "AI never writes CSS", in stages

A rule with no check is guidance, so it arrives as checks become possible.

| Stage | Check | When |
| --- | --- | --- |
| Token tiers, types, names | RF001 to RF004 | this pass |
| Generated files are never hand-edited | RF900 | this pass |
| No stylesheet exists except the entry file and generated output; the entry file holds only imports | new fitness rule `style/authored-css` | this pass |
| No raw value in a `style` prop | lint or fitness | Milestone 2, with the resolver |
| Tailwind classes are layout only (no color, type, shadow) | lint | Milestone 3, with the first component |

Until the last two exist, the full rule is written in `AGENTS.md` as guidance, labelled so.

## Demo on the home page

`src/styles.css` imports `./styles/tokens.css` once. The home page sets its background and text color from `--surface-page` and `--text-primary` through the generated `token()` helper. Nothing else on the page changes.

## Decisions accepted by approving this plan

- **0011 RenderForge and the token pipeline.** Style values are authored only in `tokens/` as DTCG JSON in three tiers; Style Dictionary is the only writer of style output; generated files are committed and drift-checked.
- **0012 BeBop is the sensor layer.** Brings in ADR-BEBOP-001 and extends 0004. Parts not built are marked so: a registry managed through a screen, and the fixed / evaded / abandoned outcomes (today's log records persisted and resolved).
- **0013 Borrowed libraries have one owning folder.** The table above; a service adapter keeps its contract, providers and suite, a library adapter needs only its folder and the lint rule. ColdLight may import library adapters.
- **0014 Platform-generated Supabase files.** Exempt from lint, importable only by the db providers.
- **0015 No authored CSS.** The staged table above, including the open design point about generated component styles.

Also changed: `AGENTS.md` (a short ColdLight section and the library-adapter line, inside its size cap), the map, task routes, structure and layout specs, the Lovable constraints file, ledger rows, and the parking lot (item 3 narrowed to the publish build; new items for inline CSS variables, generated component styles, and the GitHub workflow).

## Build steps

1. Supabase exemption and its test; gate green again.
2. Installs, owning folders, lint restrictions, a test that breaks each one.
3. RenderForge in `devtools/renderforge/`, tokens, config, scripts, tests, BeBop source and registry entries.
4. `style/authored-css` rule with its test.
5. Home page demo; knowledge-base files, decisions, ledger; `bun run gen`.
6. Verification, then the Milestone 1 acceptance report.

## Verification

- Full gate: `check`, `lint:ci`, `typecheck`, `test`, `bebop`, and a real build.
- Each new rule is broken on purpose in the real repo and must fail with its fix: RF001 to RF004, RF900, `style/authored-css`, each library import from outside its folder, the Supabase import rule. Each change is reverted.
- A browser test loads the home page and reads the computed background and text colors, comparing them with the values in the token JSON; changing a token and rebuilding must change the page. The screenshot is inspected.
- Milestone 1's seven acceptance items are reported one by one as pass or fail with the output.

## Not in this pass

The resolver, the button, recipes with content, any Supabase table or sign-in, the phone output, and the GitHub workflow.
