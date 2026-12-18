// Reads SARIF 2.1.0 (Biome: `biome lint --reporter=sarif`) into BeBop findings.
import { isAbsolute, relative } from "node:path";
import { BebopError, type Finding, parse, Sarif } from "../schema";

/** A rule message may start with `[bebop:<registry id>]`; several tool rules can then share a tool id. */
const TAG = /^\[bebop:([a-z0-9][a-z0-9/-]*)\]\s*/;

export function readSarif(text: string, tool: string, cwd: string): Finding[] {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new BebopError(`${tool} did not write SARIF JSON to stdout`);
  }
  const sarif = parse(Sarif, json, `${tool} SARIF output`);
  const findings: Finding[] = [];
  for (const run of sarif.runs) {
    for (const result of run.results ?? []) {
      const toolRuleId = result.ruleId ?? "unknown";
      const raw = result.message?.text ?? "";
      const tag = TAG.exec(raw);
      const where = result.locations?.[0]?.physicalLocation;
      const uri = (where?.artifactLocation?.uri ?? "unknown").replace(/^file:\/\//, "");
      findings.push({
        tool,
        ruleId: tag?.[1] ?? toolRuleId,
        toolRuleId,
        file: isAbsolute(uri) ? relative(cwd, uri) : uri,
        line: Math.trunc(where?.region?.startLine ?? 0),
        column: Math.trunc(where?.region?.startColumn ?? 0),
        message: raw.replace(TAG, ""),
      });
    }
  }
  return findings;
}
