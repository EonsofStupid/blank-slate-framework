<!-- kind: spec | parent: coldlight.md | owner: owner | status: partial -->

# ColdLight: checks

Every "must" of [the ColdLight spec](coldlight.md) and the check that enforces it. Split from that file when it passed its size cap; nothing was trimmed.

| Must                                                               | Check                                                                                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| A token that breaks a rule fails the token build and the app build | [`src/test/devtools/renderforge.test.ts`](../../src/test/devtools/renderforge.test.ts); BeBop source `renderforge` |
| The committed output equals what the build writes                  | RF900, same test                                                                                                   |
| No hand-written stylesheet, no inline style but variables          | [`src/test/devtools/fitness-style.test.ts`](../../src/test/devtools/fitness-style.test.ts)                         |
| Style Dictionary is imported only by RenderForge                   | lint rule `boundary/library-owner`                                                                                 |

Recipes and section styles have their own tables: [recipes](coldlight-recipes.md#checks), [section styles](coldlight-section-styles.md#checks).

A rule with no check is labelled guidance in the table of [the ColdLight spec](coldlight.md#no-authored-css).

## Complete kinds

RF302, RF303 and the four rendered `kind/` checks: [kind completeness](coldlight-completeness.md). All six were broken on purpose in [Pass 7b](../plans/pass-7b-proof.md).
