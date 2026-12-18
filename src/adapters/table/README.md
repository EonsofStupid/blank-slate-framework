# src/adapters/table/

Library adapter for `@tanstack/react-table`. Headless tables: sorting, filtering, pagination.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. The wrapper (`index.ts`) is written when the first component needs it, not before. Back to [adapters](../README.md).
