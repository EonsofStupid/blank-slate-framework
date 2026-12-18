<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 3a: status

The approved plan is archived by Lovable as `.lovable/plan/pass-3a-coldlight-foundation-renderforge-token-pipeline-borr-2026-12-18.md`. This file tracks what it produced.

| Step | Deliverable                                                                                     | State     |
| ---- | ----------------------------------------------------------------------------------------------- | --------- |
| 1    | The generated Supabase files exempt from lint and fenced by `boundary/platform-generated`       | done      |
| 2    | Eight packages installed; six library adapters; `boundary/library-owner`                        | done      |
| 3    | RenderForge in `devtools/renderforge/`, tokens, config, scripts, BeBop source, registry entries | done      |
| 4    | Fitness rule `style/authored-css`                                                               | done      |
| 5    | Home page colored from tokens; spec, lexicon, decisions 0011 to 0015, ledger                    | done      |
| 6    | Verification and the Milestone 1 acceptance report                                              | see below |

## What differs from the plan

- `src/start.ts` may also import the generated Supabase files. The connection had already wired sign-in there; it was found when the lint rule first ran.
- A rule id was added, RF100, for a failed Style Dictionary build (a collision or a broken reference), so BeBop has a registered rule to attach to.
- The token build is started by hand, not inside Style Dictionary's constructor. The constructor's own start-up rejected where nothing could catch it, so an invalid token ended the check without a report. A test found it.

## Milestone 1 acceptance

Run in this project on 2026-12-18, Node 24.24.0, bun 1.4.5, Style Dictionary 5.8.1.

| Item                                                              | Result          | Evidence                                                                                                                                                                                                     |
| ----------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bun run tokens:test` reports 6 passing tests                     | pass, with more | The six rule cases pass as written. The script now runs 20 tests: those six plus build, check, RF002, RF900, a broken reference, a collision, and the chain through BeBop                                    |
| `bun run tokens:build` writes three files and exits 0             | pass            | "RenderForge wrote 3 files."; exit 0                                                                                                                                                                         |
| `bun run tokens:check` prints "Generated files are fresh"         | pass            | "Generated files are fresh (3 checked)."                                                                                                                                                                     |
| A raw value in a semantic token fails with RF002; reverted        | pass            | `[RF002] semantic-must-reference`, token `surface.page`, exit 1; the app build also stopped with RF002                                                                                                       |
| A hand edit to `src/styles/tokens.css` fails with RF900; reverted | pass            | `[RF900] generated-tokens-fresh`, exit 1                                                                                                                                                                     |
| The preview shows the token colors on the index route             | pass            | A browser read the computed colors: background `rgb(247, 247, 248)`, text `rgb(17, 17, 19)`, equal to the token JSON. Changing `color.gray.50` and rebuilding changed the page; restoring it changed it back |
| Which route produced the committed files                          | route 1         | Lovable ran `bun run tokens:build` in its sandbox and committed the result                                                                                                                                   |

The spec's wording "6 passing tests" is met by the six cases, not by the count, because the tests moved to `src/test/` and grew.

## Rules broken on purpose

Each was broken in the real repository, seen through `bun run bebop`, and reverted.

| Change                                               | Rule that fired               |
| ---------------------------------------------------- | ----------------------------- |
| A primitive color set to a reference                 | RF001                         |
| A semantic token set to a raw value                  | RF002                         |
| The color group's type removed                       | RF003                         |
| A group renamed `Cyan_Main`                          | RF004                         |
| A reference to a token that does not exist           | RF100                         |
| A line added to the generated stylesheet             | RF900                         |
| A token changed without rebuilding                   | RF900                         |
| A stylesheet added under `src/routes/`               | `style/authored-css`          |
| A custom property added to the entry stylesheet      | `style/authored-css`          |
| `zustand` imported in `src/lib/`                     | `boundary/library-owner`      |
| `motion/react` imported in a ColdLight component     | `boundary/library-owner`      |
| `style-dictionary` imported in `src/lib/`            | `boundary/library-owner`      |
| The generated Supabase client imported in `src/lib/` | `boundary/platform-generated` |
| The Supabase SDK imported in `src/lib/`              | `boundary/vendor-sdk`         |

The real build was run twice: clean, it passed; with the RF002 change, it stopped with the rule id, the file and the fix.

## Not verified

- Whether the token build runs in Lovable's publish build. Parking-lot item 3.
- Whether an inline `style` that sets only CSS variables is flagged by a Lovable check. The home page now does this once; no flag was seen in this session. Parking-lot item 17.

## After the code review

Two gaps were found by an independent review and closed, each with a test.

- Whole generated folders were left out of lint, so a hand-written file placed in one escaped every check. Lint now leaves out each generated file by name.
- The entry-stylesheet check read line by line, so a rule placed between two imports on one line passed, as did a stylesheet inside a data URL. It now reads statement by statement.
