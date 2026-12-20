<!-- kind: spec | parent: coldlight.md | owner: project | status: partial -->

# ColdLight media: icons and images

How a line icon and a raster picture reach the page with no colour or size written by hand. Part of [the ColdLight spec](coldlight.md). Built on branch `agents/media`; the record is [the media plan](../plans/agents-media.md). No decision has accepted this yet.

## Where things live

| What                                 | Path                                                                         | Written by             |
| ------------------------------------ | ---------------------------------------------------------------------------- | ---------------------- |
| Authored icons, one SVG per name     | [`src/lib/coldlight/media/icons/`](../../src/lib/coldlight/media/README.md)  | a person               |
| Authored images, one file per name   | [`src/lib/coldlight/media/images/`](../../src/lib/coldlight/media/README.md) | a person               |
| Settings: folders, widths, qualities | [`media.config.json`](../../media.config.json)                               | a person               |
| The tool                             | [`devtools/media/`](../../devtools/media/README.md)                          | n/a                    |
| Icon registry                        | `src/lib/coldlight/generated/icons.ts`                                       | `bun run assets:build` |
| Image manifest and lock              | `src/lib/coldlight/generated/images.ts`, `images.lock.json`                  | `bun run assets:build` |
| Encoded files                        | `public/media/`, served at `/media`                                          | `bun run assets:build` |

Generated files are committed, like the token output.

## Icons

- One SVG per icon, named in lowercase words joined by hyphens; never a number.
- Drawn on `viewBox="0 0 24 24"` with `path`, `circle`, `ellipse`, `rect`, `line`, `polyline` or `polygon` only.
- Paint is `currentColor` or `none`, or left out. No `style`, no colour, no size in the file. A `<title>` is allowed and is removed.
- The build runs SVGO, then keeps each shape's geometry and nothing else, and writes `ICONS`, `IconName` and `ICON_NAMES`.
- The `Icon` kind draws the shapes. Its recipe sets `fill: none`, `stroke: currentcolor`, the stroke width, line caps and the size from tokens, with `size` (small, medium, large) and `tone` (inherit, muted, accent) variants.
- With no `label` the icon is decoration: `aria-hidden="true"`. With one it is `role="img"` with that name.

## Images

- One source per image: `.png`, `.jpg`, `.jpeg`, `.webp` or `.svg`, named in words.
- Each is written as AVIF, WebP and a fallback (JPEG, or PNG when the source has transparency) at the widths in the config. A raster source is never enlarged; a vector source is drawn at each width.
- `images.ts` lists, per name, the largest size, the modern sources best first, and the fallback.
- The `Image` kind renders `<picture>`: AVIF, then WebP, then `<img>`. `alt`, `width` and `height` are required; `alt=""` marks decoration. Lazy by default, `eager` for the first picture a person sees. `sizes` reaches every source. It takes a `name` from the manifest or sources it is handed.
- Its recipe gives a placeholder colour, a corner (`square`, `soft`, `round`) and a ratio (`natural`, `wide`, `landscape`, `square`, `portrait`) from tokens, and `object-fit: cover`.
- At run time, `imageAdapter` resolves a name to the same shape of sources. Providers: `memory`, and `static`, which reads the manifest. An upload store or a CDN is a new provider. Spec: [adapters](adapters.md).

The image library, `sharp`, is loaded in one function, `loadEncoder` in `devtools/media/encode.ts`, and only when something must be encoded. Nothing in `src/` loads it, so server code needs no native module.

## Freshness

`bun run assets:check` encodes nothing. It compares content hashes recorded in the lock with the sources and the encoded files, rebuilds the icon registry and the manifest in memory, and lists anything missing, changed or left over. BeBop runs it as source `media`, so a stale output fails `bun run bebop` and the app build.

## Checks

| Must                                                          | Check                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| An icon source follows the drawing rules                      | `media/icon-source`; [`media.test.ts`](../../src/test/devtools/media.test.ts)  |
| An image source has a name, a readable type, one file         | `media/image-source`; same test                                                |
| Generated media output equals what the build writes           | `media/generated-fresh`; same test, and through BeBop                          |
| An icon is decoration unless labelled; sizes come from tokens | [`src/test/coldlight/media.test.tsx`](../../src/test/coldlight/media.test.tsx) |
| An image always has alt, width and height                     | same test                                                                      |
| Every imageAdapter provider is swappable                      | [`image.contract.ts`](../../src/test/adapters/image.contract.ts)               |

Not checked: that an icon reads well at small sizes, and how a picture looks in a browser. Both are listed in the media plan.
