# Pass 3c: a gate that runs anywhere, and the records brought in line

No new features. Five record and tooling changes; nothing a visitor sees changes.

## What I found

- `tsgo` runs here only because Lovable's sandbox has it installed globally (`/node_modules/@typescript/native-preview`, version `7.0.0-dev.20260707.2`). It is not in `package.json`, so a clone has no such binary.
- `tsc --noEmit` also passes here today (3.9 s against 1.1 s).
- There is no `.github/` folder and no `engines` field.
- The gate scripts start `bun` and `node` directly; `node` is handed `.ts` files, which needs Node 22.18 or newer.
- `data-kind` appears once, in `.ai/lexicon/styling-contract.md` line 13. The recipes spec, the generator and the stylesheet already use `data-cl-component` and `data-cl-part`.
- Parking-lot 5 is the open tenancy question. `src/ops/` and a factory folder do not exist.

## Where this differs from common practice

- `engines` is advisory: bun and npm do not refuse to install on a wrong version. The workflow installs the pinned versions, and the governance test is what makes the field mean something.
- `tsgo` is a nightly preview of the TypeScript 7 compiler. Pinning it exactly is the usual way to depend on it; `typescript` stays installed because editors and other tools read it.

## 1. Typecheck on a clone

- Add `@typescript/native-preview` at exactly `7.0.0-dev.20260707.2` as a development dependency. The script stays `tsgo --noEmit`, so Lovable and a clone run the same checker.
- Add `engines`: `node >=22.18.0`, `bun >=1.2.0`.
- New `src/test/governance/gate-scripts.test.ts`. For the gate scripts (`check`, `lint:ci`, `typecheck`, `test`, `bebop`, `build`) and every script they start with `bun run`, the first word of each command must be a binary that a declared dependency provides (read from that package's own `bin` field) or a runtime named in `engines`. It also fails when a gate script named in `AGENTS.md` is missing from `package.json`.
- Broken on purpose: remove the dependency; rename a script's binary; remove `node` from `engines`. Each must fail, then be restored.
- Proof on a clone: copy the tracked files to a temporary folder with no global binaries on the path, install from the lockfile, run `bun run typecheck`.

## 2. GitHub Actions workflow

- `.github/workflows/gate.yml`, on `push` and `pull_request`, `permissions: contents: read`, no token with write access, no commit or push step.
- Steps: checkout, Node and bun at pinned versions, `bun install --frozen-lockfile`, `bun run check`, `bun run lint:ci`, `bun run typecheck`, `bun run test`, `bun run bebop`, `bun run build`, then fail if `git status --porcelain` shows any change (a stale generated file or unformatted source fails the run instead of being fixed by it).
- A governance test reads the workflow: read-only permissions, both triggers, every gate script present, no `git commit`, `git push` or write permission.
- What I cannot do: run it. I can write the file and rehearse its steps in a clean copy here; whether it runs on GitHub, and whether Lovable's GitHub link is allowed to push a workflow file, will be on the "not verified" list.
- Parking-lot 19 (a bot that regenerates token output) is reworded: the workflow checks freshness and never regenerates.

## 3. Lexicon in line with decision 0017

- `styling-contract.md`: "Kind" becomes "carried on `data-cl-component`; a part on `data-cl-part`". Decision 0017 is not edited.
- Search every `.ai/` file, folder README and `AGENTS.md` for `data-kind` and any other attribute name that disagrees with 0017; fix what is found and list it in the pass record.

## 4. Decision 0020: a deployed site stands alone

- Each deployed site has its own database and its own instance.
- It is linked to a multi-site dashboard, and its owner can disconnect it.
- A site imports nothing from the factory or from ops.
- Status of the import rule: guidance. No such folders exist, so no check is written; a new parking-lot item names the check to add when the first of them is created.
- Parking-lot 5 is removed. `hosting-and-providers.md` and `architecture.md` link to the decision instead of calling tenancy open. Nothing is built.

## 5. Pass protocol

- `.ai/specs/pass-protocol.md`, guidance: plan first and wait for approval; one pattern per pass; each new rule broken on purpose and restored; gate and build shown as output; a "not verified" list in every report; stop when a step cannot be done inside the rules and say which rule.
- A row in the map; "Planning a pass" in the task routes reads it first. The Instructions text regenerates, so it needs pasting again.
- `AGENTS.md`: the existing line "Build plans are produced in passes" links to the spec. No other rule is added there.

## Records

- Decision 0020 (above) and decision 0021: gate scripts name only binaries from declared dependencies or `engines`; the workflow never commits.
- Ledger rows, the decisions index, `.ai/reference/biome.md` where it names the gate, `.ai/plans/pass-3c.md` with the broken-rule table, the outputs and the "not verified" list.

## Technical details

- Files added: `.github/workflows/gate.yml`, `src/test/governance/gate-scripts.test.ts`, `.ai/specs/pass-protocol.md`, `.ai/decisions/0020-*.md`, `.ai/decisions/0021-*.md`, `.ai/plans/pass-3c.md`.
- Files changed: `package.json` (one dependency, `engines`), the lockfile through `bun add`, the lexicon file, parking lot, map, task routes, generated instructions and file tree, two specs, `AGENTS.md` (one link), ledger.
- `.github/` is a new top-level folder; decision 0021 covers it and `structure.md` gains its row.
- If the workflow's build needs values from `.env`: that file is already tracked, so no secrets are added.

## Done when

`bun run check`, `lint:ci`, `typecheck`, `test`, `bebop` and `bun run build` pass, pasted as output in the report, with the clean-copy typecheck beside them.
