<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0011: RenderForge and the token pipeline (ADR-COLDLIGHT-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 3a plan

## Decision

- Style values are authored only in `tokens/`, as DTCG JSON, in three tiers: primitive (raw values), semantic (references), component (scoped to one kind).
- Style Dictionary is the only writer of style output. RenderForge is its config and hooks; it does not reimplement parsing, reference resolution, transforms or file writing.
- The output (`src/styles/tokens.css`, `src/lib/coldlight/generated/`) is committed and checked for drift.
- The build side lives in `devtools/renderforge/` as TypeScript, not in `scripts/` as delivered, because devtools are extractable and import nothing from `src/`. The config stays at the root as `style-dictionary.config.mjs`.
- `style-dictionary` 5.8.1 is added as a development dependency. It brings Prettier in as its own dependency; the project still never adds or runs Prettier itself.

## Why

One authored source keeps every style value reviewable and platform-neutral, and lets a tool, not memory, say when a value is wrong. Committed output is what the preview uses and what a check can compare.

## Invariants

- A primitive never references; a semantic token always does; every token has a type and a lowercase, hyphenated name.
- A generated file is never edited by hand.

## Checks

Rules RF001 to RF004, RF100 and RF900, read by BeBop; `src/test/devtools/renderforge.test.ts`.

## Supersedes

Nothing. It builds the token step that 0005 named as direction.
