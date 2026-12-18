<!-- kind: ledger | parent: ../MAP.md | owner: project | status: enforced -->

# Ledger

The dated, append-only record of what changed. One file per month, named `<year>-<month>.md`.

## Format

One table row per event:

| Column       | Holds                                                                   |
| ------------ | ----------------------------------------------------------------------- |
| Date         | `YYYY-MM-DD`, inside the file's month, never earlier than the row above |
| Kind         | decision, structure, rule, schema or dependency                         |
| What changed | One sentence                                                            |
| Owner        | A link to the file that owns the fact                                   |
| Supersedes   | What this replaces, or `none`                                           |

## Rules

- Append only. A wrong row is corrected by a new row that names it.
- A decision is accepted only when a `decision` row links to it.
- Month files have no size cap; a new month starts a new file.

Check: `kb/ledger`. It compares each month with the last commit. Where git is not available the comparison is reported as not checked, never as passed.

## Months

- [2026-12](2026-12.md)
