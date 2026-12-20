# Pass 4a: section styles

One pattern: a section style, a scoped block of token re-pointings that restyles every kind inside it. No new kinds, flags, factory or ops.

## Read first

- Items 1 to 5 in your message are Pass 3c and are done: commits `1af0f53` to `70eb27a`, record in `.ai/plans/pass-3c.md`. GitHub run 4 passed them. This plan covers the section-styles pass only.
- The dev-regeneration plan (Pass 3e) was written but never shown. It is held, not dropped; ask and I will show it. Until then, generated files are produced with `bun run tokens:build` as today.
- I tried to keep an open-work list in a root `roadmap.md`. BeBop refused it (`kb/reachable`: a root file must be linked from the rules), so I removed it rather than touch the map without approval. Open work is listed at the end of this plan instead.

## What was read for this plan (this turn)

- Fresh `bun run gen`: 0 files updated. `tokens/section-styles/` holds only a README that says "Not read by the build yet".
- A kind's tokens are declared on its own element (`--cl-button-radius: var(--cl-radius-md)`), by decision 0017, so a value set on an ancestor already reaches it. That is the hook this pass uses.
- What the eight kinds can express today, from `tokens/component/`:
  - Shape: yes (radius, stroke) on button, region, select, text-field.
  - Material: only `region`, as a `flat | glass` variant chosen by a prop, not by a token.
  - Depth: none. No kind has a shadow except the accent button's glow, and there is no elevation token.
  - Type: only `page` sets a font family; text inherits it from outside any section.
- `select` has two detached parts drawn outside its root (the popover), so they do not sit inside the section in the page.

## Where your brief and the real mechanics differ

1. **"Restyles every kind inside it" cannot be done with a block alone today.** Depth, material and type are not readable from tokens by most kinds. The existing kinds therefore gain component tokens and recipe lines for shadow, material strength and blur, and font family. No kind is added; four existing kinds change (button, region, select, text-field), and text takes its family from the region.
2. **A scope that only overrides variables has two traps**, both common in practice:
   - A variable computed at the page root does not recompute inside the scope. The build will re-declare, inside each block, every token that depends on one the style re-points.
   - A nested style inherits whatever the outer one set and the inner one did not. The build will make every block declare the same set of variables, filling gaps with the base values, so the right half of the split section cannot pick up anything from retro.
3. **Popovers leave the section.** The select's list is drawn at the end of the page, outside the scope. Detached parts will carry the section-style attribute themselves, taken from the nearest section. Without this, an open select inside a retro section would look default.
4. **Glass over a plain background shows little blur.** With existing kinds only there is no image or gradient to sit behind it. Glass will still differ by translucency, corner, soft shadow and type, and the proof will say what the blur could and could not show.

## Design

- **Authoring**: `tokens/section-styles/<name>.json`: `{ "style": "retro", "set": { "radius.md": "{radius.none}", ... } }`. A value is a reference to an existing token and nothing else. Raw values go in `tokens/primitive/` as usual (new primitives such as a zero radius, a heavy stroke, hard and soft shadows, a serif stack, full strength, zero blur). Fonts are system stacks; nothing is downloaded.
- **Output**: a generated `src/styles/section-styles.css`, imported by the entry stylesheet, with one block per style: `[data-cl-section-style="retro"] { ... }` holding variables only. A generated list of style names for the resolver.
- **New rules**, each with a registry entry and fix text:
  - RF400: a section-style value is a token reference.
  - RF401: the file's shape, its name, and that every target token exists and is not a component token.
  - RF402: every style sets at least one token in each of Shape, Depth, Material and Type, and every pair of styles differs in each of those four. This makes "not colour alone" a failing build, not a promise.
- **Runtime**: the resolver accepts a section style, checks the name against the generated list and returns the attribute. `Region` gains a `sectionStyle` prop. A small context passes the name to detached parts.
- **The three styles**:

| | Shape | Depth | Material | Type |
| --- | --- | --- | --- | --- |
| retro | square corners, heavy line | hard offset shadow, no blur | solid, opaque | monospace, bold |
| glass | large corners, hairline | soft wide shadow | translucent with blur | sans, regular |
| flat | small corners, no line | none | solid, opaque | serif, medium |

- **The page**: `/dev/sections`, a development-only screen in the `devfactory` domain, scaffolded with `bun run new devfactory/section-lab`, as decision 0019 requires for screens that exist to show ColdLight. It holds a retro region; a region split into a left retro region and a right glass region; and a flat region. Each holds the same text, button, text field and select. Tell me if you want it on the home page instead; that changes the blank-start page and its test.

## Steps

1. Primitives and the component-token and recipe additions for depth, material and type on the existing kinds. Default look unchanged outside a section; shown by the existing component tests and a before/after screenshot of `/dev/hues`.
2. RenderForge reads `tokens/section-styles/`: loader, RF400 to RF402, the stylesheet format, the names format, config wiring, registry entries.
3. Author retro, glass and flat.
4. Resolver, `Region` prop, context for detached parts.
5. The screen and its thin route.
6. Tests, each a whole chain:
   - a fixture style goes in, the block comes out with dependents re-declared and the same variable set in every block;
   - each rule fails on a fixture built to break it;
   - the resolver refuses an unknown style and lists the valid ones;
   - the screen renders the three sections with the attribute on each region and on the opened select's popover.
7. Break on purpose in the real repository, then restore: a raw value in a style (RF400); a wrong shape (RF401); two styles with the same shape values (RF402); a hand edit to the generated stylesheet (RF900); an unknown style name passed to `Region`.
8. Browser proof on `/dev/sections`, by reading computed styles and inspecting the screenshot:
   - the same button in retro, glass and flat differs in corner radius, shadow, background opacity and font family;
   - the left half of the split equals the top retro section, and the right half holds no retro value;
   - the select is opened inside the retro section and its list is retro.
9. Records: decision 0022 (section styles; the `data-cl-section-style` attribute added to 0017's list), a section-styles spec linked from the ColdLight spec and the map, milestone 5, lexicon and `tokens/` README lines, ledger rows, the pass record and proof, parking-lot items for anything unverified.

## Limits

- Section styles re-point tokens; they do not choose different recipes or presets per kind. The lexicon's wider meaning ("the recipes and tokens chosen") is left for a later pass and recorded as open.
- Motion and colour are not required to differ and are left as they are.
- jsdom cannot evaluate the cascade, so the visual differences are proven in the browser run and recorded, not in a committed test. Whether a committed browser test is wanted becomes a parking-lot item.
- Themes (`tokens/themes/`) stay unbuilt.

## Done when

Steps 6 to 8 are shown as output with the inspected screenshot, the five deliberate breaks are shown failing and restored, and `bun run check`, `lint:ci`, `typecheck`, `test`, `bebop` and `build` pass with output pasted, followed by the "not verified" list.

## Open work outside this pass

- Pass 3e (dev-server regeneration): held, unshown.
- GitHub run for commit `b80ccb0`: not yet inspected.
- Where an open-work list may live under the knowledge-base rules: needs your decision.
