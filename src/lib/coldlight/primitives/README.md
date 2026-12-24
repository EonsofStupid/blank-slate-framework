# src/lib/coldlight/primitives/

Primitives: units that own keyboard, pointer, focus and screen-reader behavior and paint nothing. Each takes what the resolver returned and a class name for layout. Behavior is ColdLight's own, written to the WAI-ARIA Authoring Practices: `press/`, `hover/`, `focus/`, `modality/`, `keyboard/`, `roving/`, `typeahead/`, `ids/`, `announcer/`, `controllable/`, `interaction-state/` and `control/`. `button/` and `link/` use it. The other primitives still take behavior from [the React Aria adapter](../../../adapters/aria/README.md) until they are ported. Each sits in its own folder, `<name>/<name>.tsx` or `<name>.ts`, beside a generated `index.ts`.

- `style/` holds `clStyle()`, the only thing a `style` prop may be given, and `paint()`.
- `section-scope/` names the section style in force for parts drawn outside their section.
- `frame-state/` holds what a person chose for the app frame, kept in the browser through [the state adapter](../../../adapters/state/README.md).

Spec: [recipes and the resolver](../../../../.ai/specs/coldlight-recipes.md), [kinds, units and the frame](../../../../.ai/specs/coldlight-kinds.md). Back to [ColdLight](../README.md).
