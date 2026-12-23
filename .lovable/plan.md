# Pass 7a: one boring shape for every kind, and the frame

## What I read first

- The file tree was regenerated before writing this.
- The design notes, the lexicon, decisions 0017, 0022 and 0024, and the structure spec.
- The frame in `wiredfront` and `wiredfront-90`. `wiredfront-83` could not be opened from here (its storage does not allow read-only access), so nothing is taken from it.

## Where your direction differs from common practice

Said up front so you can overrule it.

1. **File name.** Neither `coldlight-site-section.tmpl.tsx` nor `cl-site-section-tmpl.tsx`. In practice a `.tmpl` / `.tpl` suffix means "text a generator copies", not a component the app runs, and this project already uses it that way in `devtools/templates/`. The folder already says "coldlight", so the file does not repeat it; the `cl` prefix stays for what leaves the folder (CSS variables, data attributes, tables). And your lexicon calls a section-sized piece a **pattern**; a **template** is a whole page. So:
   - generator source: `devtools/templates/coldlight/pattern.tsx.tpl`
   - what it writes: `src/lib/coldlight/patterns/<name>/<name>.tsx`
2. **Colocation stops at the token folder.** Style Dictionary reads one source folder, and decision 0011 keeps authored values in `tokens/`. A kind's recipe and tokens stay there; its code is colocated in its own folder. One command writes both sides so nobody places files by hand.
3. **"The full component library" is not one pass.** 150+ kinds written in one go cannot each be broken on purpose and checked in a browser, which the pass protocol requires. This pass builds the machine that makes a kind and proves it on the existing kinds and the frame. The library then arrives in batches through that machine.
4. **Depth.** Your lexicon already answers the question I asked: a boundary is a folder at most four levels deep. I will apply that: the path to anything another folder may import stops at 4, or 5 inside ColdLight (`src/lib/coldlight/components/button`). Deeper folders are private to their boundary and reachable only through its index file.

## One thing I need you to confirm by approving

Your note of 20 December says to stay out of `tokens/`, `devtools/`, ColdLight components and primitives, the motion adapter and package versions because of work on branches. This pass cannot be done without the first four. Approving this plan lifts that note for `tokens/`, `devtools/`, components and primitives. The motion adapter and package versions stay untouched. If the branches are still live, reject and say so.

## What this pass builds

### 1. A kind is a folder with a fixed file set

```text
src/lib/coldlight/components/<kind>/
  <kind>.tsx          the component (defineUi)
  <kind>.examples.ts  the examples every screen and test reads
  index.ts            generated; the only import path
tokens/recipes/<kind>.json      authored; names only
tokens/component/<kind>.json    authored; references only
```

- `bun run new:kind <name>` writes all five from templates, then runs the token build and `gen`.
- The existing kinds move into this shape. No kind changes its look or its props.
- Primitives and patterns get the same folder-per-unit shape.
- A generated catalogue, `generated/kinds.ts`, lists every kind with its parts, presets and states as types, so a wrong kind name is a type error, not a guess.

### 2. Checks that fail with a correction

Each goes through BeBop, so each fails with the XML message naming the file and the fix:

- `structure/kind-files`: a kind folder missing a file, or holding an extra one.
- `structure/kind-pair`: a recipe with no component folder, or the reverse.
- `structure/depth`: a path imported from outside its boundary that is deeper than the limit.
- `structure/feature-files`: the feature file set, applied to both existing domains (it is described today but I have not confirmed every feature conforms; the first step is to run it and list what does not).

### 3. The frame, with every section named

Taken from the two wiredfront projects: top bar, left rail, main, right panel, bottom bar, and an overlay slot reserved for the chat.

```text
+--------------------------------------------+
| top bar                                    |
+------+---------------------------+---------+
| left |  main                     |  right  |
| rail |                           |  panel  |
+------+---------------------------+---------+
| bottom bar                                 |
+--------------------------------------------+
        overlay slot (chat, later)
```

- The left rail has an icon-only state; the right panel can be hidden.
- Widths, bar heights and layer order become tokens. The wiredfront versions hard-code them (`4rem`, z-index `9700`) and style with classes and inline styles; none of that is copied. Only the section list and the behaviour are.
- Rail state is held in the existing Zustand adapter, not in the component.
- The chat itself is not built. Your notes say it needs its own planning.

### 4. Patterns on the real magazine pages

Three section-sized patterns are pulled out of the magazine's page code into `patterns/`, written by the new generator: lead story, story list, topic rail. The home, category and post pages then use them. The pages must look the same before and after; a browser run compares them.

### 5. A pattern library screen

`/dev/patterns`: every pattern and every kind, drawn from its own examples file, inside each section style (retro, glass, flat). Development and staging only, like the other `/dev` screens. The admin moves into the new frame so the frame is seen on a real screen, not only a demo.

## Not in this pass

Each is its own plan, in this order unless you change it:

| Pass | What |
| --- | --- |
| 7b | Library batch 1: the kinds the admin fakes today (dialog, menu, tabs, checkbox, switch, badge, tooltip and the like), each through `new:kind` |
| 7c | Seeds: baseline visuals to pick from, built as themes plus section styles, with a picker screen; Tailwind told about the spacing and breakpoint axes for layout only |
| 7d | Effects: surface and depth effects as tokens that can be applied alone or stacked, written natively from the animation references |
| 7e | BeBop: a friendly screen for its messages, and corrections for every rule added since Pass 2 |
| 7f | Specialist instructions per boundary (ColdLight library first), written so Lovable or any other AI can be pointed at one boundary, then chained |
| 7g | One-click install: a container build and a GitHub workflow for a ColdLight site, starting with the magazine and its Postgres scripts |
| later | Ops, the multi-site dashboard, flags, phone app, customer space |

Still held from before: Pass 3e (the dev server refreshing generated output). It fits naturally after 7a; say if you want it folded in.

## Technical details

- Moving kinds changes import paths inside ColdLight only; `components/index.ts` keeps exporting the same names, so no domain or route file changes for the move.
- `index.ts` files are written by the existing scaffolder (`devtools/scaffold`), extended with a `kind` and a `pattern` plan. Templates live in `devtools/templates/coldlight/`.
- `generated/kinds.ts` is a new RenderForge format reading `tokens/recipes/`; it is drift-checked by `tokens:check` like the other generated files.
- New frame tokens: `tokens/component/frame.json` gains rail widths (expanded, icon-only), bar heights and panel width; a new `layer` primitive scale replaces raw z-index numbers.
- Frame state: one store in `src/adapters/state/`, read with a selector; the icon-only choice is kept in the browser and applied after first paint to avoid a hydration mismatch.
- Records: decisions 0031 (kind file set and depth limit), 0032 (frame sections), a spec `coldlight-kinds.md`, lexicon entries, task routes for "adding a kind" and "adding a pattern", ledger rows, pass record and proof.

## Proof

- Each new check broken on purpose and shown failing with its XML message, then restored.
- `new:kind` run for a throwaway kind in a clean copy: files written, gate green, then removed.
- Browser: the magazine pages before and after the pattern move; the frame's icon-only and hidden-panel states operated by click and keyboard; `/dev/patterns` in all three section styles. Every screenshot opened and checked for real content before it is cited.
- The full gate and `bun run build` pasted as output, and a "not verified" list.
