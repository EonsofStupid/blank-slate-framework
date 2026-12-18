<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0001: Blank start, no shadcn/ui

Date: 2026-12-18
Status: accepted

## Decision

The project starts from an empty repository. The platform scaffold is created only because it is the supported way to get a runnable web app, and is then stripped to one empty page. shadcn/ui and everything installed for it are removed.

## Why

Structure, governance and the UI system are to be chosen deliberately, not inherited from a template.

## Consequences

- The UI system is authored from scratch in Pass 3.
- Tailwind v4 remains as the styling engine with an empty theme (assumption, open to reversal).
- Anything the scaffold reintroduces later must be removed or justified by a new decision.
