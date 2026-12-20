import { defineUtil } from "@/core/contracts";
import type { RuleEntry } from "./schema";

/** The rules a filter matches: every word must appear in the id, source, scope or problem. */
export const filterRules = defineUtil({
  name: "filterRules",
  fn: (rules: readonly RuleEntry[], query: string): RuleEntry[] => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return rules.filter((rule) => {
      const text = `${rule.id} ${rule.source} ${rule.scope} ${rule.problem}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  },
  examples: [
    {
      args: [
        [
          {
            id: "RF001",
            source: "renderforge",
            scope: "tokens/**",
            problem: "A bad name.",
            remediation: "Rename.",
          },
          {
            id: "kb/link",
            source: "fitness",
            scope: ".ai/**",
            problem: "A dead link.",
            remediation: "Fix it.",
          },
        ],
        "fitness link",
      ],
      returns: [
        {
          id: "kb/link",
          source: "fitness",
          scope: ".ai/**",
          problem: "A dead link.",
          remediation: "Fix it.",
        },
      ],
    },
  ],
});
