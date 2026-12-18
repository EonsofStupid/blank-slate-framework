<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0014: Platform-generated Supabase files (ADR-ADAPTER-003)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 3a plan

## Decision

- Connecting Supabase made Lovable write `src/integrations/supabase/` and add one import to `src/start.ts`. Those files are the platform's: never edited, left out of lint and format.
- They are imported only inside `src/adapters/db/providers/`, and by `src/start.ts`, which the platform wires itself.
- No Supabase provider, table or sign-in is built by this decision.

## Why

The generated client imports the Supabase SDK outside an adapter, which failed the gate the moment the connection was made. Exempting the folder and fencing who may import it keeps the adapter rule true for everything a person writes.

## Invariants

- App code reaches Supabase through the `dbAdapter` contract only.

## Checks

Lint rule `boundary/platform-generated`; `src/test/governance/boundaries.test.ts`.

## Supersedes

The "known follow-up" note in the adapters spec, which is now settled.
