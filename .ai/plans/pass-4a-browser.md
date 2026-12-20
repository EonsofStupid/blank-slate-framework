<!-- kind: plan | parent: pass-4a.md | owner: project | status: record -->

# Pass 4a: browser run

`/dev/sections` on the dev server, headless Chromium, 1280 by 1800, for [Pass 4a](pass-4a.md). Values are computed styles read from the page; every screenshot named here was opened and looked at.

## What the script asserted, and printed

```text
check 1 ok: screen is interactive; Save in the retro section counted 1
check 2 ok: button radius ['0px', '24px', '6px'] | font ['ui-monospace', 'ui-sans-serif', 'ui-serif'] | background alpha [1.0, 0.55, 1.0]
check 2 ok: material variables differ pairwise (strength, blur, edge, edge-light, edge-dark)
check 2 ok: the regions themselves differ in radius, shadow, font; glass backdrop-filter is blur(16px) retro blur(0px)
check 3 ok: every read property of the left half equals the top retro section
check 3 ok: all 15 variables in each section equal that style's authored value; of 14 that differ between glass and retro, the right half carries 0 retro values
check 4 ok: retro select opened; list is outside every section, carries retro, and matches the retro region's radius, line, shadow and font; picking Large updated the control
check 5 ok: glass half's list is glass (translucent, round, soft shadow)
check 6 ok: no page or console errors
exit=0
```

Read on four elements in each section (the region, the Save button, the Name field, the Size control): corner radius, line width, shadow, background, backdrop filter, font family, font weight.

## The Save button, at rest, in each style

| Property   | retro                                                  | glass                                     | flat             |
| ---------- | ------------------------------------------------------ | ----------------------------------------- | ---------------- |
| Corner     | 0px                                                    | 24px                                      | 6px              |
| Line       | 3px                                                    | 1px                                       | 1px              |
| Shadow     | 2px light and dark inner edges; 4px 4px 0 cast, opaque | 1px light inner edge; 0 12px 32px at 0.18 | all three clear  |
| Background | `oklch(0.985 0.0073 250)`                              | the same at 0.55                          | the same, opaque |
| Font       | ui-monospace, 650                                      | ui-sans-serif, 400                        | ui-serif, 500    |

The region: retro `blur(0px)`, glass `blur(16px)`, flat `blur(0px)`; corners 0px, 24px, 6px.

## The split section

The left half's 28 read values equal the top retro section's, one for one. On the right half, each of the 15 variables a block declares equals the value of the token glass points it at, read from the page root; of the 14 that differ between glass and retro, none holds retro's value.

## The opened lists

- Retro: the list is not inside any `section` element, carries `data-cl-section-style="retro"`, and has the retro region's corner (0px), line (3px), shadow and font. Choosing "Large" updated the control.
- Glass half: the list carries `glass`: 24px corners, background at 0.55, `blur(16px)`, the glass shadow and font. The accent button behind it shows through, blurred. That is the one place blur was seen doing anything.

## What the screenshots show

- Whole page: a square, heavy-lined, hard-shadowed monospace section; a split section with that on the left and a round, soft-shadowed, translucent sans-serif half on the right; a small-cornered, shadowless serif section. Same components in each.
- An earlier run showed the glass list fully round and clipping "Small". Glass's control corner was changed from full to extra large and the run repeated; the values above are from the repeat.

## Not shown by this run

Listed in [the pass record](pass-4a.md#not-verified).
