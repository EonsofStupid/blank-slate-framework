# src/styles/

Job: generated CSS for the web, written by `bun run tokens:build` from [`tokens/`](../../tokens/). `tokens.css` holds every token except component tokens. `components.css` holds each kind's tokens and rules, from the recipes.

Rules:

- Nothing here is edited by hand. Rule `RF900` fails the build when a file differs from what the token build writes.
- [`src/styles.css`](../styles.css) is the stylesheet entry the app loads. It imports both files once and holds nothing but imports; rule `style/authored-css` checks that.

See [the ColdLight spec](../../.ai/specs/coldlight.md).
