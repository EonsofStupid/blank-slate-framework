# src/adapters/state/

Library adapter for `zustand`, `jotai`. State: Zustand for global state, Jotai for component atoms.

`createGlobalState(initial, stored)` can keep a state in the browser under a key: the server and the first draw use `initial`, and the kept value is applied straight after, so what the server sent and what the browser draws first agree.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. The wrapper is `index.ts`. Back to [adapters](../README.md).
