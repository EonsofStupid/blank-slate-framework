# Pass 7b: library batch 1, the controls the admin fakes

One pattern: **a kind is complete only when everything its recipe declares is drawn, reachable and typed**. Eight kinds are added through `bun run new:kind` to prove it.

## Where this differs from your wording or from common practice

- **The design notes hold no list of kinds, parts, variants or states.** I read them again this turn: they give the engine (recipes, resolver, section styles, frame), the order of work and "the kinds the admin fakes". The names below are therefore my choice, taken from the standard accessibility patterns that React Aria (already installed, 1.23.0) implements. Change any of them before approving.
- **A component is not generated whole.** Elsewhere, and here, the generator writes the fixed file set and a starting look; types, CSS and the catalogue are generated from the recipe; the behaviour wiring in `<kind>.tsx` is authored. What this pass adds is the check that the authored part and the recipe cannot drift apart.
- **"Primitive" has two meanings here.** In this repository a primitive is behaviour with no look (`primitives/`); a kind is the styled component (`components/`). Each new kind gets both.
- **The icon is left out, against the note in parking-lot 65** that planned it for this batch. An icon set needs a source for its drawings and a place for them outside the three-file unit, which is a second pattern. Proposed as Pass 7b-2. The rail keeps its two-letter marks until then.

## The batch

| Kind | Replaces in the admin | Parts | Variants | States |
| --- | --- | --- | --- | --- |
| `text-area` | long text drawn as a text field | root, label, control, note | size: short, tall | focused, focus-visible, invalid, disabled |
| `secret-field` | password drawn as a text field | root, label, control, reveal | none | focused, focus-visible, invalid, disabled |
| `switch` | yes/no drawn as a select | root, track, thumb, label | none | selected, hovered, pressed, focus-visible, disabled |
| `checkbox` | none today | root, box, mark, label | none | selected, indeterminate, hovered, focus-visible, invalid, disabled |
| `checkbox-group` | categories drawn as a row of buttons | root, label, items, note | direction: row, column | invalid, disabled |
| `badge` | post status shown as plain text | root | tone: neutral, accent, positive, caution | none |
| `notice` | errors and "saved" shown as plain text | root, title, body | tone: info, positive, caution, critical | none |
| `list` | lists drawn as cards | root, item, lead, body, trail | density: roomy, snug | hovered, focus-visible, current |

