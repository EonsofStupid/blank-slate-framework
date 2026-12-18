<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0008: Knowledge base (ADR-KB-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2b plan

## Decision

- A fixed set of files is required in every project, and an `AGENTS.md` plus a `README.md` at the root of every major boundary.
- Every `.ai/` file declares its kind, parent, owner and status.
- Every governed file has a line cap and a byte cap. The root set also has a 15-line minimum; nested files do not, so they are never padded.
- Change is recorded in an append-only ledger, one file per month.
- Pointers are links. Every link resolves and every file is within three hops of the root `AGENTS.md`.

## Invariants

- A file over its cap is split, never trimmed.
- A ledger row is never changed or removed.
- `System.md` is not created.

## Checks

Fitness rules `kb/required-file`, `kb/size`, `kb/taxonomy`, `kb/link`, `kb/reachable` and `kb/ledger`.

## Supersedes

`docs/JOURNAL.md` as the record of change.
