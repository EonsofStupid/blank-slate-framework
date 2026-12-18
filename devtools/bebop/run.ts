// One BeBop run: run each configured tool, read its machine output, attach the registry entry,
// emit one XML message, log the events. BeBop detects nothing itself.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type Resolved, type ToolFailure, toXml } from "./emit";
import { logRun } from "./log";
import { readSarif } from "./readers/sarif";
import {
  BebopError,
  Config,
  type Finding,
  parse,
  Registry,
  type Rule,
  type Source,
} from "./schema";

export interface RunOptions {
  /** Project root. Config paths and tool commands are resolved from here. */
  cwd: string;
  /** Defaults to bebop.config.json in the project root. */
  configPath?: string;
  now?: () => string;
}

export interface RunResult {
  ok: boolean;
  xml: string;
  findings: Resolved[];
  failures: ToolFailure[];
}

const readJson = (path: string, what: string): unknown => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new BebopError(`${what} could not be read as JSON: ${path}`);
  }
};

const READERS: Record<Source["format"], (text: string, tool: string, cwd: string) => Finding[]> = {
  sarif: readSarif,
};

function runSource(source: Source, cwd: string): Finding[] {
  const [program, ...args] = source.command;
  if (!program) throw new BebopError(`${source.tool} has no command`);
  const run = spawnSync(program, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (run.error) throw new BebopError(`${source.tool} could not be started: ${run.error.message}`);
  try {
    return READERS[source.format](run.stdout, source.tool, cwd);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new BebopError(`${reason}. stderr: ${run.stderr.slice(0, 600).trim()}`);
  }
}

export function runBebop(options: RunOptions): RunResult {
  const { cwd } = options;
  const config = parse(
    Config,
    readJson(resolve(cwd, options.configPath ?? "bebop.config.json"), "BeBop config"),
    "BeBop config",
  );
  const registry = parse(
    Registry,
    readJson(resolve(cwd, config.registry), "BeBop rule registry"),
    "BeBop rule registry",
  );
  const rules = new Map<string, Rule>(
    registry.rules.map((rule) => [`${rule.source}|${rule.id}`, rule]),
  );

  const findings: Resolved[] = [];
  const failures: ToolFailure[] = [];
  for (const source of config.sources) {
    try {
      for (const finding of runSource(source, cwd)) {
        findings.push({ finding, rule: rules.get(`${finding.tool}|${finding.ruleId}`) });
      }
    } catch (error) {
      // A tool that cannot be read is never treated as a clean run.
      failures.push({
        tool: source.tool,
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const ok = findings.length === 0 && failures.length === 0;
  logRun(
    resolve(cwd, config.log),
    findings,
    ok,
    (options.now ?? (() => new Date().toISOString()))(),
  );
  return { ok, xml: toXml(findings, failures), findings, failures };
}
