<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0015: No authored CSS (ADR-COLDLIGHT-002)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 3a plan

## Decision

- The goal is that the AI never writes CSS: style values are authored as tokens and Style Dictionary writes the output.
- The rule arrives in stages, each with its check. Enforced now: token rules RF001 to RF004, generated files fresh (RF900), and no stylesheet other than the entry file and generated output, with the entry file holding imports only (`style/authored-css`).
- Guidance until their checks exist: no raw value in a `style` prop (Milestone 2), and Tailwind classes for layout only (Milestone 3).

## Open

Style Dictionary writes values, not the rules that use them, and hover or focus cannot be expressed inline. Turning recipe JSON into component rules needs a generated stylesheet, which is custom code on top of Style Dictionary. That design is not made here.

## Why

A value written in a component cannot be themed, checked or reused. A rule stated before it can be checked is only a wish, so each part is called a rule when its check exists.

## Checks

Fitness rule `style/authored-css`; `src/test/devtools/fitness-style.test.ts`; the RF rules.

## Supersedes

The empty-theme note in 0001: the entry stylesheet now imports generated tokens and still holds no authored value.
