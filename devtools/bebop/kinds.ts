// Run the rendered kind contract outside this tool; the tool imports no app source.
import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  [
    "node_modules/vitest/vitest.mjs",
    "run",
    "src/test/coldlight/completeness.test.tsx",
    "--maxWorkers=2",
    "--reporter=json",
  ],
  { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, env: { ...process.env, NODE_ENV: "test" } },
);
if (result.error) throw result.error;
const report = JSON.parse(result.stdout.slice(result.stdout.indexOf("{"))) as {
  testResults: {
    name: string;
    assertionResults: { status: string; fullName: string; failureMessages: string[] }[];
  }[];
};
const findings = report.testResults.flatMap((suite) =>
  suite.assertionResults
    .filter((test) => test.status === "failed")
    .flatMap((test) => {
      const names = [
        ...new Set(
          test.failureMessages.flatMap(
            (message) =>
              message.match(/kind\/(?:part-drawn|variant-drawn|state-reached|props-match)/g) ?? [],
          ),
        ),
      ];
      return (names.length ? names : ["kind/part-drawn"]).map((ruleId) => ({
        ruleId,
        message: { text: `${test.fullName}\n${test.failureMessages.join("\n")}` },
        locations: [
          { physicalLocation: { artifactLocation: { uri: suite.name }, region: { startLine: 1 } } },
        ],
      }));
    }),
);
if (result.status !== 0 && findings.length === 0)
  throw new Error(`Kind contract could not run: ${result.stderr}`);
console.log(
  JSON.stringify({
    version: "2.1.0",
    runs: [{ tool: { driver: { name: "kinds" } }, results: findings }],
  }),
);
process.exitCode = findings.length ? 1 : 0;
