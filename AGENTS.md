<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

# Project rules

Governance comes first: a rule here outranks habit, templates and generated defaults.

## Go to

- [Map](.ai/MAP.md): which file answers which question.
- [Tasks](.ai/TASKS.md): what to read first for the task in hand.
- [Structure](.ai/specs/structure.md): who owns each folder.
- [Philosophy](.ai/PHILOSOPHY.md): what settles a tie.
- [Lovable constraints](.ai/reference/lovable-constraints.md): what the platform fixes, and our way around it.
- [Ledger](.ai/ledger/README.md): what changed and when.
- [Parking lot](.ai/parking-lot.md): what is undecided.

## Blank start

- Nothing from a template stays unless a decision in [`.ai/decisions/`](.ai/decisions/) chose it. Why: structure is deliberate, not inherited.
- No shadcn/ui: no `components.json`, no `src/components/ui`, no Radix/cva/tailwind-merge helpers pulled in for it. Why: the UI system is authored in its own pass.

## Adapters (dependency-agnostic layer)

- Every external dependency sits behind an adapter: `dbAdapter` (Supabase, Postgres, Neon), `authAdapter` (Supabase Auth), `kpiAdapter` (ClickHouse, DuckDB), `aiAdapter` (Anthropic, OpenAI). Why: providers must be swappable by configuration.
- App code imports only `@/adapters/<name>`. Provider SDKs are imported only inside `src/adapters/<name>/providers/`. Why: one leak makes a swap a rewrite.
- Every provider passes the adapter's contract suite in [`src/test/adapters/`](src/test/adapters/). Why: the suite is the definition of "swappable".
- A new external dependency needs a new adapter or a decision explaining why not.
- A borrowed UI or state library has one owning folder, `src/adapters/<name>/`; nothing else imports it. Check: `boundary/library-owner`.

## ColdLight

- Style values are authored only in [`tokens/`](tokens/) as DTCG JSON; `bun run tokens:build` writes the output, which is committed. Spec: [ColdLight](.ai/specs/coldlight.md). Checks: `RF001` to `RF900`, `style/authored-css`.
- No authored CSS: component rules come from [recipes](.ai/specs/coldlight-recipes.md). Tailwind: layout only (guidance).

## Validation

- Runtime validation uses ArkType only; Zod is never added. Read [`.ai/reference/arktype.md`](.ai/reference/arktype.md) before writing a schema.
- Schemas are defined at module scope; types are derived from schemas, not duplicated. Server functions validate with `assertInput(schema)`.

## Lint, format, types

- Biome 2.x only; ESLint and Prettier are never added. Rule changes go in [`biome.json`](biome.json) and [`.ai/reference/biome.md`](.ai/reference/biome.md).
- Gate for every change: `bun run check`, `bun run lint:ci`, `bun run typecheck`, `bun run test`, `bun run bebop`.
- When BeBop fails, fix the code at the location it names. Never edit the rule, its configuration or the registry to make it pass.

## Structure

- Folder ownership is in [`.ai/specs/structure.md`](.ai/specs/structure.md); a new top-level folder needs a decision.
- Import order: [`tokens/`](tokens/), generated output, [`src/core/`](src/core/), [`src/lib/coldlight/`](src/lib/coldlight/), [`src/domain/`](src/domain/), [`src/routes/`](src/routes/). Why: lower layers must not learn about higher ones.
- Code lives in `src/domain/<domain>/<feature>/` and is imported only through a generated entry: `index.ts`, or `index.server.ts` on the server. Why: private files can change without breaking callers.
- Every service, util, plugin, hook and UI unit is built with its define function from `@/core/contracts`. Why: one base file per kind keeps a platform-wide change to one edit.
- Generated files are never edited: change the source and run `bun run gen`. A new feature starts with `bun run new <domain>/<feature>`.
- Devtools live in `devtools/<name>/` and import nothing from `src/`. Why: they must be extractable.
- Tests live in [`src/test/`](src/test/), never in [`src/routes/`](src/routes/). Governance tests must keep failing when a rule here is broken.

## Knowledge base

- The rules for these files are in [`.ai/specs/knowledge-base.md`](.ai/specs/knowledge-base.md): required files, four fields, size caps, links that resolve.
- One fact lives in one file; link to it, never copy it.
- A nested `AGENTS.md` holds only what differs in its folder.
- Old paths are served by generated stubs listed in [`scaffold.config.json`](scaffold.config.json); `docs/` holds nothing else.
- Every "must" names the check that enforces it; a rule with no check is labelled guidance.

## Records

- Decisions: one numbered file in [`.ai/decisions/`](.ai/decisions/), never rewritten; a new one names what it supersedes.
- The AI writes a decision or edits this file only when an approved plan lists the change. Otherwise it proposes in [`.ai/plans/`](.ai/plans/) and stops.
- Notable changes (decisions, structure, rules, schemas, dependencies): one row in [`.ai/ledger/`](.ai/ledger/), append-only.
- Build plans are produced in passes: [pass protocol](.ai/specs/pass-protocol.md).

## Platform before products

- Host and provider-catalog contracts carry no product names. Why: every product reuses them.
- Lovable hosting is always supported.
