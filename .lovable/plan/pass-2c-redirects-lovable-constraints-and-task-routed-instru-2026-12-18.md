# Pass 2c: redirects, Lovable constraints and task-routed Instructions

## What I understood

1. The two workspace skills still point at `docs/reference/biome.md`, `docs/reference/arktype.md` and `docs/JOURNAL.md`. You cannot change them, so the old paths should lead to the new ones instead of being dead.
2. `AGENTS.md` should carry a clean list of direct, project-relative links so any location is one hop away.
3. One file records what Lovable fixes for us and what we do about each limit, starting with the skills that cannot be repointed.
4. The Instructions box becomes an experiment: text that sends the AI to the right files for the task in hand.

## Where this differs from common practice

- Markdown has no real redirect. The practice is a "moved" stub: a tiny file at the old path whose only content is a link to the new home. That is what I will build.
- A stub that can be edited becomes a second home for the fact. So stubs are generated from a list and guarded by the drift check; nobody writes in them.
- `docs/JOURNAL.md` is a path the skills are told to *write* to. Its stub says: do not write here, add a ledger row at the linked file.
- Instructions are limited to 10,000 characters, are edited only by you, and are not reliably followed in very long conversations. So they should hold routing only, never rules. Rules stay in `AGENTS.md`, which is read on every message anyway.
- "A file generated" for the constraints: I read this as "created". Each row is a fact someone verified, so it is written by hand. Only the stubs and the Instructions text are machine-generated. Say so if you meant otherwise.

## What gets built

### 1. Redirect stubs

- A `redirects` list in `scaffold.config.json`: old path, new path, and an optional note.

```text
docs/reference/biome.md    ->  .ai/reference/biome.md
docs/reference/arktype.md  ->  .ai/reference/arktype.md
docs/JOURNAL.md            ->  .ai/ledger/README.md   (note: add a ledger row, do not write here)
```

- `bun run gen` writes each stub: generated header, one line "Moved", one relative link, the note.
- Adding a redirect later is one line in the list.

### 2. Task routes

- New `.ai/TASKS.md`: one table, "When you are doing X, read these first", with relative links. Rows to start: writing a schema, changing a lint rule, adding a feature, adding a provider, changing a rule or decision, recording a change, planning a pass, fixing a BeBop failure, working on the phone app, anything Lovable limits.
- `AGENTS.md`: the "Start here" sentence becomes a short "Go to" list of direct links (map, tasks, structure, philosophy, constraints, ledger, parking lot). It stays inside its 5 KB cap; if it does not fit, the list shrinks rather than the cap moving.
- `.ai/MAP.md` gains one row for the tasks file and one for the constraints file. It is near its cap, so the "What is being built now" row is shortened to a link to the plans folder.

### 3. Lovable constraints

New `.ai/reference/lovable-constraints.md`, one table: constraint, how we know, what we do about it, status (verified or unverified). First rows:

- Workspace skills cannot be edited by the AI, and here not by you either: old paths are served by redirect stubs.
- Read automatically: root `AGENTS.md`, a nested `AGENTS.md` when working in its folder, the memory index, Instructions. Everything else needs a link.
- Instructions: 10,000 characters, owner-edited only, weaker in long conversations.
- The check after each message is a typecheck, not a build, so a BeBop failure is not delivered on its own.
- The web app lives at the project root and runs with bun; a phone app lives in `expo/`.
- Lovable's block in `AGENTS.md`, the route tree, the lockfile and database migrations are platform-owned.
- Tests cannot create a git repository in the sandbox.
- Publish build with BeBop on: unverified (links to the parking lot rather than repeating it).

### 4. Instructions experiment

- `bun run gen` writes `.ai/reference/instructions.md` from the tasks table, with paths rewritten from the project root, under 10,000 characters. You paste it into Project settings > Instructions. I cannot write that box.
- Measure: after you paste it, I run three unrelated small tasks in fresh messages and record which files were read first, with and without the text. Result goes in `.ai/plans/pass-2c-proof.md`. This is an observation, not an automated check, and is labelled guidance.

## Checks

| Must | Rule |
| --- | --- |
| Every stub matches the redirects list | `gen/drift` (existing) |
| Every redirect target and every tasks link resolves | `kb/link` (existing) |
| Stubs, tasks and constraints are within three hops of the root | `kb/reachable` (existing) |
| A file under `docs/` that is not a listed stub | new `kb/redirect-only` |
| The Instructions text is within 10,000 characters | `kb/size` (new size entry) |

Each is proven by a test that breaks it and by one run against the real repo, as in Pass 2b.

## Accepted by approving this plan

- Decision 0010: `docs/` returns only as generated redirect stubs. Supersedes the part of 0006 that removed `docs/` outright.
- The `AGENTS.md` edit described in section 2, plus one line: "Old paths are served by generated stubs listed in `scaffold.config.json`".
- Ledger rows for the decision, the new rule and the structure change.

## Technical details

- `devtools/scaffold/`: `schema.ts` gains `redirects` and `instructions`; `plan.ts` plans stub files and the Instructions file; templates `devtools/templates/redirect/stub.md.tpl` and `instructions.md.tpl`.
- `devtools/fitness/checks/kb.ts`: `kb/redirect-only`, reading the redirects list from `fitness.config.json` (`kb.redirectRoots: ["docs/"]`); stubs and the Instructions file added to the size exemptions or given their own entry.
- `devtools/rules/registry.json`: the new rule with its remediation.
- Tests: `src/test/devtools/scaffold.test.ts` (stub written, edited stub = drift, removed list entry removes the stub), `fitness-kb.test.ts` (hand-written file under `docs/` fails; dead redirect target fails; over-long Instructions fails).
- Gate: `bun run check`, `lint:ci`, `typecheck`, `test`, `bebop`, then a real build.

## Not in this pass

- Changing the workspace skills themselves: only you can, in Settings > Skills. The stubs make that optional.
- Any app or UI work.
