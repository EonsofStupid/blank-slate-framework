# src/features/

Job: one folder per boundary.

Rules:

- Every boundary has [`README.md`](../../README.md), `index.ts`, `schema.ts`, `server.ts`, `components/`.
- Other code imports a boundary as `@/features/<boundary>` only. Lint rule `boundary/feature-entry` fails the build otherwise.
- A boundary may import [`src/lib/`](../lib/), [`src/adapters/`](../adapters/) and [`src/lib/coldlight/`](../lib/coldlight/). It never imports [`src/routes/`](../routes/).
- No product boundary exists yet.

See [`.ai/specs/architecture.md`](../../.ai/specs/architecture.md).
