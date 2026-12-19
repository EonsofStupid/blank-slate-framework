<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 3b: status

The approved plan is archived by Lovable as `.lovable/plan/pass-3b-the-colour-wheel-and-the-component-foundation-it-sta-2026-12-19.md`. This file tracks what it produced. Source: the owner's colour wheel brief of 2026-12-19, written for the `cl` repo, and the owner's newest ColdLight project, read as a snapshot.

| Step | Deliverable                                                                                 | State |
| ---- | ------------------------------------------------------------------------------------------- | ----- |
| 1    | `chroma.ts` and `hue-spacing.ts`, the owner's files with types, and their tests             | done  |
| 2    | The chroma scale in the token build; hue registry; wheel ring; RF005, RF200                 | done  |
| 3    | Recipes to component rules; the resolver; RF300, RF301, `style/inline-style`                | done  |
| 4    | React Aria adapter; Page, Text, Button, Region, ColorWheel, TextField, Select; `HuePreview` | done  |
| 5    | The hue lab at `/dev/hues`, development only                                                | done  |
| 6    | Decisions 0016 to 0019, specs, ledger, parking lot                                          | done  |

## What differs from the plan

- Folder order in ColdLight is color, generated, resolver: the generated hue registry imports a type from the color module.
- Two components were added that the plan did not list, Page and Text, so the screen and the home page paint nothing themselves.
- A recipe may use a short list of keywords and three functions (`blur`, `mix`, `glow`), not references alone. Borders, cursors and glass need them; they hold no number and no color.
- A kind's tokens are written on the kind's element, not on `:root`. Otherwise an accent set on the preview could not reach the button.
- Added beyond the plan: RF006 (a component token must reference) and `boundary/devtools-extractable` (a devtool imports nothing from `src/`). The first came from the code review; the second from breaking the rule and seeing nothing fire.
- The wheel's spoken value is replaced after the page becomes interactive. Before that, React Aria's HSL color name is in the markup.
- No hue inside the lab's field ranges fails AA, so the failing message is reached in a test by replacing the color module's check, not from the screen.
- The lab refuses to offer an entry the build would reject: a name that is not lowercase with hyphens, or a maximum chroma of 0.

## Found while building

| Found by              | What                                                                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Running `bun run new` | The command ignored its target unless `--root` was given. Fixed, with a test                                                                                    |
| A test                | The chroma scale reported an absolute path in its findings. Fixed                                                                                               |
| A test                | An undefined variant erased the preset's choice in the resolver. Fixed                                                                                          |
| The browser check     | A script that acts before the page is interactive sees no change. The check now waits for it                                                                    |
| The code review       | Raw values could pass through a component token; the lab could propose refused entries; the inline-style check read only `style={`. All three fixed, with tests |

## Proof

Run in this project on 2026-12-19, Node 24.24.0, Style Dictionary 5.8.1, react-aria-components 1.23.0.

| Item                                                          | Result | Evidence                                                                                       |
| ------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| Full gate: check, lint, typecheck, tests, BeBop               | pass   | 476 tests in 23 files; "BeBop: no findings."                                                   |
| A real build                                                  | pass   | `bun run build:dev` completed; the output holds none of the hue lab's text                     |
| Every generated color equals the color module's               | pass   | `generated.test.ts`: 28 hues, 13 steps, 9 ground steps, 6 bindings each, and the ring          |
| The preview has one copy of the maths                         | pass   | `hue-lab-maths.test.tsx`: with the module's `ramp` and `css` replaced, all 19 variables change |
| Chain: input, preview, warning, proposal, clipboard           | pass   | `hue-lab.test.tsx`, 12 tests                                                                   |
| Milestone 2, step 1: is an inline style of variables flagged? | no     | Lovable's check after each message reported "build OK" with `clStyle()` in use                 |

Browser, on `/dev/hues`, comparing computed styles with the color module run in Node:

| Check                                                            | Result                                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Accent buttons on glass and flat equal the ramp                  | `oklch(0.66 0.1141 210)`, text `oklch(0.14 0.0251 210)`                    |
| The ring is the generated gradient                               | `conic-gradient(from 90deg, oklch(...` with 25 stops, no inline background |
| Real arrow keys move the wheel                                   | 210 to 212; the accent became `oklch(0.66 0.115 212)`                      |
| 13 swatches match the ramp for hue 22.5                          | each equal to its step                                                     |
| Glass and flat differ                                            | glass `blur(16px)` at 0.55 strength; flat no filter                        |
| Hover and press come from the stylesheet                         | hover step 300, pressed step 500                                           |
| Warning at 7.5, not for crimson at 10, none for a registered hue | as stated                                                                  |
| Copy reaches the real clipboard                                  | `"violet": { "hue": 300, "maxChroma": 0.2 }`                               |

Each rule broken in the real project and seen to fail through BeBop with its fix, then reverted: RF005, RF200 (by raising the threshold in the color module), RF300 three ways, RF301, RF900 three ways, `style/inline-style` twice, `style/authored-css`, `boundary/library-owner`, `boundary/devtools-extractable` twice. A clean run reported no findings.

## Not done, not checked

- Saving a hue to the repository. The screen shows the entry to copy.
- The published build has not been tried; see [the parking lot](../parking-lot.md).
- Tailwind color classes are still unchecked.
- The brief's Playwright suite, roster and `architecture.json` laws do not exist here; this project's tests and BeBop rules stand in for them.
