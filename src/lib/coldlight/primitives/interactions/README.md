# src/lib/coldlight/primitives/interactions/

ColdLight's own interaction and accessibility core, written to the WAI-ARIA Authoring Practices with no library behind it. Primitives use it; components reach it only through a primitive.

| File              | Gives                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `press.ts`        | `usePress`: pointer, mouse, touch, Enter and Space; cancelled when released away; never fires twice |
| `hover.ts`        | `useHover`: mouse and pen only; the mouse event a touch screen makes up after a tap is ignored      |
| `modality.ts`     | The input used last, so focus is drawn as a ring only after a key                                   |
| `focus.ts`        | `useFocus` (focused, focus-visible) and `useFocusWithin`                                            |
| `keyboard.ts`     | `onKeys`: a key map for a widget; arrow keys that follow right-to-left text                         |
| `roving.ts`       | `useRovingFocus`: one Tab stop in a composite widget, arrows, Home and End, disabled items skipped  |
| `typeahead.ts`    | `useTypeahead`: typing the first letters of an item moves to it                                     |
| `ids.ts`          | Stable ids, and a field wired to its label and description                                          |
| `announcer.ts`    | `announce()`: polite or assertive words for a screen reader                                         |
| `controllable.ts` | A value held by the caller or by the widget                                                         |
| `state.ts`        | The data attributes the generated stylesheet selects on, and `mergeProps`                           |

Every state reaches the stylesheet as the attribute a recipe's state selects on: `hovered` is `[data-hovered]`, `focus-visible` is `[data-focus-visible]`. The names are in `state.ts`. Tests: `src/test/coldlight/interactions.test.tsx`, `controls.test.tsx`, `accessibility.test.tsx`. Back to [primitives](../README.md).
