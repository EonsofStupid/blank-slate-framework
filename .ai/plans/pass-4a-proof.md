<!-- kind: plan | parent: pass-4a.md | owner: project | status: record -->

# Pass 4a: proof

What was run for [Pass 4a](pass-4a.md), with the relevant output as printed. The browser values are in [the browser run](pass-4a-browser.md).

## The rules, broken in the real repository

Each break was made in the committed files, run, and restored. Lines about the file tree being out of date at the time are left out; long lines are cut at 200 characters.

```text
### 1 RF400: a raw value in retro.json (shape.line = 0.25rem) -> bun run tokens:build
[RF400] section-style-value-is-reference
  token: retro.set.shape.line
  file:  tokens/section-styles/retro.json
  fix:   Point the token at another token of the same type, as {group.name}, and put any new raw value in tokens/primitive/. A section style never holds a number or a color, and never points a token a
error: script "tokens:build" exited with code 1

### 1 RF400: the same break through BeBop
  <finding tool="renderforge" rule="RF400" tool-rule="RF400" registered="true" rule-version="1" scope="tokens/section-styles/**" author="project">
    <location file="tokens/section-styles/retro.json" line="1" column="1"/>
    <tool-message>Token retro.set.shape.line breaks section-style-value-is-reference.</tool-message>
error: script "bebop" exited with code 1

### 2 RF401: retro.json with 'set' misspelled -> bun run bebop
  <finding tool="renderforge" rule="RF401" tool-rule="RF401" registered="true" rule-version="1" scope="tokens/section-styles/**" author="project">
    <location file="tokens/section-styles/retro.json" line="1" column="1"/>
    <tool-message>Token retro breaks section-style-shape.</tool-message>
error: script "bebop" exited with code 1

### 3 RF402: flat given glass's shape values -> bun run bebop
  <finding tool="renderforge" rule="RF402" tool-rule="RF402" registered="true" rule-version="1" scope="tokens/section-styles/**" author="project">
    <location file="tokens/section-styles/glass.json" line="1" column="1"/>
    <tool-message>Token glass.shape breaks section-style-distinct.</tool-message>
error: script "bebop" exited with code 1

### 4 RF900: a hand edit to the generated section-styles.css -> bun run bebop
  <finding tool="renderforge" rule="RF900" tool-rule="RF900" registered="true" rule-version="1" scope="src/styles/*.css and src/lib/coldlight/generated/**" author="project">
    <location file="src/styles/section-styles.css" line="1" column="1"/>
    <tool-message>src/styles/section-styles.css differs from what the token build writes.</tool-message>
error: script "bebop" exited with code 1

### 5 an unknown style name on the screen (flat -> brutal) -> vitest section-lab
 FAIL  src/test/domain/section-lab.test.tsx [ src/test/domain/section-lab.test.tsx ]

### 6 the select's list no longer handed the style -> vitest
 FAIL  src/test/coldlight/components.test.tsx > coldlight: a Region with a section style > hands the style to a select's list, which is drawn outside the region
 FAIL  src/test/coldlight/components.test.tsx > coldlight: a Region with a section style > gives a nested region's list the inner style, and a plain region inside 
 FAIL  src/test/domain/section-lab.test.tsx > section lab > opens the select in Retro section and gives its list the retro style
 FAIL  src/test/domain/section-lab.test.tsx > section lab > opens the select in Split left, retro and gives its list the retro style
 FAIL  src/test/domain/section-lab.test.tsx > section lab > opens the select in Split right, glass and gives its list the glass style
 FAIL  src/test/domain/section-lab.test.tsx > section lab > opens the select in Flat section and gives its list the flat style

### 7 the build no longer re-declares dependents -> vitest section-styles
     ✓ fails the run with the registry's remediation for a raw value in a style  303ms
 FAIL  src/test/devtools/renderforge-section-styles.test.ts > renderforge: section styles become scoped blocks > declares the same variables in every block and res
AssertionError: expected [ '--cl-depth-offset', …(2) ] to deeply equal [ '--cl-depth-offset', …(3) ]
 FAIL  src/test/devtools/renderforge-section-styles.test.ts > renderforge: section styles become scoped blocks > declares again, inside each block, a token built o
AssertionError: expected [ …(3) ] to include '--cl-shape-corner-inner: var(--cl-sha…'
```

After the last restore: `Generated files are fresh (9 checked).`

## The gate and the build

```text
$ bun run check
Checked 287 files in 110ms. No fixes applied.
exit=0
$ bun run lint:ci
Checked 287 files in 75ms. No fixes applied.
exit=0
$ bun run typecheck
exit=0
$ bun run test
     ✓ reaches BeBop with the registry's remediation, and clears once the file is removed  412ms
 Test Files  26 passed (26)
      Tests  551 passed (551)
   Duration  29.57s (transform 1.45s, setup 2.24s, import 6.25s, tests 83.82s, environment 3.08s)
exit=0
$ bun run bebop
BeBop: no findings.
exit=0
$ bun run build
[nitro] ✔ Generated public dist/client
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
exit=0
```
