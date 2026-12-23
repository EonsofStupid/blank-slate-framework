# src/adapters/

Job: the one place each external dependency is imported.

Service adapters: one contract per kind of external service, with interchangeable providers behind it.

- `db/`: transactional application data.
- `auth/`: who a person is: accounts and sessions.
- `kpi/`: analytical events and metric queries.
- `ai/`: model calls.
- `shared.ts`: `createRegistry`, used by every service adapter's `index.ts`.

Library adapters: one owning folder per borrowed library, with no provider-neutral contract.

- [`motion/`](motion/README.md), [`flow/`](flow/README.md), [`table/`](table/README.md), [`state/`](state/README.md), [`pacing/`](pacing/README.md), [`hotkeys/`](hotkeys/README.md), [`aria/`](aria/README.md), [`query/`](query/README.md), [`video/`](video/README.md)

Other code imports `@/adapters/<name>` only. Both shapes are described in [the adapters spec](../../.ai/specs/adapters.md). Local rules: [AGENTS.md](AGENTS.md).
