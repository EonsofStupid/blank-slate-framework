# src/lib/coldlight/

Job: the UI library, built from generated tokens. One child folder per job, each importing only from the ones before it:

1. [`generated/`](generated/README.md): written by the token build, never by hand
2. [`resolver/`](resolver/README.md): the RenderForge resolver; kind, preset and state in, data attributes and CSS variables out
3. [`primitives/`](primitives/README.md): unstyled units that own behavior and accessibility
4. [`components/`](components/README.md): a primitive with a recipe applied
5. [`patterns/`](patterns/README.md): section-sized compositions of components
6. [`templates/`](templates/README.md): page-level layouts of patterns; routes import these

Rules:

- Nothing here imports from [`src/domain/`](../../domain/) or [`src/routes/`](../../routes/). Lint rule `boundary/coldlight-upward` fails the build otherwise.
- A borrowed library is reached through its folder in [`src/adapters/`](../../adapters/README.md), never imported here directly.
- No ColdLight file sits loose in [`src/lib/`](../).
- Only `generated/` has content. Each other folder is filled by its milestone in [the ColdLight milestones](../../../.ai/specs/coldlight-milestones.md).

See [the ColdLight spec](../../../.ai/specs/coldlight.md) and [`.ai/specs/architecture.md`](../../../.ai/specs/architecture.md).

Local rules: [AGENTS.md](AGENTS.md).
