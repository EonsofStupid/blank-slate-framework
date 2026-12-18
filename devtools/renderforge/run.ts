// Runs Style Dictionary with the project's config: `build` writes the output, `check` builds
// into a temporary folder and compares it with what is committed. Paths are relative to the
// folder the command is run from, which is how Style Dictionary reads them.
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { type } from "arktype";
import StyleDictionary from "style-dictionary";
import { type Finding, parseViolations, RULES } from "./rules.ts";

/** The part of a Style Dictionary config RenderForge reads. Everything else passes through. */
export const TokensConfig = type({
  platforms: {
    "[string]": {
      buildPath: "string > 0",
      files: type({ destination: "string > 0" }).array().atLeastLength(1),
    },
  },
});
export type TokensConfig = typeof TokensConfig.infer & {
  log?: Record<string, unknown>;
  [key: string]: unknown;
};

export class RenderForgeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RenderForgeError";
  }
}

const messageOf = (error: unknown) =>
  // biome-ignore lint/suspicious/noControlCharactersInRegex: strips terminal colour codes
  (error instanceof Error ? error.message : String(error)).replace(/\u001b\[[0-9;]*m/g, "");

/** Loads and validates the Style Dictionary config file. */
export async function loadConfig(path: string): Promise<TokensConfig> {
  const file = resolve(path);
  if (!existsSync(file)) throw new RenderForgeError(`Token config not found: ${path}`);
  const loaded = (await import(pathToFileURL(file).href)) as { default?: unknown };
  const config = TokensConfig(loaded.default);
  if (config instanceof type.errors)
    throw new RenderForgeError(`Token config ${path} is not valid: ${config.summary}`);
  return loaded.default as TokensConfig;
}

async function run(config: TokensConfig) {
  // Initialised by hand: the constructor's own start-up rejects where no caller can catch it.
  const dictionary = new StyleDictionary(config as never, { init: false });
  await dictionary.init();
  await dictionary.buildAllPlatforms();
}

/** Every file the config writes, as a path from the project root. */
export function outputs(config: TokensConfig): string[] {
  return Object.values(config.platforms).flatMap((platform) =>
    platform.files.map((file) => join(platform.buildPath, file.destination).replace(/\\/g, "/")),
  );
}

/** Turns a failed build into findings: one per token violation, else one build failure. */
export function findingsOf(error: unknown): Finding[] {
  const message = messageOf(error);
  const violations = parseViolations(message);
  if (violations.length > 0)
    return violations.map((violation) => ({
      ruleId: violation.rule,
      file: violation.file,
      line: 1,
      message: `Token ${violation.path} breaks ${RULES[violation.rule].name}.`,
    }));
  return [{ ruleId: "RF100", file: "tokens", line: 1, message: message.trim().slice(0, 600) }];
}

/** Validates the tokens and writes every generated file. Throws with the full message on failure. */
export async function build(config: TokensConfig): Promise<string[]> {
  await run(config);
  return outputs(config);
}

export interface CheckResult {
  findings: Finding[];
  /** How many generated files were compared. */
  checked: number;
}

/** Builds into a temporary folder and reports invalid tokens or a committed file that is stale. */
export async function check(config: TokensConfig): Promise<CheckResult> {
  const temp = mkdtempSync(join(tmpdir(), "renderforge-"));
  const platforms = Object.fromEntries(
    Object.entries(config.platforms).map(([name, platform]) => [
      name,
      { ...platform, buildPath: `${join(temp, platform.buildPath)}/` },
    ]),
  );
  const log = { ...config.log, verbosity: "silent" };
  const expected = outputs(config);
  try {
    await run({ ...config, platforms, log });
    const stale = expected.filter((path) => {
      const fresh = readFileSync(join(temp, path), "utf8");
      return !existsSync(path) || readFileSync(path, "utf8").replace(/\r\n/g, "\n") !== fresh;
    });
    return {
      checked: expected.length,
      findings: stale.map((file) => ({
        ruleId: "RF900" as const,
        file,
        line: 1,
        message: `${file} differs from what the token build writes.`,
      })),
    };
  } catch (error) {
    return { checked: 0, findings: findingsOf(error) };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

/** SARIF 2.1.0, the format BeBop reads. */
export function toSarif(findings: readonly Finding[]) {
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: { driver: { name: "renderforge" } },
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
