# src/adapters/

Job: one contract per kind of external service, with interchangeable providers behind it.

- `db/`: transactional application data.
- `kpi/`: analytical events and metric queries.
- `ai/`: model calls.
- `shared.ts`: `createRegistry`, used by every adapter's `index.ts`.

Other code imports `@/adapters/<name>` only. The full contract is in [the adapters spec](../../.ai/specs/adapters.md). Local rules: [AGENTS.md](AGENTS.md).
