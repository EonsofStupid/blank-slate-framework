<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 7b: complete library batch one

Approved unchanged on 2026-12-23. Archived plan: `.lovable/plan/pass-7b-library-batch-1-the-controls-the-admin-fakes-2026-12-23.md`. Proof: [gate, breaks and browser checks](pass-7b-proof.md).

## Built

- Eight generated kind folders: text-area, secret-field, switch, checkbox, checkbox-group, badge, notice, list.
- Six behaviour primitive folders, made through the same unit generator. Badge and notice use the existing Box.
- Eight recipes and component token files; semantic positive, caution and critical palette references; generated CSS, runtime catalogue and `<Kind>Axes` aliases.
- RF302 unused-token check; RF303 behaviour-state vocabulary; rendered part, variant, state and exact props-domain checks. Every recipe must have a unit, including Text's legacy text-block alias.
- BeBop runs the rendered contract through a SARIF-producing runner and returns registered XML corrections. All six rules were broken in the real repository and restored.
- Every kind has examples and an expandable, explicitly simulated visual state matrix on `/dev/kinds`. `/dev/patterns` draws the batch inside all three styles.
- Admin long text, password, custom yes/no, categories/tags, lists, status badges and feedback use the real kinds. The two stand-in field patterns were removed.

## Audit before correction

RF302 found 23 previously unlisted consumed tokens: two wheel radii, eight frame dimensions/layers and thirteen hue steps. The radii and frame values are declared under layout; hue steps are bindable. No token was removed from those existing kinds.

Rendered checks found the table's empty part lacked an example. A later coverage audit caught Text's legacy alias bypassing the initial scan; caption, code and heading examples were missing. Those are now included and a recipe-to-unit equality test prevents another omission.

Every existing kind's declared states were reached by interaction or state props. The rendered audit and token failure outputs were retained under `/tmp/p7b/` during the pass.

## Differences from the plan

- The generator gained a primitive target: existing primitives were migrated in 7a, but there was no command to add their fixed file set. No new folder shape was introduced.
- The completeness spec was split into [its own file](../specs/coldlight-completeness.md), because coldlight-kinds.md was already near its size cap.
- List supports ordinary semantic rows for editing controls, and listbox selection only when given a selection callback. Nesting editing controls in an option would be incorrect.
- Critical uses the existing crimson palette, rather than a stronger caution step; its own text pairing is already contrast-checked.
- Feedback uses informational tone unless the caller supplies an outcome; no string parsing guesses whether a message succeeded.
- Existing Text examples and the table's empty example were expanded. Their public rendering is unchanged.
- Matrix state attributes are explicitly simulated and excluded from behaviour proof.

## Decisions and records

[0033](../decisions/0033-kind-completeness.md), [0034](../decisions/0034-library-batch-one.md), completeness spec, recipe/check links, milestone 8, lexicon, ledger and parking lots. The root rule line could not fit its 5 KB cap (5257 bytes). It was not added; the same rule is already enforced and recorded in ColdLight's nested AGENTS.md. No existing owner rule was trimmed.

## Not verified

- Real Supabase sign-in/writes, publishing and GitHub Actions with this code; real PostgreSQL driver rerun remain open from earlier passes.
- Firefox, Safari, mobile and visual CSS in the CI gate (75).
- Production admin proof: browser save/reload used seeded PGlite and memory auth on an isolated copy (76).
- Exhaustive per-part/state and multi-axis preset coverage, a per-primitive state map, inferred layout consumption (77).
- Public-page pixel comparison before/after (78); public render tests and untouched public page source are not that proof.
- Icons (65), form semantics (74), seeds, effects and later platform passes remain deferred.
