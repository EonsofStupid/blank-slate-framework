// One fitness run: read the project's config, run every check, return the findings.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type } from "arktype";
import { checkDependencies } from "./checks/deps.ts";
import { checkDomain } from "./checks/domain.ts";
import { type Committed, checkKb } from "./checks/kb.ts";
import { checkStructure } from "./checks/structure.ts";
import { checkStyle } from "./checks/style.ts";
import { Config, type Finding, FitnessError } from "./schema.ts";

export interface FitnessOptions {
  /** Project root. */
  cwd: string;
  /** Defaults to fitness.config.json in the project root. */
  configPath?: string;
  /** How to read a file from the last commit. Defaults to git. */
  committed?: Committed;
}

export interface FitnessResult {
  findings: Finding[];
  /** Checks that could not run. Never counted as passed. */
  notChecked: string[];
}

/** Every rule id this tool can report. The registry must hold an entry for each. */
export const RULE_IDS = [
  "kb/required-file",
  "kb/size",
  "kb/taxonomy",
  "kb/link",
  "kb/reachable",
  "kb/ledger",
  "kb/redirect-only",
  "domain/shape",
  "domain/entry",
  "contract/define",
  "style/authored-css",
  "style/inline-style",
  "structure/kind-files",
  "structure/kind-pair",
  "structure/kind-entry",
  "structure/depth",
  "deps/pinned-owner",
] as const;

export function runFitness(options: FitnessOptions): FitnessResult {
  const path = resolve(options.cwd, options.configPath ?? "fitness.config.json");
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new FitnessError(`Fitness config could not be read as JSON: ${path}`);
  }
  const config = Config(json);
  if (config instanceof type.errors)
    throw new FitnessError(`Fitness config is not valid: ${config.summary}`);

  const project = { cwd: options.cwd, ignore: config.ignore };
  const kb = checkKb(project, config.kb, options.committed);
  const order = (a: Finding, b: Finding) =>
    a.ruleId.localeCompare(b.ruleId) || a.file.localeCompare(b.file) || a.line - b.line;
  const domain = config.domain ? checkDomain(project, config.domain) : [];
  const style = config.style ? checkStyle(project, config.style) : [];
  const structure = config.structure ? checkStructure(project, config.structure) : [];
  const deps = config.deps ? checkDependencies(project, config.deps) : [];
  return {
    findings: [...kb.findings, ...domain, ...style, ...structure, ...deps].sort(order),
    notChecked: [...kb.notChecked],
  };
}
