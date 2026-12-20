# devfactory/rule-browser

Job: the Rules tab of the devtools overlay. Lists every rule in BeBop's registry (`devtools/rules/registry.json`) with its problem and its fix text, and, on the dev server, the findings of the last BeBop run, read from the endpoint `devtools/bebop/findings.ts` serves.

Authored here: `feature.ts`, `schema.ts`, `utils.ts`, `hooks.ts` and `ui/RuleBrowser.tsx`. `index.ts` is generated; run `bun run gen` after adding or removing a file.
