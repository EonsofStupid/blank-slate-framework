# src/lib/coldlight/primitives/

Primitives: units that own keyboard, pointer, focus and screen-reader behavior and paint nothing. Each takes what the resolver returned and a class name for layout. Behavior comes from ColdLight's own [interaction core](interactions/README.md), written to the WAI-ARIA Authoring Practices: `actions.tsx` (button, link), `fields.tsx` (text field, textarea), `choices.tsx` (checkbox, radio group, switch, slider) and `disclosure.tsx` (tabs, accordion). The color wheel, select and table header still reach [the React Aria adapter](../../../adapters/aria/README.md) until they are rewritten.

`motion.tsx` holds the motion CSS cannot play, a spring in and out and a move to a new place, timed by generated tokens through [the motion adapter](../../../adapters/motion/README.md).

`style.ts` holds `clStyle()`, the only thing a `style` prop may be given. Spec: [recipes and the resolver](../../../../.ai/specs/coldlight-recipes.md). Back to [ColdLight](../README.md).
