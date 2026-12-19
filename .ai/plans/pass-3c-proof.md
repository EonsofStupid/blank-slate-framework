<!-- kind: plan | parent: pass-3c.md | owner: project | status: record -->

# Pass 3c: proof

What was run for [Pass 3c](pass-3c.md), pasted as it was printed.

## Each new rule, broken on purpose

Each was broken in the real files, seen failing in `gate-scripts.test.ts`, and restored (16 of 16 pass afterwards).

| Break                                                    | Failing test                                                                           |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `@typescript/native-preview` removed from `package.json` | names only binaries a declared dependency or engines provides; pins the type checker   |
| `lint:ci` changed to `eslint .`                          | names only binaries a declared dependency or engines provides                          |
| `node` removed from `engines`                            | starts BeBop's tools...; declares the runtimes; installs runtimes that satisfy engines |
| The `bebop` script deleted                               | names only binaries a declared dependency or engines provides                          |
| Workflow: a `git push` step added                        | never commits, pushes or opens a pull request; runs every gate script in order         |
| Workflow: `contents: write`                              | has read-only permissions and keeps no credentials                                     |
| Workflow: the `bebop` step removed                       | runs every gate script, then the build, in order                                       |
| Workflow: `exit 1` removed from the last step            | fails when the gate or the build rewrote a tracked file                                |
| Workflow: Node 20.11.1                                   | installs runtimes that satisfy engines                                                 |

## Output: the gate and the build, in this project

```text
$ bun run gen
$ node devtools/scaffold/cli.ts gen
0 file(s) updated.
exit=0
$ bun run check
$ biome check --write .
Checked 262 files in 91ms. No fixes applied.
exit=0
$ bun run lint:ci
$ biome ci .
Checked 262 files in 73ms. No fixes applied.
exit=0
$ bun run typecheck
$ tsgo --noEmit
exit=0
$ bun run test
 Test Files  24 passed (24)
      Tests  492 passed (492)
   Start at  18:55:15
   Duration  29.55s (transform 1.33s, setup 1.94s, import 4.78s, tests 63.38s, environment 2.65s)
exit=0
$ bun run bebop
$ bun devtools/bebop/cli.ts
BeBop: no findings.
exit=0
$ bun run build
ℹ Generated dist/client/_headers
ℹ Generated dist/nitro.json
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
exit=0
```

## Output: a clean copy, Lovable's global tools hidden

The commit before this pass, then this pass. The copy holds only committed files and installs from the lockfile. Two lines need reading with care: the `exit=0` after the first typecheck is the pager's, the script exited 127; and `bun run test` exited 1 in this run because the way git was lent to the copy leaked into the tests' temporary projects. The block after this one is the corrected run.

```text
global tsgo on PATH: none; /node_modules entries: 0
##### BEFORE this pass (13f90bf)
446 packages installed [395.00ms]
$ bun run typecheck
$ tsgo --noEmit
/bin/bash: line 1: tsgo: command not found
error: script "typecheck" exited with code 127
exit=0
##### AFTER this pass (1af0f53): the workflow's steps
$ bun install --frozen-lockfile
448 packages installed [244.00ms]
exit=0
$ bun run check
$ biome check --write .
Checked 262 files in 101ms. No fixes applied.
exit=0
$ bun run lint:ci
$ biome ci .
Checked 262 files in 70ms. No fixes applied.
exit=0
$ bun run typecheck
$ tsgo --noEmit
exit=0
$ bun run test
   Start at  18:56:08
   Duration  30.02s (transform 1.22s, setup 2.21s, import 4.89s, tests 66.84s, environment 2.99s)
error: script "test" exited with code 1
exit=1
$ bun run bebop
$ bun devtools/bebop/cli.ts
BeBop: no findings.
exit=0
$ bun run build
ℹ Generated dist/nitro.json
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
exit=0
$ git status --porcelain
lines=0
../@typescript/native-preview/bin/tsgo
```

Tests on the clean copy with git history visible, as a GitHub checkout has it:

```text
$ bun run test
 Test Files  24 passed (24)
      Tests  492 passed (492)
$ git status --porcelain
lines=0
```
