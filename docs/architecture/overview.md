# Architecture overview

Status: foundation only (Pass 1). The product, domain model and providers are decided in Pass 2.

## Principles

1. Blank by default. Every file in the repo is there because a decision put it there.
2. Dependencies are replaceable. App code talks to contracts; providers live behind adapters.
3. Rules are enforced by tools (lint, types, tests), not by memory.
4. Plans are built in passes from the real file tree.

## Layers

```text
routes (UI, URL state)
   |
lib (server functions, schemas, domain logic)
   |
adapters (contracts)  <- the only thing app code may import
   |
adapters/*/providers  <- the only place vendor SDKs may appear
```

Dependencies point downward only. A provider never imports from routes or lib domain code.

## Platform

- Framework: TanStack Start on Vite (fixed by the hosting platform).
- Styling engine: Tailwind v4 with an empty theme; the design system is authored in Pass 3.
- Backend: none enabled yet.

## Passes

- Pass 1: blank foundation and governance (this state).
- Pass 2: architecture planning (product, domain, data flow, provider choices).
- Pass 3: design system and UI foundations.
- Pass 4+: feature build plans.
