<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0009: One base file per kind; generated plumbing (ADR-CONTRACT-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2b plan

## Decision

- Six kinds of unit exist: feature, service, util, plugin, hook, ui. Each has one base file in `src/core/contracts/` exporting a define function, a schema and a suite.
- A base file is a function, not a class to extend.
- A person writes the manifest, the schemas and the units. Entry files, registries and indexes are generated.
- Generated files are committed and checked for drift. Nothing is generated at runtime.

## Why

Code invented at runtime cannot be typechecked, reviewed or read by the AI. A committed file that a check keeps current can.

## Invariants

- A unit is only what a define function returned.
- A generated file is never edited by hand.
- Generation covers plumbing only. Business logic is always authored.

## Checks

Fitness rule `contract/define`; scaffold rule `gen/drift`; the suites in `src/test/contracts/`.

## Supersedes

Nothing.
