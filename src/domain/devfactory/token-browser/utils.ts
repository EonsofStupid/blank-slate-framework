import { defineUtil } from "@/core/contracts";
import type { TokenEntry } from "./schema";

const fields = (token: TokenEntry) =>
  `${token.name} ${token.path} ${token.tier} ${token.type} ${token.source}`.toLowerCase();

/**
 * The tokens a search matches: every word must appear in the name, path, tier, type or source
 * file. Returns the first `limit` and how many matched in all.
 */
export const searchTokens = defineUtil({
  name: "searchTokens",
  fn: (
    tokens: readonly TokenEntry[],
    query: string,
    limit: number,
  ): { shown: TokenEntry[]; total: number } => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = tokens.filter((token) => {
      const text = fields(token);
      return words.every((word) => text.includes(word));
    });
    return { shown: matched.slice(0, limit), total: matched.length };
  },
  examples: [
    {
      args: [
        [
          {
            name: "cl-accent-base",
            cssVar: "--cl-accent-base",
            type: "color",
            tier: "semantic",
            path: "accent.base",
            source: "tokens/semantic/surface.json",
          },
          {
            name: "cl-button-line",
            cssVar: "--cl-button-line",
            type: "color",
            tier: "component",
            path: "button.line",
            source: "tokens/component/button.json",
          },
        ],
        "button COLOR",
        10,
      ],
      returns: {
        shown: [
          {
            name: "cl-button-line",
            cssVar: "--cl-button-line",
            type: "color",
            tier: "component",
            path: "button.line",
            source: "tokens/component/button.json",
          },
        ],
        total: 1,
      },
    },
    { args: [[], "", 10], returns: { shown: [], total: 0 } },
  ],
});
