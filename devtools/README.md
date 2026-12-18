# devtools/

Job: development tools that can be lifted out of this repository and used in another project.

Rules:

- One folder per tool. A tool imports nothing from `src/`.
- Data that belongs to this project, not to the tool, stays outside the tool's folder: `devtools/rules/registry.json`, `bebop.config.json`.
- A tool works with the dependencies' own formats and conventions (SARIF, Vite plugins), never around them.

Tools:

- `bebop/`: the rule-feedback loop. See `.ai/specs/bebop.md`. Run with `bun run bebop`.
