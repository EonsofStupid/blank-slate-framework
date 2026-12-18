<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0006: Governance lives in `.ai/` (ADR-GOV-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2b plan

## Decision

`docs/` is removed. Decisions move to `.ai/decisions/`, architecture notes to `.ai/specs/`, tool references to `.ai/reference/`, and the journal becomes the ledger in `.ai/ledger/`.

## Why

Governance had two homes, and the map had to say which one held what. One home means one place to look.

## Consequences

- Decisions 0001 to 0003 were moved unchanged. Paths they mention under `docs/` are history and now live under `.ai/`.
- `docs/architecture/overview.md` was dropped: its principles are in the philosophy file and its layers in the architecture spec.

## Supersedes

The Pass 1 rule that decisions, architecture notes and references live in `docs/`.
