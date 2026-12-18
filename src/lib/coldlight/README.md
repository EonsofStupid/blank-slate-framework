# src/lib/coldlight/

Job: the UI library, built from generated tokens. One child folder per job, each importing only from the ones before it:

1. `generated/`: written by the token build, never by hand
2. `resolver/`: turns token names into values for a component
3. `primitives/`: the smallest elements
4. `components/`: built from primitives
5. `patterns/`: components arranged for a recurring need
6. `templates/`: page-level arrangements

Rules:

- Nothing here imports from [`src/features/`](../../features/) or [`src/routes/`](../../routes/). Lint rule `boundary/coldlight-upward` fails the build otherwise.
- No ColdLight file sits loose in [`src/lib/`](../).
- Empty until Pass 3.

See [`.ai/specs/architecture.md`](../../../.ai/specs/architecture.md).

Local rules: [AGENTS.md](AGENTS.md).
