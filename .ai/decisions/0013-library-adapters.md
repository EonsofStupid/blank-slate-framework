<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0013: Borrowed libraries have one owning folder (ADR-ADAPTER-002)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 3a plan

## Decision

- Added on 2026-12-18: `motion` 15.0.3, `@xyflow/react` 13.1.0, `@tanstack/react-table` 9.3.1, `zustand` 5.1.0, `jotai` 3.1.0, `@tanstack/react-pacer` 0.24.1, `@tanstack/react-hotkeys` 1.0.1. `@xyflow/react` is installed rather than `reactflow`, which is the old package name.
- Each has one owning folder: `src/adapters/motion/`, `flow/`, `table/`, `state/` (Zustand for global state, Jotai for component atoms), `pacing/`, `hotkeys/`. Nothing else imports the package.
- This is a library adapter. It needs its folder and the lint rule, and no provider-neutral contract, provider registry or contract suite. A service adapter keeps all three.
- The wrapper is written when the first component needs it. An unused wrapper is not written ahead of time.
- ColdLight may import a library adapter.

## Why

These libraries are already headless, so a neutral contract over them would be invented, not discovered. One owning folder still means replacing a library changes one folder.

## Invariants

- A borrowed library's package name appears in one folder.

## Checks

Lint rule `boundary/library-owner`; `src/test/governance/boundaries.test.ts`.

## Supersedes

Nothing. It is the "decision explaining why not" that the adapter rule in the root rules allows.
