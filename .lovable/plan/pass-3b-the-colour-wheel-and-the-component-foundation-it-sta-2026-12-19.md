# Pass 3b: the colour wheel, and the component foundation it stands on

The brief was written for your `cl` repo. I read your newest ColdLight project (the closest match in the workspace: it has `chroma.js`, the 24-hue scale, Button, ColorSlider, Surface, TextField and Select, but no `architecture.json`, no `Region` and no `devfactory`). This plan builds the same result here, under this project's rules.

## What you get

A developer screen at `/dev/hues` where you pick or edit a hue on an OKLCH wheel and immediately see:

- the 13-step ramp the token build would write,
- an accent button on a glass surface and on a flat surface in that hue,
- the contrast result (pass, or the ratio when it fails AA),
- a warning when the hue sits within 10 degrees of a registered hue on the same curves,
- a "Proposed change" box with the JSON entry and a Copy button. Nothing is written to `tokens/` from the screen.

## Where this differs from the brief, and why

| Brief (`cl`) | Here | Why |
| --- | --- | --- |
| Component CSS is hand-written, reading only `--cl-<component>-*` | Component rules are generated from recipe JSON | Decision 0015: no authored CSS. This pass settles parking-lot item 18. |
| Token build imports the maths from `src/` | Maths lives once in `src/lib/coldlight/color/chroma.ts`; the root Style Dictionary config hands it to RenderForge | Devtools may not import `src/`, and must stay extractable. Still one copy. |
| Button, Region, TextField, Select already exist | Built in this pass, minimal and real | This project has no components yet (Milestones 2 and 3 were not started). |
| React Aria is imported by components | `react-aria-components` gets one owning folder, `src/adapters/aria/` | Decision 0013. |
| Playwright e2e suite, roster, six-file shape, `architecture.json` laws | Vitest chain tests, a browser check, BeBop rules | Those files do not exist here; this project's contracts and checks apply. |
| Ledger entry in `.memory/ledger.json` | Row in `.ai/ledger/` and a decision | Same fact, this project's home for it. |
| Dev screen "removed from publish" | The route answers not-found outside development and its code is loaded only in development | One Lovable project publishes one build. |

Things worth knowing before we build:

- React Aria's wheel is an HSL wheel. Only its angle is used, read as the OKLCH hue. Its spoken colour name would be wrong (HSL 0 is red, OKLCH 0 is crimson-pink), so the wheel announces the nearest registered hue name and the angle instead.
- Style Dictionary still only writes values. Turning recipes into rules is our own format on top of it. That is unusual; the usual practice is what `cl` does (hand-written CSS that reads only variables). It is what "the AI never writes CSS" requires.
- The existing hex primitives (`gray.50`, `gray.900`, `cyan.500`) are replaced by generated OKLCH ramps. The home page colours shift slightly.

## Build steps

Each step ends with its checks green before the next starts.

### 1. One copy of the colour maths

- `src/lib/coldlight/color/chroma.ts`: ported from `chroma.js` with the same exports, names, arithmetic and comments; types added (`Oklch`, `Step`, `HueSpec`, `Ramp`, `GroundStep`, `GroundRamp`); erasable TypeScript, no imports.
- `src/lib/coldlight/color/hue-spacing.ts`: exactly as written in the brief.
- Tests: the ported chroma tests, and the six hue-spacing cases the brief lists.

### 2. Chroma scale in the token build

- `tokens/scale/chroma.json` with `$chromaScale.hues`, copied from your ColdLight project.
- RenderForge gains a `chromaScale` preprocessor that receives the maths as an argument and expands hues into `color.<hue>.<step>` OKLCH primitives, palettes from the recipe, and ground ramps.
- New generated files: `src/lib/coldlight/generated/hues.ts` (`HUE_REGISTRY`, sorted by name) and the wheel ring value: an OKLCH conic gradient, one stop per chromatic hue at its angle and step 500, closed at 360 degrees.
- New rules, each with its fix text and a registry entry: primitive colours must be OKLCH; a palette that fails AA contrast fails the build.
- Hex primitives removed; `surface.page` and `text.primary` point at the neutral ramp.

### 3. Recipes become component rules (Milestone 2 and parking-lot 18)

