# Platform foundation

A blank, governed starting point for a platform that builds, deploys and manages products. Nothing here is inherited from a template: every file exists because a decision put it there.

## Run it

| Command                          | What it does                 |
| -------------------------------- | ---------------------------- |
| `bun install`                    | Installs packages            |
| `bun run dev`                    | Starts the app               |
| `bun run gen`                    | Rewrites the generated files |
| `bun run new <domain>/<feature>` | Scaffolds a feature          |

## The gate

Run after every change: `bun run check`, `bun run lint:ci`, `bun run typecheck`, `bun run test`, `bun run bebop`.

## Where to read

- [`AGENTS.md`](AGENTS.md): the rules that hold on every change.
- [`.ai/MAP.md`](.ai/MAP.md): which file answers which question.
- [`.ai/PHILOSOPHY.md`](.ai/PHILOSOPHY.md): the principles that settle a tie.
- [`.ai/specs/structure.md`](.ai/specs/structure.md): who owns each folder.
- [Current work](roadmap.md): tasks still being checked.
