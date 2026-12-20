// `node devtools/media/cli.ts build`: writes the icon registry and the images.
// `node devtools/media/cli.ts check`: exits 1 when a source is broken or an output is stale.
// With `--sarif` it prints SARIF and exits zero, so BeBop can read it.
// `--config <path>` names the config; the default is media.config.json.
import { loadEncoder } from "./encode.ts";
import { build, check, loadConfig, toSarif } from "./run.ts";
import { MediaError } from "./schema.ts";

const args = process.argv.slice(2);
const command = args[0];
const at = args.indexOf("--config");
const configPath = (at >= 0 ? args[at + 1] : undefined) ?? "media.config.json";
const cwd = process.cwd();

try {
  const config = loadConfig(cwd, configPath);
  if (command === "build") {
    const result = await build(cwd, config, loadEncoder);
    console.log(
      `Media: ${result.icons.length} icons, ${result.encoded.length} image files encoded, ${result.removed.length} removed.`,
    );
  } else if (command === "check") {
    const result = check(cwd, config);
    if (args.includes("--sarif")) console.log(JSON.stringify(toSarif(result.findings)));
    else if (result.findings.length === 0)
      console.log(`Media output is fresh (${result.checked} checked).`);
    else {
      for (const finding of result.findings)
        console.error(`[${finding.ruleId}] ${finding.file}\n  ${finding.message}\n`);
      process.exitCode = 1;
    }
  } else throw new MediaError("Usage: cli.ts build | check [--sarif] [--config <path>]");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