- First, the test Milestone 2 asks for: is an inline `style` that sets only CSS variables flagged by any Lovable check? Result recorded.
- Recipe JSON in `tokens/recipes/<component>.json`: parts, variants, states, each property pointing at a component token. No raw value is legal in a recipe.
- RenderForge writes `src/styles/components.css` from the recipes: every rule inside a cascade layer, selectors built from `data-cl-component`, `data-cl-part` and React Aria's state attributes, values only `var(--cl-<component>-*)`.
- The resolver `renderForge({ kind, preset, state })` in `src/lib/coldlight/resolver/`: pure, returns `{ kind, dataAttrs, cssVars }`, fails on an unknown preset with the valid names.
- New rules: a recipe value that is not a component token; a `style` prop that sets anything other than `--cl-*`.

### 4. Components

- `src/adapters/aria/`: the one folder that imports `react-aria-components` 1.23.0 (the version your ColdLight project uses).
- Each component is a token file, a recipe, a primitive (behaviour, no styling) and a component (primitive plus resolver output), built with `defineUi` from `@/core/contracts`:
  Button (Milestone 3), Region with `material="glass" | "flat"`, ColorWheel, TextField, Select.
- ColorWheel paints its track with the generated ring, not React Aria's HSL gradient. If that cannot be done inside the rules, I stop and tell you what blocks it.
- Pattern `HuePreview`: takes a `HueSpec`, computes `ramp()` and the recipe from `chroma.ts`, sets only `--cl-*` properties on its root (13 steps, accent base/hover/pressed, text on accent, focus, glow), renders the two Regions with an accent Button each, and shows `checkPaletteContrast`.

### 5. The developer screen

- `bun run new devfactory/hue-lab`, then the screen: wheel; max chroma field (0 to 0.37, step 0.005); two selects for the lightness and chroma curves (keys of `LIGHTNESS` and `CHROMA`); a hue list from `HUE_REGISTRY` plus "New hue" with a name field; the inline warning ("Within 10° of crimson at 0°"), never blocking; the preview; the "Proposed change" box (name, hue, maxChroma, and the curves only when not the defaults) with Copy.
- Thin route file `src/routes/dev.hues.tsx`, development only.
- Hues are read only from the generated registry.

### 6. Records

- Decisions: 0016 chroma scale and one copy of the colour maths; 0017 recipes generate the component stylesheet (closes parking-lot 18); 0018 React Aria has one owning folder; 0019 development-only screens.
- `AGENTS.md`: the ColdLight guidance lines become rules that name their new checks.
- Specs, lexicon, map, task routes, ledger rows, milestones table, parking lot, `.ai/plans/pass-3b.md`.

## Proof

- Chain test: render the screen, move the wheel by keyboard, and assert the swatch and accent properties equal `ramp()` and the recipe for the new angle; the warning appears at 7.5 degrees and not at exactly 10; the proposed JSON matches; Copy puts it on the clipboard. The test fails if the preview stops using `chroma.ts`.
- Build test: every colour in the generated stylesheet for a registered hue equals `css(ramp(spec)[step])`.
- Browser check on `/dev/hues`: the computed button colours on glass and on flat equal the ramp steps; the ring is the generated gradient; screenshots inspected.
- Every new rule broken on purpose in the real repo and seen to fail with its fix.
- Full gate: `check`, `lint:ci`, `typecheck`, `test`, `bebop`, and a real build.

## Not in this pass

Saving a hue to the repo; the frame, sections and section templates; collecting further components from your older projects; the chat; the Postgres provider for `dbAdapter`; VM deployment. Each gets its own pass. The frame is the natural next one.

## Technical details

- Node here is 24, so `.ts` files load directly; `package.json` engines becomes `>=22.18`.
- `src/lib/coldlight/` child order becomes: generated, color, resolver, primitives, components, patterns, templates.
- New generated outputs are added to what `tokens:check` compares, so a stale `hues.ts` or `components.css` fails with RF900.
- The entry stylesheet gains one import line for `components.css`; `style/authored-css` allows generated files only.
- Glass uses `backdrop-filter` written once, without vendor twins, because the publish build removes duplicates.
