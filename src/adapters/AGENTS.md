# Rules inside src/adapters/

Adds to the root rules; repeats none of them. Spec: [adapters](../../.ai/specs/adapters.md).

- A contract uses app-owned types only. A vendor type in `contract.ts` is a leak.
- A new provider is one file in `providers/` plus one line in that adapter's registry. Registering it puts it under the contract suite.
- A new vendor package is added to the restricted list in [`biome.json`](../../biome.json) and to the other adapters' overrides, never to its own.
- Widening a contract means every provider still passes its suite in [`src/test/adapters/`](../test/adapters/).
- A provider reads its configuration inside the factory, never at module scope.
