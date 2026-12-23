<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0031: A unit is a folder with a fixed file set; imports stop at a depth limit (ADR-COLDLIGHT-006)

Date: 2026-12-23
Status: accepted, by the owner's approval of the Pass 7a plan on 2026-12-23

## Decision

- Every unit of the UI library is one folder inside its layer, named after the unit. A component, a pattern and a template hold `<unit>.tsx`, `<unit>.examples.ts` and a generated `index.ts`; a primitive holds `<unit>.tsx` or `<unit>.ts` and a generated `index.ts`.
- A kind is five files: those three in `components/<kind>/`, plus its recipe and its tokens file. The token files stay in `tokens/`, the one folder Style Dictionary reads.
- `bun run new:kind <name>` and `bun run new:pattern <name>` write the authored files from templates; `bun run gen` writes every `index.ts`. Nobody places a library file by hand.
- A `.tpl` file is generator source and nothing else. A section-sized piece is a pattern, a whole page is a template, and a file name carries no `cl-` or `coldlight-` prefix: the folder already says where it is.
- Depth: anything another folder may import sits at most 4 folders deep, 5 inside `src/lib/coldlight/`. A deeper folder is private to the boundary above it.
- The token build writes each kind's parts, presets, variant values and states as types, and the resolver takes them.

## Why

The owner asked for boring, predictable files and folders that an AI cannot guess wrong, with a depth at which paths stop. A fixed set written by a command leaves nothing to guess, and a check that fails with the fix covers the cases the command does not. The lexicon already called a boundary a folder at most four levels deep; this makes it a rule with a check.

## What it costs

- A file per unit for examples, even when there is one example.
- A layer index re-exports every unit, so a name must be unique within its layer.
- Thirteen components, three patterns, one template and the primitives moved. Import paths outside ColdLight did not change.
- The plan named a fourth rule, `structure/feature-files`. It was not added: `domain/shape` already enforces the feature file set and every feature passes it, and one fact has one check.

## Checks

Fitness `structure/kind-files`, `structure/kind-pair`, `structure/kind-entry`, `structure/depth`; scaffold `gen/drift`; RF900 for `kinds.ts`. Tests: `src/test/devtools/fitness-structure.test.ts`, `src/test/devtools/scaffold.test.ts`, `src/test/coldlight/resolver.test.ts`. How it works: [kinds, units and the frame](../specs/coldlight-kinds.md).

## Supersedes

The flat `components/<kind>.tsx` layout of [0017](0017-recipes-generate-component-rules.md) and [0024](0024-showcase-frame-and-kinds.md); their other choices stand.
