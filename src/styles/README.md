# src/styles/

Job: generated token CSS for the web. `tokens.css` is written by `bun run tokens:build` from [`tokens/`](../../tokens/).

Rules:

- Nothing here is edited by hand. Rule `RF900` fails the build when the file differs from what the token build writes.
- [`src/styles.css`](../styles.css) is the stylesheet entry the app loads. It imports `tokens.css` once and holds nothing but imports; rule `style/authored-css` checks that.

See [the ColdLight spec](../../.ai/specs/coldlight.md).
