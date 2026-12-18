<!-- kind: spec | parent: ../MAP.md | owner: owner | status: partial -->

# ColdLight and RenderForge

ColdLight is a design system that grows into a CMS and then a CRM. This file is the owner's initial spec of 2026-12-18 for its token pipeline, with paths as they are in this project. Milestones: [ColdLight milestones](coldlight-milestones.md). Terms: [the lexicon](../lexicon/README.md#coldlight-terms). Decisions: [0011](../decisions/0011-renderforge-token-pipeline.md), [0015](../decisions/0015-no-authored-css.md).

## What RenderForge is

RenderForge is the bridge between authored JSON and the app. It has two sides.

| Side    | Lives in                                                                                                                            | Job                                                                                                 |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Build   | [`style-dictionary.config.mjs`](../../style-dictionary.config.mjs), [`devtools/renderforge/`](../../devtools/renderforge/README.md) | Validates tokens and generates CSS, types and a manifest                                            |
| Runtime | [`src/lib/coldlight/resolver/`](../../src/lib/coldlight/resolver/README.md)                                                         | A pure function that turns kind, preset and state into data attributes and CSS variables. Not built |

RenderForge configures Style Dictionary. It does not reimplement parsing, reference resolution, transforms or file writing.

## Pipeline

```text
tokens/**/*.json                     authored, DTCG format
  -> Style Dictionary: find and merge
  -> renderforge/validate            preprocessor; fails on a rule violation
  -> transforms                      Style Dictionary's css group
  -> reference resolution            a broken reference fails the build
  -> formats
       src/styles/tokens.css                          CSS custom properties
       src/lib/coldlight/generated/token-names.ts     TokenName union and token()
       src/lib/coldlight/generated/manifest.json      every token with tier and type
```

The generated files are committed. The preview uses the committed files; they are produced by running `bun run tokens:build` after a token changes and committing the result with it.

| Script                 | Does                                                                    | Exit code                                  |
| ---------------------- | ----------------------------------------------------------------------- | ------------------------------------------ |
| `bun run tokens:build` | Validates and generates all output                                      | 1 on any violation                         |
| `bun run tokens:check` | Rebuilds into a temporary folder and compares with the committed output | 1 if a token is invalid or a file is stale |
| `bun run tokens:test`  | Runs the rule tests                                                     | 1 on a failing test                        |

## Token model

A token has `$value`; `$type` is set on the token or inherited from its group. A reference is written `{group.name}`.

| Tier      | Folder              | Rule                                                |
| --------- | ------------------- | --------------------------------------------------- |
| Primitive | `tokens/primitive/` | A raw value. Never a reference                      |
| Semantic  | `tokens/semantic/`  | Always a reference to another token                 |
| Component | `tokens/component/` | A value scoped to one kind. Empty until Milestone 3 |

| Id    | Name                    | Enforced by                                                                                             |
| ----- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| RF001 | primitive-no-reference  | the `renderforge/validate` preprocessor                                                                 |
| RF002 | semantic-must-reference | same                                                                                                    |
| RF003 | token-has-type          | same                                                                                                    |
| RF004 | token-name-format       | same                                                                                                    |
| RF100 | token-build-failed      | Style Dictionary: a collision (`log.warnings: error`) or a broken reference (`brokenReferences: throw`) |
| RF900 | generated-tokens-fresh  | `tokens:check`                                                                                          |

Every failure names the rule id, the token or file, and the fix. The fixes are in [the rule registry](../../devtools/rules/registry.json).

## No authored CSS

The goal: the AI never writes CSS. Style values are authored as tokens and Style Dictionary writes the output. A rule with no check is guidance, so the rule arrives in stages.

| Stage                                                                                              | Check                             | State                      |
| -------------------------------------------------------------------------------------------------- | --------------------------------- | -------------------------- |
| Token tiers, types and names                                                                       | RF001 to RF004                    | enforced                   |
| Generated files are never hand-edited                                                              | RF900                             | enforced                   |
| No stylesheet exists except the entry file and generated output; the entry file holds only imports | fitness rule `style/authored-css` | enforced                   |
| No raw value in a `style` prop                                                                     | none yet                          | guidance until Milestone 2 |
| Tailwind classes are for layout only: no color, type or shadow                                     | none yet                          | guidance until Milestone 3 |

Open design point: Style Dictionary writes values, not the rules that use them, and hover or focus cannot be expressed inline. Turning recipes into component rules needs a generated stylesheet. See [the parking lot](../parking-lot.md).

## Checks

| Must                                                               | Check                                                                                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| A token that breaks a rule fails the token build and the app build | [`src/test/devtools/renderforge.test.ts`](../../src/test/devtools/renderforge.test.ts); BeBop source `renderforge` |
| The committed output equals what the build writes                  | RF900, same test                                                                                                   |
| No hand-written stylesheet                                         | [`src/test/devtools/fitness-style.test.ts`](../../src/test/devtools/fitness-style.test.ts)                         |
| Style Dictionary is imported only by RenderForge                   | lint rule `boundary/library-owner`                                                                                 |
