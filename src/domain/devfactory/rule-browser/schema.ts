import { type } from "arktype";

/** One rule of BeBop's registry, as far as the tab shows it. */
export const RuleEntry = type({
  id: "string > 0",
  source: "string > 0",
  scope: "string",
  problem: "string",
  remediation: "string",
  "pattern?": { "ref?": "string", "summary?": "string" },
});
export type RuleEntry = typeof RuleEntry.infer;

/** BeBop's registry file. */
export const RuleRegistry = type({ rules: RuleEntry.array() });

/** One finding of the last BeBop run. */
export const RunFinding = type({
  tool: "string",
  ruleId: "string",
  file: "string",
  line: "number",
  registered: "boolean",
});
export type RunFinding = typeof RunFinding.infer;

/** What the dev server's findings endpoint answers. */
export const LastRun = type({
  at: "string | null",
  ok: "boolean | null",
  findings: RunFinding.array(),
});
export type LastRun = typeof LastRun.infer;

/** Where the dev server serves the last run (devtools/bebop/findings.ts, FINDINGS_PATH). */
export const FINDINGS_URL = "/__coldlight/bebop-findings";

/** The findings as the tab knows them: still asking, not served here, or the last run. */
export type FindingsState =
  | { readonly status: "loading" }
  | { readonly status: "unavailable" }
  | { readonly status: "ready"; readonly run: LastRun };
