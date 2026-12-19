# src/lib/coldlight/resolver/

The RenderForge resolver: `renderForge()` is a pure function from kind, part, preset, variants and state to the data attributes the generated stylesheet selects on, plus the CSS variables to set. Every name is checked against `generated/recipes.ts`; an unknown one throws with the valid names. Nothing here imports React or touches the DOM.

Spec: [recipes and the resolver](../../../../.ai/specs/coldlight-recipes.md). Back to [ColdLight](../README.md).
