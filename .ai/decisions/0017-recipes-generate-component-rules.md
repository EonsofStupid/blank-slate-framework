<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0017: Recipes generate the component stylesheet (ADR-COLDLIGHT-004)

Date: 2026-12-19
Status: accepted, by the owner's approval of the Pass 3b plan

## Decision

- A component's rules are generated from `tokens/recipes/<kind>.json` into `src/styles/components.css`. Nobody writes them.
- A recipe holds names only: references to its own kind's tokens, a short list of keywords, and functions whose arguments are references.
- A kind's tokens are declared on its own element, not on `:root`, so a value set on an ancestor reaches the component.
- Elements are selected by `data-cl-component`, `data-cl-part`, and state or variant attributes.
- The resolver returns those attributes. A `style` prop carries ColdLight variables only, through `clStyle()`.

## Why

Style Dictionary writes values, not the rules that use them, and hover or focus cannot be set inline. Practice elsewhere is a hand-written stylesheet that reads only variables; generating it is what lets "the AI never writes CSS" be checked rather than hoped for.

## Invariants

- No recipe holds a number or a color.
- No stylesheet is written by hand.

## Checks

RF300, RF301, `style/inline-style`; `src/test/devtools/renderforge-recipes.test.ts`; `src/test/coldlight/generated.test.ts`.

## Supersedes

The "Open" section of 0015 and its two guidance lines about `style` props. Tailwind's layout-only line stays guidance.
