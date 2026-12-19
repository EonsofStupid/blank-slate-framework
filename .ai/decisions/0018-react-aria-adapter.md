<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0018: React Aria has one owning folder (ADR-ADAPTER-003)

Date: 2026-12-19
Status: accepted, by the owner's approval of the Pass 3b plan

## Decision

- Added on 2026-12-19: `react-aria-components` 1.23.0, the version the owner's ColdLight project uses.
- Its owning folder is `src/adapters/aria/`. Nothing else imports `react-aria-components`, `react-aria` or `react-stately`.
- The adapter carries no look. It removes the two colors React Aria paints inline on the color wheel and replaces the wheel's spoken value, which React Aria takes from an HSL color name.
- ColdLight's primitives are the only callers.

## Why

Keyboard, pointer, focus and screen-reader behavior is the part of a component that is expensive to get right and the same in every design system. One owning folder means replacing the library changes one folder.

## Invariants

- The package name appears in one folder.

## Checks

Lint rule `boundary/library-owner`; `src/test/governance/boundaries.test.ts`; `src/test/coldlight/components.test.tsx`.

## Supersedes

Nothing. It applies 0013 to one more library.
