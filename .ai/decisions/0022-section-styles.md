<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0022: A section style is a generated block of re-pointed tokens (ADR-COLDLIGHT-005)

Date: 2026-12-20
Status: accepted, by the owner's approval of the Pass 4a plan

## Decision

- A section style is one file in `tokens/section-styles/` that points shared tokens at other tokens. It holds references only.
- The token build writes each style as one block in `src/styles/section-styles.css`, scoped to `data-cl-section-style`. Nobody writes the block.
- `data-cl-section-style` joins `data-cl-component` and `data-cl-part` as an attribute elements are selected by. The resolver returns it.
- Every block declares the same variables, and declares again any token built on one it re-points.
- A part drawn outside its section carries the attribute itself.
- Every style sets, and differs from every other style in, each required category: shape, depth, material and type.

## Why

A kind's tokens are already declared on its own element (0017), so a value set on an ancestor reaches it. Generating the block keeps "the AI never writes CSS" checkable, and lets the build close two traps a hand-written scope leaves open: a nested style inheriting from the outer one, and a variable computed on the page root keeping the root's value. Requiring four categories makes "not color alone" a failing build.

## Invariants

- No section style holds a number or a color.
- No kind names a style.

## Checks

RF400, RF401, RF402, RF900; the tests listed in [the section-styles spec](../specs/coldlight-section-styles.md#checks).

## Supersedes

Nothing. It adds one attribute to the list in [0017](0017-recipes-generate-component-rules.md).
