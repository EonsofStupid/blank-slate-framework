// `node devtools/fitness/cli.ts`: prints the findings and exits non-zero when there are any.
// With `--sarif` it prints SARIF and always exits zero, so BeBop can read the result.
import { runFitness } from "./run.ts";
import { toSarif } from "./sarif.ts";

const result = runFitness({ cwd: process.cwd() });
for (const note of result.notChecked) console.error(`not checked: ${note}`);
if (process.argv.includes("--sarif")) {
  console.log(JSON.stringify(toSarif(result.findings)));
} else {
  for (const finding of result.findings)
    console.log(`${finding.ruleId}  ${finding.file}:${finding.line}  ${finding.message}`);
  console.log(`${result.findings.length} finding(s), ${result.notChecked.length} not checked.`);
  if (result.findings.length > 0) process.exitCode = 1;
}
