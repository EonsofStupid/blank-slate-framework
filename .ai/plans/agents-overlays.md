<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Agents: overlays

Built on 2026-12-20 on branch `agents/overlays`, from a brief handed to a parallel agent: ColdLight writes its own overlay behavior (WAI-ARIA Authoring Practices), authors each overlay kind as JSON, and moves Select off React Aria. Not yet reviewed by the owner. Nothing here is a decision.

## What was built

| #   | Asked      | Built                                                                                                                                                                                                                                                                                                                 |
| --- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Primitives | [`primitives/overlay/`](../../src/lib/coldlight/primitives/overlay/README.md): portal, placement (CSS anchor positioning, else a flip-and-shift function), focus scope (move in, contain, return), the layer stack (Escape and outside press close the top layer), inert page and scroll lock under modals, presence. |
| 2   | Kinds      | `dialog` (modal and not), `alert-dialog`, `popover`, `tooltip`, `menu`, `toast`: component tokens and a recipe each, a component with examples on `/dev/kinds`. New tokens: `level.float`, `level.notice`, `duration.wait`, `duration.dwell`, `motion.hint.delay`, `motion.notice.dwell`.                             |
| 3   | Select     | Rewritten on the overlay primitives, key for key with what React Aria did. The adapter no longer exports Select, ListBox or Popover.                                                                                                                                                                                  |
| 4   | Tests      | [`overlays.test.tsx`](../../src/test/coldlight/overlays.test.tsx) (26) and [`overlay-primitives.test.tsx`](../../src/test/coldlight/overlay-primitives.test.tsx) (10). Existing Select tests pass unchanged.                                                                                                          |

Keyboard maps tested: dialog Tab and Shift+Tab wrap, Escape; alert dialog starts on Cancel, Escape cancels, outside press ignored; menu button Down/Up open on first/last, in the menu Down/Up wrap, Home/End, typeahead (repeat cycles), Enter/Space activate, disabled items focusable but inert, Tab closes; select Down opens on the chosen option, no wrap, Home/End, typeahead open and closed, Enter chooses, Tab and Escape close; tooltip on focus at once and on hover after the hint delay, Escape hides.

## Broken on purpose

The four were broken together in one run of the overlay tests, the failures seen, and all reverted.

| Break                                              | Tests that failed                                           |
| -------------------------------------------------- | ----------------------------------------------------------- |
| No inert outside the top modal                     | inert page, nested inert, toast region reachable            |
| Escape ignored while two layers are open           | nested Escape order                                         |
| Focus never returned on close                      | backdrop close, popover Escape, menu Escape, select Tab/Esc |
| Unmount on exit without waiting for the transition | presence keeps a leaving element until its transition ends  |

## Helpers to deduplicate at merge

`overlay/keyboard.ts` holds what the interaction primitives also own: `tabbables`, `focusElement`, `stepIndex`, `edgeIndex`, `createTypeahead`, `isTypeaheadKey`, `focusFromKeyboard` (keyboard modality), `useTriggerStates` (hovered, pressed, focused, focus-visible). `overlay/trigger.tsx` is a small button with those states. When both branches are in, the overlays should import the interaction versions.

## Decisions I would propose

- Anchor mode sets `anchor-name`, `position-anchor`, `position-area` and `position-try-fallbacks` on elements from script. They are structure, not look, but `style/inline-style` does not see them; a rule allowing exactly these names would make that explicit.
- Scroll lock writes `overflow` and `padding-right` on the root element and puts back what was there. Same question.
- `react-dom` is now imported once, for `createPortal`; its register reason says so.

## Rough

- Submenus are not built (optional in the brief).
- Popover keeps Tab inside, as React Aria's did; the APG has no popover pattern of its own.
- Tooltip shows on any focus, not only keyboard focus.
- Select's label is a `span` named by `aria-labelledby`; clicking it no longer focuses the button as React Aria's `label` did. No hidden native select is rendered for forms.
- Toasts have no swipe, no F6 landmark jump and no pause when the window loses focus.
- `src/test/coldlight/components.test.tsx` comments still say React Aria positions inline; the assertions hold.

## Not verified

- Anchor positioning, flip and the transitions in a real browser: jsdom has no layout, no cascade for the generated sheet and no `CSS.supports` for anchors, so the JS fallback is the path tested.
- Screen reader output for the live region, `aria-describedby` set from script, and `inert` (jsdom keeps the attribute but does not block focus).
- Scroll lock's padding on a page with a visible scroll bar.

Back to [plans](README.md).
