# src/adapters/state/

Library adapter for `zustand`, `jotai`. State: Zustand for global state, Jotai for component atoms.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. The wrapper (`index.ts`) is written when the first component needs it, not before. Back to [adapters](../README.md).
