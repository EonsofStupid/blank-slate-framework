# src/adapters/flow/

Library adapter for `@xyflow/react`. Node and edge canvases.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. The wrapper (`index.ts`) is written when the first component needs it, not before. Back to [adapters](../README.md).
