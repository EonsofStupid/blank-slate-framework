<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0034: Library batch one replaces admin stand-ins

Date: 2026-12-23
Status: accepted by approval of the Pass 7b plan

## Decision

- Eight kinds: text-area, secret-field, switch, checkbox, checkbox-group, badge, notice and list. Six behaviour primitives use the installed React Aria adapter; badge and notice use Box.
- TextArea replaces LongTextField; SecretField moves from patterns to components. The two stand-in patterns are removed.
- List is a semantic list for rows containing editing controls, and a single-select listbox when given a selection callback. Editing controls are never nested in selectable options.
- Positive, caution and critical feedback use semantic references to the emerald, amber and crimson generated palette families, including their chosen on-accent text.
- Admin long text, passwords, category selection, custom yes/no values, entry/topic/menu lists, entry status and feedback use the new kinds. Public magazine pages and data rules remain unchanged.
- Icons wait for their own batch and drawing-source decision. Package versions and the motion adapter are untouched; switch changes snap, without an animation effect.

## Why

The recorded roadmap starts with the controls the admin fakes. The design notes do not enumerate the batch, so this is the concrete batch chosen in the approved plan.

## Cost

Text area height is short or tall rather than an arbitrary row count. The list has two semantic modes. Feedback is informational unless the caller supplies a tone; text is not parsed to guess success or failure.

## Checks

[`batch-one.test.tsx`](../../src/test/coldlight/batch-one.test.tsx), the rendered completeness contract, the existing magazine screen tests and the [browser proof](../plans/pass-7b-proof.md).

## Supersedes

The two temporary field patterns and list/control stand-ins recorded in [Pass 6a](../plans/pass-6a.md); no other decision changes.
