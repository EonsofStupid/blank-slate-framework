# src/adapters/motion/

Library adapter for `motion`. Animation. Timing values are tokens; the library only plays them.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. The wrapper (`index.ts`) is written when the first component needs it, not before. Back to [adapters](../README.md).
