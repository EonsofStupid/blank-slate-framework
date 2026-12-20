# src/lib/coldlight/

Job: the UI library, built from generated tokens. One child folder per job, each importing only from the ones before it:

1. [`color/`](color/README.md): the color maths, shared with the token build; imports nothing
2. [`generated/`](generated/README.md): written by the token build, never by hand
3. [`motion/`](motion/README.md): the motion engine (springs, presence, layout moves); imports nothing from ColdLight
4. [`resolver/`](resolver/README.md): the RenderForge resolver; kind, preset and state in, data attributes and CSS variables out
5. [`primitives/`](primitives/README.md): unstyled units that own behavior and accessibility
6. [`components/`](components/README.md): a primitive with a recipe applied
7. [`patterns/`](patterns/README.md): section-sized compositions of components
8. [`templates/`](templates/README.md): page-level layouts of patterns; routes import these

Authored icons and images sit in [`media/`](media/README.md); it holds no code.

Rules:

- Nothing here imports from [`src/domain/`](../../domain/) or [`src/routes/`](../../routes/). Lint rule `boundary/coldlight-upward` fails the build otherwise.
- A borrowed library is reached through its folder in [`src/adapters/`](../../adapters/README.md), never imported here directly.
- No ColdLight file sits loose in [`src/lib/`](../).
- A component is built with `defineUi` from [`src/core/`](../../core/README.md) and gets its look from a recipe: [recipes and the resolver](../../../.ai/specs/coldlight-recipes.md).
- A template takes its content through props; a route hands it the words.

See [the ColdLight spec](../../../.ai/specs/coldlight.md) and [`.ai/specs/architecture.md`](../../../.ai/specs/architecture.md).

Local rules: [AGENTS.md](AGENTS.md).
