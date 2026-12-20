# devfactory/dependency-register

Job: the Dependencies tab of the devtools overlay. Reads the generated dependency register (`.ai/reference/dependencies.md`, written by `bun run gen`) and shows every package with its version, licence, the one folder that may import it, how many files do, and its plan.

Authored here: `feature.ts`, `schema.ts`, `utils.ts` and `ui/DependencyRegister.tsx`. `index.ts` is generated; run `bun run gen` after adding or removing a file.
