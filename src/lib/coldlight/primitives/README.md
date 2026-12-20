# src/lib/coldlight/primitives/

Primitives: units that own keyboard, pointer, focus and screen-reader behavior and paint nothing. Each takes what the resolver returned and a class name for layout. Behavior comes from ColdLight's own [interaction core](interactions/README.md), written to the WAI-ARIA Authoring Practices: `actions.tsx` (button, link), `fields.tsx` (text field, textarea), `choices.tsx` (checkbox, radio group, switch, slider) and `disclosure.tsx` (tabs, accordion). Overlays (dialog, alert dialog, popover, tooltip, menu, toast, and the select's list) are ColdLight's own, in [`overlay/`](overlay/README.md). The color wheel and the table's sort button still reach [the React Aria adapter](../../../adapters/aria/README.md) until they are rewritten.

`motion.tsx` holds the motion CSS cannot play, a spring in and out and a move to a new place, timed by generated tokens and played by [ColdLight's motion engine](../motion/README.md).

`style.ts` holds `clStyle()`, the only thing a `style` prop may be given. Spec: [recipes and the resolver](../../../../.ai/specs/coldlight-recipes.md). Back to [ColdLight](../README.md).
