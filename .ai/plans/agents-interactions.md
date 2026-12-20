<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Agents: interactions

Built on 2026-12-20 on branch `agents/interactions`, from a brief handed to a parallel agent: ColdLight writes its own interaction and accessibility behaviour to the WAI-ARIA Authoring Practices (APG), moves its first kinds off React Aria, and adds seven controls. Not yet reviewed by the owner. Nothing here is a decision.

## What was built

| #   | Asked                  | Built                                                                                                                                                                                                                                                                                                                                                                 |
| --- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Interaction primitives | [`primitives/interactions/`](../../src/lib/coldlight/primitives/interactions/README.md): press, hover, input modality and focus-visible, focus-within, key maps, roving tabindex, typeahead, stable ids and label/description wiring, a polite and assertive announcer, controllable values. States reach the stylesheet as the attributes recipes already select on. |
| 2   | Migrate three kinds    | Button, Link and TextField no longer import the React Aria adapter. `NavigationProvider` is a ColdLight context; a link moves inside the app only for a same-origin, same-tab, unmodified click.                                                                                                                                                                      |
| 3   | Seven kinds            | checkbox, radio-group, switch, slider, tabs, accordion, textarea: component tokens, recipe, component with examples (shown on `/dev/kinds`), primitive. New primitive tokens `portion.none` and `portion.whole`.                                                                                                                                                      |
| 4   | Tests                  | `interactions.test.tsx` (22), `controls.test.tsx` (28: an APG keyboard walk, roles and states, pointer and disabled per control), `accessibility.test.tsx` (axe-core over every example of every component and pattern, 87). `axe-core` 4.14.1, exact, tests only.                                                                                                    |

## How each control meets its pattern

| Kind        | Element                                                        | Keys                                                                          |
| ----------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| checkbox    | native checkbox, visually hidden, in a label; mixed supported  | Space, on key up, once                                                        |
| radio-group | `radiogroup` of native radios; one Tab stop (checked or first) | arrows move and check, wrap, skip disabled; Space checks                      |
| switch      | `button` with role `switch`                                    | Space, Enter                                                                  |
| slider      | role `slider` on the thumb, value, range, optional value text  | arrows, Page Up and Down (a tenth), Home, End; pointer sets and drags         |
| tabs        | `tablist`, `tab`, `tabpanel`; automatic or manual activation   | Left and Right wrap and skip disabled, Home, End; Enter and Space when manual |
| accordion   | button in a heading of the given level; panel `section`        | Enter, Space; Up and Down between headers, Home, End                          |
| textarea    | native textarea with label and description                     | native                                                                        |

## Proposed decisions

1. **Hidden native inputs for checkbox and radio.** Biome's `a11y/useSemanticElements` refuses `role="checkbox"` and `role="radio"` on other elements. The native input keeps forms and assistive technology right; ColdLight handles the keys so the map is its own and testable.
2. **One suppression comment**, on the tab panel's `tabIndex={0}` (`a11y/noNoninteractiveTabindex`), citing the APG. The rule and its configuration are untouched.
3. **`sr-only` from Tailwind** hides the native inputs and the announcer's regions. It is an accessibility utility, not a look; the owner may want it named in the Tailwind guidance.
4. **A slider's position travels as two runtime variables**, `--cl-slider-position` and `--cl-slider-remainder`, read by `flex-grow` on its fill and rest parts. No recipe function or keyword was added.
5. **Retire the React Aria adapter** once the color wheel, select and the table's sort header move. They are its only callers now: `ColorWheelPrimitive`, `SelectPrimitive` (owned by the overlay agent) and the sort button in `TablePrimitive`.

## Changed outside the boundary

- `src/lib/coldlight/patterns/hue-preview.tsx` and `Box` in `primitives/index.tsx`: the axe check found the hue swatches carried a name with no role (`aria-prohibited-attr`); they are now `role="img"`. This was the check seen failing.
- `.ai/specs/coldlight-recipes.md`: the line saying React Aria sets the state attributes.

## Rough

- The slider is horizontal only; `aria-orientation` is fixed.
- Typeahead and focus-within are built and tested but no control here uses them yet; the listbox and menu will.
- A press is fired on pointer up; a click that never follows is forgotten on the next task.

## Not verified

Each is also a parking-lot candidate; the parking lot was not edited on this branch.

- No browser run: the look of the seven kinds, real touch (releasing the pointer capture a touch takes), and Safari, which does not focus a button on click.
- That stopping Space on key down stops the native toggle of a hidden checkbox and radio in every engine.
- What a screen reader says for each control, and for `announce()`.
- Arrow keys under right-to-left text.
