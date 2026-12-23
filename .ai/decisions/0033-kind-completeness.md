<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0033: A kind is fully drawn, reachable and typed

Date: 2026-12-23
Status: accepted by approval of the Pass 7b plan

## Decision

- The recipe is the single list of parts, axes, presets and state names. Generated CSS and types follow it.
- New variant props enumerate the generated runtime recipe; generated `<Kind>Axes` aliases expose the same types.
- A component token must be read by its recipe, bindable, or listed under `layout` for geometry code. The list is checked for real token names.
- State names must belong to the behaviour vocabulary. Every kind must have a unit and rendered examples that draw every part and variant and reach every state through interactions or state props.
- The rendered contract runs in the gate and through BeBop as SARIF; BeBop returns XML with the correction. Test crashes fail the tool.
- The developer state matrix forces attributes only for visual reference. It never supplies evidence to the behaviour contract.

## Why

A generated name with no working rendered use is not a complete library kind. The owner asked for faithful checks and visible examples, not a catalogue that can silently drift from the code.

## Cost and limits

The gate runs the rendered contract both in tests and in BeBop. RF303's vocabulary is shared, not mapped per primitive; reachability is proven by tests. Coverage is per kind, not every part/state or multi-axis preset combination. CSS needs browser proof.

## Checks

[Kind completeness](../specs/coldlight-completeness.md) names every check. Six deliberate breaks are in [the pass proof](../plans/pass-7b-proof.md).

## Supersedes

No decision. Extends [0017](0017-recipes-generate-component-rules.md) and [0031](0031-unit-folders-and-depth.md).
