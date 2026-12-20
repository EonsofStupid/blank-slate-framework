# src/styles/

Job: generated CSS for the web, written by `bun run tokens:build` from [`tokens/`](../../tokens/). `tokens.css` holds every token except component tokens. `components.css` holds each kind's tokens and rules, from the recipes. `section-styles.css` holds one block of variables per section style. `springs.css` holds each spring as a CSS `linear()` curve and the time it plays for. `theme.css` is Tailwind's `@theme`, its defaults cleared and every namespace read from a token ([Tailwind](../../.ai/specs/coldlight-tailwind.md)).

Rules:

- Nothing here is edited by hand. Rule `RF900` fails the build when a file differs from what the token build writes.
- [`src/styles.css`](../styles.css) is the stylesheet entry the app loads. It imports each file once and holds nothing but imports; rule `style/authored-css` checks that.

See [the ColdLight spec](../../.ai/specs/coldlight.md).
