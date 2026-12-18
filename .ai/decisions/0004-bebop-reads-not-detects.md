<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0004: BeBop reads, it does not detect (ADR-BEBOP-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2b plan

## Decision

BeBop reads other tools' machine output (SARIF first), looks each rule up in a registry, emits one XML message in one shape, fails the build with it, and logs the event and its outcome.

## Invariants

- BeBop contains no detection logic.
- A tool whose output cannot be read is a failure, never a pass.
- A finding with no registry entry is reported, never dropped.

## Checks

`src/test/devtools/bebop.test.ts` and `src/test/governance/bebop-registry.test.ts`.

## Supersedes

Nothing.
