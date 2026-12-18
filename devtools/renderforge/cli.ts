// `node devtools/renderforge/cli.ts build`: validates the tokens and writes the generated files.
// `node devtools/renderforge/cli.ts check`: fails when the tokens are invalid or a committed
// generated file is stale. With `--sarif` it prints SARIF and exits zero, so BeBop can read it.
// `--config <path>` names the Style Dictionary config; the default is style-dictionary.config.mjs.
import { RULES } from "./rules.ts";
import { build, check, loadConfig, toSarif } from "./run.ts";

const args = process.argv.slice(2);
const command = args[0];
const at = args.indexOf("--config");
const configPath = (at >= 0 ? args[at + 1] : undefined) ?? "style-dictionary.config.mjs";

const fail = (error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
};
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

try {
  const config = await loadConfig(configPath);
  if (command === "build") {
    const written = await build(config);
    console.log(`RenderForge wrote ${written.length} files.`);
  } else if (command === "check") {
    const result = await check(config);
    if (args.includes("--sarif")) {
      console.log(JSON.stringify(toSarif(result.findings)));
    } else if (result.findings.length === 0) {
      console.log(`Generated files are fresh (${result.checked} checked).`);
    } else {
      for (const finding of result.findings) {
        const rule = RULES[finding.ruleId];
        console.error(
          `[${finding.ruleId}] ${rule.name}\n  file:  ${finding.file}\n  what:  ${finding.message}\n  fix:   ${rule.fix}\n`,
        );
      }
      process.exitCode = 1;
    }
  } else {
    fail("Usage: cli.ts build | check [--sarif] [--config <path>]");
  }
} catch (error) {
  fail(error);
}
