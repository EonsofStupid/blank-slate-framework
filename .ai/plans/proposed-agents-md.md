# Proposed: additions to AGENTS.md

Status: proposed. The AI does not edit `AGENTS.md`. To accept, say so and name who applies it.

Text to add under "Project rules":

```markdown
## Governance files

- `.ai/MAP.md` says which file answers which question. Read it before searching.
- The AI never writes or edits `.ai/decisions/` or `AGENTS.md`. It proposes in `.ai/plans/` and stops.
- Every "must" names the check that enforces it; a rule with no check is labelled guidance.

## Layers and boundaries

- Import order: `tokens/`, generated output, `src/lib/coldlight/`, `src/features/`, `src/routes/`. Why: the UI library must not learn about features.
- A boundary is `src/features/<boundary>/` and is imported only as `@/features/<boundary>`. Why: private files can change without breaking callers.

## Devtools and BeBop

- A devtool lives in `devtools/<name>/` and imports nothing from `src/`. Why: it must be extractable.
- Every restricted-import message in `biome.json` starts with `[bebop:<id>]` and has an entry in `devtools/rules/registry.json`.
- When BeBop fails the build, fix the code at the location. Never edit the rule, `biome.json` or the registry to make it pass.
- A devtool's schemas live with the tool, not in `src/lib/schemas/`.

## Platform before products

- Host and provider-catalog contracts carry no product names. Why: every product reuses them.
- Lovable hosting is always supported.
```

Lines to change:

- "Gate for every change" gains `bun run bebop`.
- "a new top-level folder needs a decision record": `.ai/`, `tokens/` and `devtools/` were created under the approved Pass 2 plan and need the decisions drafted in `proposed-decisions.md`.
