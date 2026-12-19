# Pass 3e: generated output refreshes itself while the dev server runs

No new features and no new screens. One pattern: a dev-server plugin that runs a generator.

## Read first: where your wording and the real setup differ

- The preview is not started with `bun run dev`. The running process is `/usr/bin/oj dev --port 8080`, Lovable's own dev server. It never reads the `dev` script, so a `predev` step or a longer `dev` script would work on a clone and do nothing in the preview.
- That dev server does load the plugins in `vite.config.ts` (its log: "plugins: vite.config", "32 plugin(s) active for serve"). A plugin is therefore the one place that can work in the preview and on a clone with the same code. BeBop is already wired this way, for builds only.
- "On dev start" alone would rarely fire here: Lovable keeps the dev server running across source edits and restarts it only for dependency or configuration changes. Usual Style Dictionary practice is to regenerate on start and again whenever a token source changes. This plan does both; start-only would leave the preview stale after every token edit.
- Style Dictionary rewrites every output file on every build. Run inside a dev server, that would touch 7 files each time and reload the preview for nothing, so the plugin writes only files whose content changed.
- Builds do run in this sandbox: `bun run build` passed today here and in GitHub run 4. Only Lovable's publish build is unrun (parking-lot 3, 10, 14). This pass does not change that.

## What was checked for this plan

- `node devtools/scaffold/cli.ts gen --check`: 0 generated files out of date. `tokens:check`: 7 files fresh.
- `package.json`: `dev` is `vite dev`; `tokens:build` and `gen` are separate commands that nothing runs during development.
- `devtools/bebop/vite.ts`: build-only plugin, the shape this pass copies.
- `devtools/renderforge/run.ts`: `check` already builds into a temporary folder and compares; `build` writes in place unconditionally.

## Steps

1. **Probe before building.** Confirm Lovable's dev server calls a serve-only plugin's start hook and file-change hook from `vite.config.ts`, with a throwaway plugin that only logs, removed afterwards. If either hook is not called, stop and report: the plan would then need a different mechanism and your approval again.
2. **Token plugin**, `devtools/renderforge/vite.ts`, serve only.
   - On start, and when a file under `tokens/`, `style-dictionary.config.mjs` or the colour module it imports changes: build into a temporary folder, then copy only the files that differ.
   - Invalid tokens: nothing is written, the last good output stays, and the rule IDs with their fix text go to the dev-server log. The dev server never stops for it, matching BeBop's "dev and preview are never blocked".
   - Changes are debounced so one save produces one run.
3. **Scaffold plugin**, `devtools/scaffold/vite.ts`, serve only: the same for `bun run gen`, on start and when a scaffold source changes. `gen` already writes only what is out of date.
4. **Register both** in `vite.config.ts` beside BeBop. `package.json` scripts stay as they are, so the gate-script test and decision 0021 are untouched.
5. **Tests, each proving a whole chain** in a temporary project, never by checking that a file exists:
   - fresh sources: start writes nothing (file times unchanged);
   - a changed token: the generated value changes, and only the affected files are rewritten;
   - an invalid token: no file changes and the finding is reported;
   - a governance test that fails when either plugin is missing from `vite.config.ts` or is not serve-only.
6. **Break on purpose**: remove a plugin from `vite.config.ts`; make a plugin apply to builds; make the token plugin write in place. Each must fail, then be restored.
7. **Preview proof**: with the preview's dev server running, change one token on purpose, run no command, and show the colour on `/dev/hues` change in the browser, with the screenshot inspected. Revert, and show it change back.
8. **Records**: decision 0022 (generated output is refreshed by the dev server; the committed output and `tokens:check` remain the source of truth for the gate), updates to the ColdLight and generation specs where they say to run the commands by hand, the Lovable-constraints row for "the preview is not started by the `dev` script", a ledger row, and the pass record in `.ai/plans/`.

## Limits

- The gate is unchanged: a stale committed file still fails `bebop`. The plugin keeps the working tree fresh; it does not commit.
- Devtools still import nothing from `src/`; the token plugin reads the colour module's path from the Style Dictionary config, as the build does.
- No change to tokens, recipes, components, routes or the workflow.

## Will be listed as not verified unless the pass proves it

- Whether files the dev server regenerates after an edit you make in Lovable's code editor are saved without a chat turn.
- Windows and macOS file watching.
- Lovable's publish build (unchanged, parking-lot 3, 10, 14).

## Done when

The probe result is shown, the four tests and three deliberate breaks are shown as output, the preview proof shows a token edit reaching the screen with no command run, and `bun run check`, `lint:ci`, `typecheck`, `test`, `bebop` and `build` pass with output pasted.

## Optional ideas, not in this pass

- A dev-only screen that lists every generated token, recipe and scaffolded feature.
