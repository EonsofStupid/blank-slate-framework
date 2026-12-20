import { type } from "arktype";

/** One token as the generated manifest (src/lib/coldlight/generated/manifest.json) lists it. */
export const TokenEntry = type({
  name: "string > 0",
  cssVar: /^--cl-/,
  type: "string > 0",
  tier: "string > 0",
  path: "string > 0",
  source: "string > 0",
  "references?": "string[]",
});
export type TokenEntry = typeof TokenEntry.infer;

/** The generated manifest: what the token build wrote, one entry per token. */
export const TokenManifest = type({ count: "number", tokens: TokenEntry.array() });

/** How many matches the tab draws at once; a narrower search shows the rest. */
export const SHOWN_AT_ONCE = 40;
