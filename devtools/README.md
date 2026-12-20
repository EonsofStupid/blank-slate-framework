# devtools/

Job: development tools that can be lifted out of this repository and used in another project.

Rules:

- One folder per tool. A tool imports nothing from `src/`.
- Data that belongs to this project, not to the tool, stays outside the tool's folder: [`devtools/rules/registry.json`](rules/registry.json), [`bebop.config.json`](../bebop.config.json), [`style-dictionary.config.mjs`](../style-dictionary.config.mjs).
- A tool works with the dependencies' own formats and conventions (SARIF, Vite plugins), never around them.

Tools:

- `bebop/`: the rule-feedback loop. See [`.ai/specs/bebop.md`](../.ai/specs/bebop.md). Run with `bun run bebop`.
- `fitness/`: structure checks for the knowledge base. See [its README](fitness/README.md). Run with `bun run fitness`.
- `scaffold/`: starts a feature and writes the generated files. See [its README](scaffold/README.md). Run with `bun run new` and `bun run gen`.
- `renderforge/`: the token build on top of Style Dictionary. See [its README](renderforge/README.md). Run with `bun run tokens:build` and `bun run tokens:check`.
- `renderforge/`: the token build on top of Style Dictionary. See [its README](renderforge/README.md). Run with `bun run tokens:build` and `bun run tokens:check`.
- `media/`: icons and images from authored files. See [its README](media/README.md). Run with `bun run assets:build` and `bun run assets:check`.
- `templates/`: this project's starting text for a domain and a feature, and the wording of a redirect stub and of the Instructions text. Project data, not a tool.

Local rules: [AGENTS.md](AGENTS.md). BeBop's own notes: [bebop/README.md](bebop/README.md).
