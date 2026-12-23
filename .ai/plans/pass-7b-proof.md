<!-- kind: plan | parent: pass-7b.md | owner: project | status: record -->

# Pass 7b proof

Scope and limits: [pass record](pass-7b.md). Gate output will be appended after the final run.

## Deliberate breaks

Each broke the real repository, failed BeBop with its registered correction, and was restored; generated token output was rebuilt after each break.

| Rule               | Break                                | Result                 |
| ------------------ | ------------------------------------ | ---------------------- |
| RF302              | unused card token                    | registered XML failure |
| RF303              | card teleported state                | registered XML failure |
| kind/part-drawn    | undrawn card part                    | registered XML failure |
| kind/variant-drawn | accent button example removed        | registered XML failure |
| kind/state-reached | card hovered state without behaviour | registered XML failure |
| kind/props-match   | button props accepted extra tone     | registered XML failure |

## Browser

Chromium at 1280×1800: native Space toggled switch and checkbox; ArrowDown moved list focus to its second option; password reveal/hide preserved the value; switch matrix expanded. All eight kinds' computed shape, depth, material and type differed across each pair of retro/glass/flat. Material comparison includes the material-edge semantic slot, not background colour alone. CheckboxGroup is a layout wrapper: its visible checkbox control was measured, not an invented surface on the group root. Matrix attributes did not count as interaction proof.

Isolated copy, finally restarted at port 8094: memory sign-in and ownership, new post with real textarea and category checkbox and native Space on the featured-story switch, saved feedback, reload preserving text and category, saved post visible in List. Storage was seeded PGlite, not real Supabase. A screenshot captured during save navigation was blank and rejected; the post-list capture was inspected. A fresh capture of the editor's What it says region after reload was inspected: title, generated address and stored textarea body are visible.

## Clean copy

`bun install --frozen-lockfile`: 449 packages. `bun run new:kind proof-status`: generated the fixed file set and token output, exit 0. Copy had no Git history of its own; no claim of a full clean-clone gate.

## Tests

Persistent control tests prove props → rendered part/variant → action → callback/state outcome. Completeness enumerates every recipe and exact variant schema. RF302/RF303 have real token-build regressions.

## Verification cautions

- A first full-suite run was stopped at 60 seconds. A later run finished: two old assumptions failed (resolver kind-list order, bindable error path); both were corrected and their targeted suites passed 53 tests.
- The final kind suite includes 67 completeness checks over every recipe, not just the eight new kinds. An early Text alias omission was found and fixed.
- Existing Button tests emit React act warnings; these are visible test output, not hidden or suppressed. The pass adds no warning suppression.
- A copied Vite test server retained older modules after files were refreshed. It was stopped and restarted on 8094 before the final featured-switch save/reload journey.
- Blank screenshots and captures during navigation were rejected. Only inspected, content-bearing captures are evidence.

## XML evidence excerpts

```text
<finding tool="renderforge" rule="RF302" tool-rule="RF302" registered="true" rule-version="1" scope="tokens/recipes/**" author="project">
<finding tool="renderforge" rule="RF303" tool-rule="RF303" registered="true" rule-version="1" scope="tokens/recipes/**" author="project">
<finding tool="kinds" rule="kind/part-drawn" tool-rule="kind/part-drawn" registered="true" rule-version="1" scope="src/lib/coldlight/**" author="project">
<finding tool="kinds" rule="kind/variant-drawn" tool-rule="kind/variant-drawn" registered="true" rule-version="1" scope="src/lib/coldlight/**" author="project">
<finding tool="kinds" rule="kind/state-reached" tool-rule="kind/state-reached" registered="true" rule-version="1" scope="src/lib/coldlight/**" author="project">
<finding tool="kinds" rule="kind/props-match" tool-rule="kind/props-match" registered="true" rule-version="1" scope="src/lib/coldlight/**" author="project">
```

The XML excerpts above are from real BeBop runs. Full corrections came from the unchanged registry entries for each rule. No rule was disabled to get a passing result.

## Production-build correction

BeBop also runs from Vite's build-start hook. That process sets NODE_ENV=production; the newly added rendered contract inherited it and React's production build has no act API. The build failed rather than silently treating the test as a pass. The runner now explicitly launches Vitest with NODE_ENV=test while leaving the application build in production. Running the runner under a production parent returned empty SARIF, exit 0. The production build is rerun separately.

## Passing gate output

```text
=== bun run check ===
$ biome check --write .
Checked 498 files in 213ms. No fixes applied.
exit 0: bun run check
=== bun run lint:ci ===
$ biome ci .
Checked 498 files in 145ms. No fixes applied.
exit 0: bun run lint:ci
=== bun run typecheck ===
$ tsgo --noEmit
exit 0: bun run typecheck
=== bun run test -- --maxWorkers=2 ===
$ vitest run "--maxWorkers=2"
 Test Files  43 passed (43)
      Tests  1008 passed | 13 skipped (1021)
   Duration  64.13s (transform 1.57s, setup 2.87s, import 13.39s, tests 101.40s, environment 5.31s)
exit 0: bun run test -- --maxWorkers=2
=== bun run bebop ===
$ bun devtools/bebop/cli.ts
exit 0: bun run bebop
=== bun run build (after test-environment correction) ===
$ vite build
✓ built in 400ms
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
exit 0: bun run build
```

The full-suite output includes 13 existing real-driver tests skipped because no external PostgreSQL test URL was supplied. A skipped test is not claimed as verified. The build is the sandbox production build, not Lovable publishing.
