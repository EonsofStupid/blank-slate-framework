<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->

# Knowledge base

The files that hold what the project knows, and the checks that keep them small, linked and current. Decision: [`.ai/decisions/0008-knowledge-base.md`](../decisions/0008-knowledge-base.md).

## Required files

| File                                                | Kind        | Job                                        |
| --------------------------------------------------- | ----------- | ------------------------------------------ |
| [`AGENTS.md`](../../AGENTS.md)                      | rules       | What holds on every message, plus pointers |
| [`README.md`](../../README.md)                      | orientation | For people: what this is, how to run it    |
| [`.ai/MAP.md`](../MAP.md)                           | orientation | Which file answers which question          |
| [`.ai/PHILOSOPHY.md`](../PHILOSOPHY.md)             | principles  | The principles that settle a tie           |
| [`.ai/specs/architecture.md`](architecture.md)      | spec        | Layers and who may import whom             |
| [`.ai/lexicon/README.md`](../lexicon/README.md)     | lexicon     | What each word means                       |
| [`.ai/decisions/README.md`](../decisions/README.md) | decision    | The index of accepted decisions            |
| [`.ai/ledger/README.md`](../ledger/README.md)       | ledger      | The index of ledger months                 |
| [`.ai/parking-lot.md`](../parking-lot.md)           | open        | What is undecided and what it blocks       |

A major boundary also has an [`AGENTS.md`](../../AGENTS.md) holding only what differs there, and a [`README.md`](../../README.md) stating its job. The list of boundaries is in [`.ai/specs/structure.md`](structure.md).

A file named System.md is not used: no tool reads it, and [`AGENTS.md`](../../AGENTS.md) does that job.

## Taxonomy

Every file under [`.ai/`](../) opens with one comment line holding four fields:

```text
<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->
```

A comment is used rather than YAML front matter because Biome's markdown formatter rewrites front matter as body text.

- `kind`: rules, orientation, principles, spec, decision, plan, ledger, reference, lexicon, open.
- `parent`: the file one hop closer to the root, as a path relative to this file.
- `owner`: who may change it. `owner` means the person who owns the project; `project` means anyone following the rules; `generated` means a tool.
- `status`: enforced, partial, guidance, proposed, open, accepted, superseded, generated, record.

[`AGENTS.md`](../../AGENTS.md) and [`README.md`](../../README.md) files are classified by name and carry no fields, so Lovable reads them unchanged.

## Limits

| Files                                                                                                                              | Lines     | Bytes  |
| ---------------------------------------------------------------------------------------------------------------------------------- | --------- | ------ |
| Root [`AGENTS.md`](../../AGENTS.md), outside Lovable's block                                                                       | 15 to 175 | 5 KB   |
| Root [`README.md`](../../README.md), [`.ai/MAP.md`](../MAP.md), [`.ai/PHILOSOPHY.md`](../PHILOSOPHY.md), specs, lexicon, reference | 15 to 175 | 8 KB   |
| Nested [`AGENTS.md`](../../AGENTS.md)                                                                                              | up to 60  | 3 KB   |
| Every other governed file                                                                                                          | up to 175 | 8 KB   |
| Ledger month files, generated files                                                                                                | exempt    | exempt |

A file over its cap is split and its parent links to the parts. It is never trimmed to fit. The numbers live in [`fitness.config.json`](../../fitness.config.json).

## Links

- A warp point is a markdown link to the one file that owns a fact, never a copy of the fact.
- Every link resolves, including its `#heading`.
- A backticked path to a `.md` file that does not exist is a dead pointer. Decisions, the ledger and plans are history and are exempt.
- Every governed file is reachable from the root [`AGENTS.md`](../../AGENTS.md) in three hops or fewer.

## Redirects

A path that moved and is still named by something that cannot be changed, such as a workspace skill, gets a stub at the old path. Decision: [`.ai/decisions/0010-redirect-stubs.md`](../decisions/0010-redirect-stubs.md).

- A stub is generated from the redirects list in [`scaffold.config.json`](../../scaffold.config.json) and holds one link to the new home. How it is written is in [the generation spec](generation.md).
- `docs/` holds only stubs. Knowledge is never written there.
- Stubs are reached from [Lovable constraints](../reference/lovable-constraints.md), which says why each exists.

## Ledger

The format and its rules are in [`.ai/ledger/README.md`](../ledger/README.md).

## Checks

| Must                                                                                     | Rule               |
| ---------------------------------------------------------------------------------------- | ------------------ |
| Every required file exists                                                               | `kb/required-file` |
| Every file is inside its line and byte limit                                             | `kb/size`          |
| Every [`.ai/`](../) file has its four fields with known values and a parent that exists  | `kb/taxonomy`      |
| Every link and pointer resolves                                                          | `kb/link`          |
| Every governed file is within three hops of the root                                     | `kb/reachable`     |
| A file under `docs/` is a generated redirect stub                                        | `kb/redirect-only` |
| The ledger is well formed, ordered and append-only; every accepted decision has its line | `kb/ledger`        |

All seven are fitness functions in [`devtools/fitness/`](../../devtools/fitness/), read by BeBop. Proven by [`src/test/devtools/fitness-kb.test.ts`](../../src/test/devtools/fitness-kb.test.ts).
