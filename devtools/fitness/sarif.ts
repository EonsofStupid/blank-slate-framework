// Writes findings as SARIF 2.1.0, the format BeBop already reads.
import type { Finding } from "./schema.ts";

export function toSarif(findings: readonly Finding[]) {
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: { driver: { name: "fitness" } },
        results: findings.map((finding) => ({
          ruleId: finding.ruleId,
          level: "error",
          message: { text: finding.message },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: finding.file },
                region: { startLine: finding.line, startColumn: 1 },
              },
            },
          ],
        })),
      },
    ],
  };
}
