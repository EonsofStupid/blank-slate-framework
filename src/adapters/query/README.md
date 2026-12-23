# Query

Owns TanStack Query. App code imports `@/adapters/query`; this library adapter preserves the library API rather than pretending that a cache is a provider-neutral service.

The router creates one client per SSR request. Routes and features share that request's client, invalidate affected keys after a write and keep query keys specific to their inputs.

Check: `boundary/library-owner` and `deps/pinned-owner`. Decision: [0035](../../../.ai/decisions/0035-pinned-library-owners.md).
