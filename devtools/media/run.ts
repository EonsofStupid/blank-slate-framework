// The two commands: `build` writes the icon registry and the images, `check` reports anything
// stale without writing or encoding. Paths are relative to the project root.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { type } from "arktype";
import type { Encoder } from "./encode.ts";
import { planIcons } from "./icons.ts";
import { buildImages, checkImages } from "./images.ts";
import { Config, type Finding, MediaError } from "./schema.ts";

export function loadConfig(cwd: string, configPath = "media.config.json"): Config {
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(resolve(cwd, configPath), "utf8"));
  } catch {
    throw new MediaError(`Media config could not be read as JSON: ${configPath}`);
  }
  const config = Config(json);
  if (config instanceof type.errors)
    throw new MediaError(`Media config is not valid: ${config.summary}`);
  return config;
}

export interface BuildResult {
  icons: string[];
  encoded: string[];
  removed: string[];
}

/** Writes the icon registry, then encodes what changed and writes the image manifest. */
export async function build(
  cwd: string,
  config: Config,
  loadEncoder: () => Promise<Encoder>,
): Promise<BuildResult> {
  const icons = planIcons(cwd, config);
  const first = icons.findings[0];
  if (first || icons.text === undefined)
    throw new MediaError(
      icons.findings.map((finding) => `${finding.file}: ${finding.message}`).join("\n"),
    );
  const path = join(cwd, config.icons.output);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, icons.text);
  const images = await buildImages(cwd, config, loadEncoder);
  return { icons: icons.names, encoded: images.encoded, removed: images.removed };
}

export interface CheckResult {
  findings: Finding[];
  /** How many generated files were compared. */
  checked: number;
}

/** Reports a broken source or a generated file that differs from what `build` writes. */
export function check(cwd: string, config: Config): CheckResult {
  const icons = planIcons(cwd, config);
  const findings: Finding[] = [...icons.findings];
  const output = config.icons.output;
  if (icons.text !== undefined) {
    const path = join(cwd, output);
    if (!existsSync(path) || readFileSync(path, "utf8").replace(/\r\n/g, "\n") !== icons.text)
      findings.push({
        ruleId: "media/generated-fresh",
        file: output,
        line: 1,
        message: `${output} differs from what the icon build writes.`,
      });
  }
  const images = checkImages(cwd, config);
  return { findings: [...findings, ...images.findings], checked: 1 + images.checked };
}

/** SARIF 2.1.0, the format BeBop reads. */
export function toSarif(findings: readonly Finding[]) {
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: { driver: { name: "media" } },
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
