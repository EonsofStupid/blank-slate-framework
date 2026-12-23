// The two commands: `gen` writes or checks the generated files, `new` starts a feature.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { type } from "arktype";
import { planAll, readTemplate, render } from "./plan.ts";
import { Config, camel, KEBAB, pascal, ScaffoldError } from "./schema.ts";

export interface Drift {
  file: string;
  problem: "missing" | "differs" | "stale";
}

export interface GenResult {
  /** Files written or removed (write mode), or that would be (check mode). */
  drift: Drift[];
  notChecked: string[];
}

export const RULE_IDS = ["gen/drift"] as const;

export function loadConfig(cwd: string, configPath = "scaffold.config.json"): Config {
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(resolve(cwd, configPath), "utf8"));
  } catch {
    throw new ScaffoldError(`Scaffold config could not be read as JSON: ${configPath}`);
  }
  const config = Config(json);
  if (config instanceof type.errors)
    throw new ScaffoldError(`Scaffold config is not valid: ${config.summary}`);
  return config;
}

/** Compares the generated files with what they should hold; with `write`, makes them so. */
export function generate(options: { cwd: string; write: boolean; configPath?: string }): GenResult {
  const { cwd } = options;
  const config = loadConfig(cwd, options.configPath);
  // The tree lists files, so everything else is written first and the plan is then redone.
  const pass = () => {
    const plan = planAll(cwd, config);
    const drift: Drift[] = plan.stale.map((file) => ({ file, problem: "stale" }));
    for (const [file, text] of plan.files) {
      const path = join(cwd, file);
      if (!existsSync(path)) drift.push({ file, problem: "missing" });
      else if (readFileSync(path, "utf8") !== text) drift.push({ file, problem: "differs" });
    }
    if (options.write) {
      for (const file of plan.stale) rmSync(join(cwd, file));
      for (const item of drift) {
        if (item.problem === "stale") continue;
        mkdirSync(dirname(join(cwd, item.file)), { recursive: true });
        writeFileSync(join(cwd, item.file), plan.files.get(item.file) ?? "");
      }
    }
    return { drift, notChecked: plan.notChecked };
  };
  const first = pass();
  if (!options.write || first.drift.length === 0) return first;
  const second = pass();
  const seen = new Set(first.drift.map((item) => item.file));
  return {
    drift: [...first.drift, ...second.drift.filter((item) => !seen.has(item.file))],
    notChecked: second.notChecked,
  };
}

/** Writes the authored starting files for `<domain>/<feature>`, then regenerates. */
export function scaffoldFeature(options: {
  cwd: string;
  target: string;
  root?: string;
  configPath?: string;
}): string[] {
  const { cwd } = options;
  const config = loadConfig(cwd, options.configPath);
  const root = options.root
    ? config.roots.find((entry) => entry.path === options.root)
    : config.roots[0];
  if (!root) throw new ScaffoldError(`Unknown root: ${options.root}`);
  const [domain = "", feature = "", ...extra] = options.target.split("/");
  if (extra.length > 0 || !KEBAB.test(domain) || !KEBAB.test(feature))
    throw new ScaffoldError(
      `Expected <domain>/<feature> in lowercase words joined by hyphens, got "${options.target}".`,
    );
  const domainPath = `${root.path}/${domain}`;
  const featurePath = `${domainPath}/${feature}`;
  if (existsSync(join(cwd, featurePath)))
    throw new ScaffoldError(`${featurePath} already exists. Nothing was written.`);

  const values = {
    header: config.header,
    root: root.path,
    contracts: root.contracts,
    domain,
    feature,
    Feature: pascal(feature),
  };
  const written: string[] = [];
  const copy = (kind: string, into: string) => {
    for (const name of readdirSync(join(cwd, config.templates, kind)).sort()) {
      const file = `${into}/${name.replace(/\.tpl$/, "")}`;
      mkdirSync(dirname(join(cwd, file)), { recursive: true });
      writeFileSync(join(cwd, file), render(readTemplate(cwd, config, `${kind}/${name}`), values));
      written.push(file);
    }
  };
  if (!existsSync(join(cwd, domainPath))) copy("domain", domainPath);
  copy("feature", featurePath);
  const generated = generate({
    cwd,
    write: true,
    ...(options.configPath ? { configPath: options.configPath } : {}),
  });
  return [...written, ...generated.drift.map((item) => item.file)];
}

/** Writes the authored starting files of one library unit, runs what must follow, then regenerates. */
export function scaffoldUnit(options: {
  cwd: string;
  /** A key of `library.new` in the config, such as `kind` or `pattern`. */
  type: string;
  name: string;
  configPath?: string;
}): string[] {
  const { cwd, name } = options;
  const config = loadConfig(cwd, options.configPath);
  const types = config.library?.new ?? {};
  const shape = types[options.type];
  if (!shape)
    throw new ScaffoldError(
      `Unknown unit type "${options.type}". Known types: ${Object.keys(types).join(", ") || "none"}.`,
    );
  if (!KEBAB.test(name))
    throw new ScaffoldError(`Expected a name in lowercase words joined by hyphens, got "${name}".`);
  const targets = shape.files.map((file) => ({
    template: file.template,
    to: file.to.replaceAll("{name}", name),
  }));
  const taken = targets.filter((file) => existsSync(join(cwd, file.to)));
  if (taken.length > 0)
    throw new ScaffoldError(
      `${taken.map((file) => file.to).join(", ")} already exists. Nothing was written.`,
    );
  const values = { header: config.header, name, Name: pascal(name), camel: camel(name) };
  const written: string[] = [];
  for (const file of targets) {
    mkdirSync(dirname(join(cwd, file.to)), { recursive: true });
    writeFileSync(join(cwd, file.to), render(readTemplate(cwd, config, file.template), values));
    written.push(file.to);
  }
  for (const [program, ...args] of shape.after ?? []) {
    if (!program) continue;
    const run = spawnSync(program, args, { cwd, encoding: "utf8" });
    if (run.error || run.status !== 0)
      throw new ScaffoldError(
        `The files were written, but \`${[program, ...args].join(" ")}\` failed: ${(run.error?.message ?? run.stderr ?? "").trim().slice(0, 800)}`,
      );
  }
  const generated = generate({
    cwd,
    write: true,
    ...(options.configPath ? { configPath: options.configPath } : {}),
  });
  return [...written, ...generated.drift.map((item) => item.file)];
}

const MESSAGES: Record<Drift["problem"], string> = {
  missing: "is generated and has not been written",
  differs: "does not match what the generator writes",
  stale: "is a generated file with nothing left to generate it from",
};

export function toSarif(drift: readonly Drift[]) {
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: { driver: { name: "scaffold" } },
        results: drift.map((item) => ({
          ruleId: "gen/drift",
          level: "error",
          message: { text: `${item.file} ${MESSAGES[item.problem]}.` },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: item.file },
                region: { startLine: 1, startColumn: 1 },
              },
            },
          ],
        })),
      },
    ],
  };
}