- `long-text-field` and `secret-field` exist today as patterns. They become kinds and the two patterns are removed; every caller is moved.
- `badge` and `notice` need two semantic colour families that do not exist (positive, caution; critical reuses caution's ramp at a stronger step unless the chroma scale gives it its own). They are added to `tokens/semantic/` as references into the chroma scale, so RF200 (contrast) covers them.
- Every value of every new kind is a reference to a semantic slot, so retro, glass and flat restyle all eight without a line written for them.

## The new rule family: kind completeness

The first step is to run each rule against the 14 existing kinds and list what does not conform, before anything is fixed. I have not run them yet, so I state nothing about how many fail.

| Rule | Fails when | Where it runs |
| --- | --- | --- |
| RF302 `recipe-token-unused` | a component token is read by no recipe value, is not bindable and is not listed as read by layout | token build |
| RF303 `recipe-state-unknown` | a recipe names a state that no behaviour primitive can set | token build |
| `kind/part-drawn` | a part in the recipe is drawn by none of the kind's examples | test over every kind |
| `kind/variant-drawn` | a variant value or preset is drawn by no example | same |
| `kind/state-reached` | a state in the recipe is reached by no listed interaction (press, hover, focus, select, invalid, disabled) | same |
| `kind/props-match` | a prop that picks a variant accepts a value the recipe lacks, or lacks one it has | same, from the props schema |

- The frame's widths are tokens read by layout classes, not by its recipe. RF302 therefore needs a short `layout` list in a recipe file naming such tokens; the existing frame test already keeps those names real. This is the one change to the recipe shape (RF301).
- The four `kind/` rules run as a generated test over `UNITS`, because only a rendered example shows what is drawn. They report through BeBop's XML with the kind, the missing name and the correction, like the structure rules.
- Each of the six rules is broken on purpose in the real repository and its message is shown.

## Types

- `generated/kinds.ts` already types parts, presets, variant values and states. This pass adds generated `<Kind>Axes` unions that each kind's props schema is checked against (`kind/props-match`), so a variant is written once, in the recipe.
- No hand-written union of variant names stays in a component file for the new kinds. The 14 existing kinds are moved only where a rule above fails on them.

## Visible examples

- `/dev/kinds` gains, for every kind, a matrix: one row per variant value, one column per state, each state forced through its data attribute so hover and focus can be seen side by side without a pointer.
- `/dev/patterns` already draws every kind's examples inside retro, glass and flat; the eight new kinds appear there with no code of their own.
- The admin uses the real kinds: the post editor (long text, yes/no, categories, status), sign-in (password), the post, topic and menu lists, and the saved or failed messages. No behaviour changes; only which control is drawn. The magazine's public pages are not touched.

## Build order

1. Regenerate the tree; run the six rules read-only against today's kinds; record the list.
2. Add the rules, their registry entries and tests; fix what step 1 listed.
3. Semantic colour families for positive, caution and critical.
4. Behaviour primitives through the React Aria adapter: text area, secret field with reveal, switch, checkbox, checkbox group, list. Badge and notice use the existing box.
5. `bun run new:kind` eight times; author each recipe, tokens file, component and examples until the rules pass.
6. The state matrix on `/dev/kinds`.
7. Move the admin onto the new kinds; remove the two patterns.
8. Break each rule on purpose; browser run; records; full gate and build, pasted.

## Proof

- Tests that follow the whole chain for each kind: props in, element drawn with its part and variant attributes, a person's action (key or pointer), the outcome (callback value and the state attribute the stylesheet selects). Each fails if the chain breaks.
- A browser run on `/dev/kinds`, `/dev/patterns` in all three section styles, and the admin's editor and sign-in on a second copy of the app with in-memory data: computed styles compared between styles to show the kinds differ in shape, depth, material and type; every screenshot opened and inspected before it is cited.
- Keyboard: Tab order, Space on switch and checkbox, arrow keys in the list, the reveal button on the secret field.
- The gate and `bun run build` shown as output, and a clean-copy run of `new:kind`.

## Records this plan lists

- Decision 0033: a kind is complete when its recipe is fully drawn, reached and typed; the `layout` list.
- Decision 0034: the batch-1 names, and positive, caution and critical as semantic families.
- Spec: a "completeness" section in `.ai/specs/coldlight-kinds.md`; the rule table in `coldlight-recipes.md` and `coldlight-checks.md`; registry entries; lexicon entries for the eight kinds.
- Milestone 8; ledger rows; `.ai/plans/pass-7b.md` and its proof; parking-lot 53 closed, 65 reworded, new items for what is not verified.
- Root `AGENTS.md`: the one line proposed after 7a, under Structure: "A ColdLight unit starts with `bun run new:kind <name>` or `bun run new:pattern <name>`." Approving this plan approves that line; say so if not.

## Not in this pass

- The icon kind and its set (7b-2), dialogs, menus, tabs, toasts, date and file inputs, a form kind with validation rules (batch 2 or later).
- Seeds (7c), effects (7d), the BeBop screen (7e), specialist instructions (7f), one-click install (7g), Pass 3e.
- `src/adapters/motion` and package versions stay untouched; nothing is installed.
- The four checks still open from before: Supabase sign-in in a browser, the real PostgreSQL driver rerun, publishing, GitHub Actions with this code.

## Risks stated now

- The switch thumb moves; with motion off limits it moves without easing beyond a token duration already in `tokens/primitive/motion.json`, if the recipe keywords allow a transition. If they do not, it snaps and that is listed.
- React Aria hides the real checkbox and switch inputs with inline geometry. The "no colour inline" test must still pass; if the library sets a colour, the adapter removes it as it does for the wheel.
- If RF302 finds many unused tokens in existing kinds, removing them changes generated CSS. I will compare the pages before and after and report any pixel that moves.
