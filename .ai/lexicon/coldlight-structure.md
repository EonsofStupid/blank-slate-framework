<!-- kind: lexicon | parent: README.md | owner: owner | status: guidance -->

# Lexicon: structure and targets

From the owner's ColdLight lexicon of 2026-12-17. The words for where library code lives, how pieces compose, and what changes per target framework. A word already in [the main lexicon](README.md) keeps the meaning given there, and where an entry here and an accepted decision disagree, the decision wins.

These are the terms for where code lives and how pieces compose. One implementation of each exists per framework: Svelte 5 and TanStack Start React.

| Term              | Definition                                                                                                   | Industry equivalent           | Replaces                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------- | ------------------------------- |
| Primitive         | An unstyled unit that owns behavior and accessibility                                                        | Headless component            | dsadapter                       |
| Component         | A primitive with a recipe applied                                                                            | Styled component              |                                 |
| Pattern           | A reusable, section-sized composition of components                                                          | Pattern, organism             |                                 |
| Template          | A page-level layout of patterns                                                                              | Template                      |                                 |
| Golden pattern    | A reference implementation that ships a template, generator, check, lexicon entry, README and example        | Golden path                   |                                 |
| Boundary          | A folder named for what it does, at most four levels deep. In this project that is a feature inside a domain | Feature slice                 | "hypermodular structure"        |
| Index file        | The one file a folder exports through                                                                        | Barrel                        | "axis main file" for TypeScript |
| Structure adapter | Detects the layout an AI tool produced and migrates it to boundaries                                         | Fitness function plus codemod |                                 |
| Authored          | A source file a person or the UI edits                                                                       | Source of truth               |                                 |
| Generated         | Build output. Read-only.                                                                                     | Build artifact                |                                 |

## Configuration variants

Each project declares one target in `coldlight.config.json`, and that target decides which variant of a term applies. In Style Dictionary a target is a platform: its own transforms, formats and output files over the same tokens.

The token pipeline, the styling contract and the enforcement terms are the same for every target. Only the terms below change.

| Term                       | TanStack Start (React)                                                           | Svelte 5                                               |
| -------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Platform                   | `tanstack-start`                                                                 | `svelte5`                                              |
| Primitive                  | A `.tsx` component; subscriptions through `useSyncExternalStore`, no `useEffect` | A `.svelte` component with a `.svelte.ts` runes module |
| State holder               | Zustand for global state, Jotai for component atoms                              | Runes only, no stores                                  |
| Pattern and template files | `.tsx`                                                                           | `.svelte`                                              |
| Resolver call              | Inside the component function                                                    | Inside `$derived`                                      |
| Generated output           | CSS custom properties and TypeScript types                                       | CSS custom properties and TypeScript types             |
| Gate                       | Vite build; also runs in Lovable                                                 | Vite build                                             |

A project's lexicon shows the shared terms plus the one column for its target. BeBop's remediation messages name the file extensions and patterns from that column.

Targets, in the order they are built:

- **First: TanStack Start on Lovable.** This is the version being built now.
- **Existing: Svelte 5.** It already runs in the DevPulse desktop app.
- **Later: native iOS and Android.** It gets its own Style Dictionary platform, formats and primitive implementation, because CSS custom properties do not exist there.

One rule keeps the native target open: primitive and semantic tokens hold platform-neutral values. Anything specific to CSS, such as `var()` fallback chains and `clamp()`, is produced by transforms and formats and never stored in a token.
