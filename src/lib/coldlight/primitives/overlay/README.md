# src/lib/coldlight/primitives/overlay/

ColdLight's own overlay layer. No borrowed library: each behavior follows the WAI-ARIA Authoring Practices and is tested in [`overlays.test.tsx`](../../../../test/coldlight/overlays.test.tsx) and [`overlay-primitives.test.tsx`](../../../../test/coldlight/overlay-primitives.test.tsx).

| File             | Job                                                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `portal.tsx`     | Draws an overlay at the end of the page; nothing on the server or while hydrating                                 |
| `position.ts`    | Places a floating element: CSS anchor positioning where supported, else `place()` (flip and shift)                |
| `focus-scope.ts` | Focus moves in on open, Tab can be kept inside, focus returns on close                                            |
| `layers.ts`      | The stack of open overlays: Escape and a press outside close the top one; inert page and scroll lock under modals |
| `presence.ts`    | Sets `data-entering` and `data-exiting` and keeps a leaving element until its transition ends                     |
| `overlay.ts`     | `useOverlay`, the four above in one hook, and `useOpenState`                                                      |
| `keyboard.ts`    | The few keyboard helpers the overlays need: tabbable elements, list steps, typeahead, trigger states              |
| `trigger.tsx`    | The button that opens an overlay, and the action buttons inside one                                               |
| the rest         | One file per kind: dialog and alert dialog, popover, tooltip, menu, select, toast                                 |

Coordinates reach a placed element as `--cl-overlay-x`, `--cl-overlay-y` and `--cl-overlay-width`, read by its layout classes. In anchor mode the anchoring properties are set on the elements by the hook: they say which element to follow, never how anything looks. Every look comes from the kind's recipe.

`keyboard.ts` overlaps with the interaction primitives; when those land, the overlays import them and the copies here go. Back to [primitives](../README.md).
