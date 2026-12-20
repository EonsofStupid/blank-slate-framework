<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 4a: status

The approved plan is archived by Lovable as `.lovable/plan/pass-4a-section-styles-2026-12-20.md`. One pattern: a section style. No new kinds, flags, factory or ops. Followed: [the pass protocol](../specs/pass-protocol.md).

| Step | Deliverable                                                                            | State |
| ---- | -------------------------------------------------------------------------------------- | ----- |
| 1    | Depth, material and type readable from tokens by button, region, select and text-field | done  |
| 2    | RenderForge reads `tokens/section-styles/`; RF400, RF401, RF402; two formats; registry | done  |
| 3    | `retro`, `glass`, `flat` authored                                                      | done  |
| 4    | Resolver `sectionStyle`, `Region` prop, the name handed to detached parts              | done  |
| 5    | `/dev/sections`, development only, in `devfactory/section-lab`                         | done  |
| 6    | Tests: the build and its rules, the generated blocks, the resolver, components, screen | done  |
| 7    | Each new rule broken in the real repository and restored                               | done  |
| 8    | Browser run on `/dev/sections`, computed styles read and screenshots inspected         | done  |
| 9    | Decision 0022, the section-styles spec, milestone 5, lexicon, ledger, parking lot      | done  |

How it works: [section styles](../specs/coldlight-section-styles.md). Outputs: [proof](pass-4a-proof.md), [browser run](pass-4a-browser.md).

## What differs from the plan

- **Depth is not a shadow token.** The plan named hard and soft shadow primitives. RF001 reads any object or list value as a reference, so a composite shadow primitive fails the build. The rule was not edited. Depth is authored as offset, blur and color tokens, and a recipe function `depth()` joins them: parking-lot 30.
- **Retro and flat needed a material difference.** The plan's table gave both "solid, opaque", which fails the plan's own RF402. Material gained an inner edge: retro has a two-tone bevel, glass a light top edge, flat none.
- **Flat keeps a hairline.** The plan said no line. With color left alone, a borderless field on a surface of its own color disappears. Flat differs in shape by its small corners.
- **Glass corners on controls are extra large, not full.** A fully round list clipped its first option; seen in the browser run and changed.
- **One configuration entry was added for an existing rule.** `style/authored-css` lists generated stylesheets in `fitness.config.json`; the new stylesheet was added as that rule's own "extend" text says. Biome's ignore list gained the two generated files for the same reason.
- **One finding was a misread, fixed at the location.** `style/inline-style` reads text and took a field named `style` in the screen for a style prop. The field is named `sectionStyle`.
- **The ColdLight spec passed its size cap** when the new output and rules were added. Its "Checks" section moved unchanged to [ColdLight checks](../specs/coldlight-checks.md). New parking-lot items went to [the ColdLight parking lot](../parking-lot-coldlight.md) for the same reason.
- **Eight breaks, not five.** Two were added: the select's list no longer handed the style, and the build no longer declaring dependents again.
- **A code review found a loop RF400 missed**: two tokens of one style pointed at each other built, and both variables became invalid. The check now follows each style's own re-pointings; with it disabled, three tests fail.
- The existing tests that list recipe functions, count generated files and describe allowed value shapes were updated for `depth()` and the two new files.

## Rules broken on purpose

| Break, in the real repository                         | Result                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------ |
| `retro.json`: `shape.line` set to `0.25rem`           | `tokens:build` exit 1, RF400 with token, file and fix; BeBop RF400 |
| `retro.json`: `set` misspelled                        | BeBop RF401 on the file                                            |
| `flat.json` given glass's three corner values         | BeBop RF402, `glass.shape`: the later of the two equal styles      |
| A value typed into the generated `section-styles.css` | BeBop RF900 on the file                                            |
| The screen asks for a style named `brutal`            | the screen's test file fails to load                               |
| The select's list no longer handed the style          | 6 tests fail: 2 component, 4 screen                                |
| The build no longer declares dependents again         | 2 build tests fail                                                 |

Each was restored; `tokens:check` then reported 9 files fresh.

## Not verified

- Chromium only, in this sandbox. No other browser: [parking-lot 35](../parking-lot-coldlight.md).
- A published build: that `/dev/sections` is absent there is tested at the route guard only: parking-lot 35, and 3, 10, 14 and 24 as before.
- Visual regressions are not in the gate: [parking-lot 31](../parking-lot-coldlight.md).
- Glass blur behind a whole region: seen only where a list opened over a colored button: parking-lot 33.
- `backdrop-filter: blur(0)` on every region as a containing block for fixed children: parking-lot 34. The hue lab's screenshot differed by 15,591 pixels after step 1, 208 of them by more than 2/255, all on the color wheel's edge; nothing visible.
- Hover, pressed, focus and disabled states inside each style were not measured. The resting look was.
- Dark surfaces: there is no dark theme, so the shadow and edge colors were seen on light surfaces only.
- The GitHub run for this pass's commits. Runs 5 to 7, for `b80ccb0` and the two plan commits after it, each ended in success.

## Open, outside this pass

Pass 3e (the dev server refreshing generated output) is planned and unshown; where a list of open work may live is [parking-lot 36](../parking-lot.md).
