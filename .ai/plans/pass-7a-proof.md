<!-- kind: plan | parent: pass-7a.md | owner: project | status: record -->

# Pass 7a: proof

What was run for [Pass 7a](pass-7a.md), on 2026-12-23, in the Lovable sandbox.

## The magazine before and after the patterns

The page's markup was saved from the running app before any change and compared after, with the development-only source markers removed.

| Page                                 | Markup                                                            | What a screen reader is told |
| ------------------------------------ | ----------------------------------------------------------------- | ---------------------------- |
| `/`                                  | identical, 18,862 characters                                      | identical                    |
| `/category/news`                     | identical, 5,754 characters                                       | identical                    |
| `/search?q=river`                    | identical, 4,663 characters                                       | identical                    |
| `/posts/ferry-returns-to-the-island` | one class differs: the tag row's `gap-3` is now `gap-x-3 gap-y-1` | identical                    |

## Browser run: 10 of 10

Chromium at 1280 by 1800 against the preview, and against a second copy of the app on port 8092 with in-memory data and sign-in for the admin. Every screenshot was opened and showed real content.

1. `/dev/patterns` draws the top bar, the rail, the screen, the panel and the bottom bar; the rail is 224px and the panel 288px, both from tokens.
2. "Icons only" shrinks the rail to 80px; the labels leave the screen; each 32px mark sits inside the rail and shows its label on hover.
3. The choice survives a reload, with no hydration warning.
4. By keyboard: Enter on the rail switch, Tab to the panel switch, Enter hides the panel, Space shows it; focus stays on the switch.
5. The top bar stays at the top while the page scrolls, on layer 20 from the token.
6. The same story card is drawn differently in retro (square, hard offset shadow, mono type), glass (24px corners, soft shadow) and flat (6px corners, no shadow).
7. One style and the kinds can be chosen; the frame's own two examples are drawn inside it.
8. On the second copy: the first account is made, the admin opens in the frame with nine rail items, and in icon-only mode a mark alone moves to Settings and marks it current.
9. At 390px the rail sits above the screen and nothing scrolls sideways.
10. No page error and no console error on any screen.

A first run reported a hydration warning. It came from the test, which took a screenshot while the screen was still loading; the screenshot tool hides the text cursor by setting a style. With that turned off the warning is gone, and `/dev/kinds` and `/sign-in` were checked separately to be clean.

## Rules broken on purpose

Each was broken in the real repository, seen failing, and put back; BeBop reported no findings afterwards.

| #   | Break                                             | Failed with                                                                             |
| --- | ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | A component's examples file deleted               | BeBop, `structure/kind-files`, naming the file and `bun run new:kind`                   |
| 2   | A recipe added with no folder and no tokens       | BeBop, `structure/kind-pair`, twice                                                     |
| 3   | The site imports a file inside a pattern          | BeBop, `structure/kind-entry`, line 13                                                  |
| 4   | A route imports a feature's `ui/` file            | BeBop, `structure/depth` ("5 folders deep ... The limit there is 4") and `domain/entry` |
| 5   | A unit's `index.ts` edited by hand                | BeBop, `gen/drift`                                                                      |
| 6   | `kinds.ts` edited by hand                         | BeBop, `RF900`                                                                          |
| 7   | The frame asks for the part `header`              | typecheck: `"header"` is not assignable to the frame's parts                            |
| 8   | A rail width written as `md:w-56`                 | 2 tests fail: the token-name test and the icon-only test                                |
| 9   | The story list drops its headline link            | 6 tests fail, 5 of them through the real magazine pages                                 |
| 10  | The frame choice no longer written to the browser | 4 tests fail                                                                            |

## A throwaway kind in a clean copy

The working tree was copied without `node_modules` or build output, dependencies were installed (449 packages), and `bun run new:kind status-badge` ran. It wrote the two token files, the two authored files, the unit's index, the layer's index and the file tree; the token build put `status-badge` in `components.css` and in `kinds.ts`. With the kind in place: lint clean, typecheck clean, BeBop no findings, build passed, 908 tests passed.

Five tests failed there, and each taught something:

- Two were real and are fixed: a list of developer routes that did not name `/dev/patterns`, and a count of generated files that was 9 and is now 10. Both pass in the copy after the fix.
- Three were the copy itself: it has no git history, and lending it this repository's makes the tests that need a project without git fail instead.

The copy was then deleted. Git refuses `git init` here, so the copy could not have a history of its own.

## Gate and build

Run in this order in the repository itself, after the last change. The test command is `bun run test` with its workers capped at two, so it shares the sandbox with the preview.

```text
$ bun run check
Checked 455 files in 162ms. Fixed 2 files.
exit 0
$ bun run lint:ci
Checked 455 files in 123ms. No fixes applied.
exit 0
$ bun run typecheck
$ tsgo --noEmit
exit 0
$ bunx vitest run --maxWorkers=2
 Test Files  41 passed (41)
      Tests  912 passed | 13 skipped (925)
exit 0
$ bun run bebop
BeBop: no findings.
exit 0
$ bun run build
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
exit 0
```

The two files `check` fixed were this record and the ledger, reformatted. The 13 skipped tests are the Postgres contract through the real driver, which needs a database address; they are unchanged by this pass.
