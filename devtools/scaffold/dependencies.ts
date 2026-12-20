// The dependency register: one row per package the manifest lists. Facts are read (the installed
// version, the licence, which files import it); the plan, the place and the reason are authored.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { type } from "arktype";
import type { Plan } from "./plan.ts";
import { type Config, DependencyPlan, ScaffoldError } from "./schema.ts";

type Settings = NonNullable<Config["dependencies"]>;

export interface DependencyRow {
  name: string;
  /** The manifest section it is listed in. */
  section: "dependencies" | "devDependencies";
  /** What the manifest asks for: an exact version or a range. */
  listed: string;
  /** What is installed, from the package's own manifest. */
  version: string;
  licence: string;
  /** Source files that import it, sorted. */
  importers: string[];
  plan?: string;
  where?: string;
  reason?: string;
}

const SECTIONS = ["dependencies", "devDependencies"] as const;
const SOURCE = /\.(?:[cm]?[jt]sx?)$/;
const STYLESHEET = /\.css$/;
// A statement that starts a line: `import ... from "x"`, `export ... from "x"`, `import "x"`; or a
// call: `import("x")`, `require("x")`. A quote between the keyword and `from` ends the match, so a
// package name inside a string is not counted.
const IN_SOURCE =
  /^\s*(?:import|export)\b[^;"'`]*?\bfrom\s*["']([^"'\s]+)["']|^\s*import\s*["']([^"'\s]+)["']|\bimport\s*\(\s*["']([^"'\s]+)["']\s*\)|\brequire\s*\(\s*["']([^"'\s]+)["']\s*\)/gm;
const IN_STYLESHEET = /@(?:import|plugin|reference)\s+["']([^"'\s]+)["']/g;

const isDir = (path: string) => existsSync(path) && statSync(path).isDirectory();

function readJson(cwd: string, path: string, what: string): unknown {
  try {
    return JSON.parse(readFileSync(join(cwd, path), "utf8"));
  } catch {
    throw new ScaffoldError(`${what} could not be read as JSON: ${path}`);
  }
}

/** `@scope/name/deep/file` and `name/deep` both name a package by their first part or two. */
const packageOf = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

function filesUnder(cwd: string, path: string): string[] {
  if (!existsSync(join(cwd, path))) return [];
  if (!isDir(join(cwd, path))) return [path];
  return readdirSync(join(cwd, path))
    .filter((name) => name !== "node_modules")
    .sort()
    .flatMap((name) => filesUnder(cwd, `${path}/${name}`));
}

/** Package name to the files that import it. A relative or built-in import names no package. */
function importersOf(cwd: string, scan: readonly string[]): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const file of [...new Set(scan.flatMap((entry) => filesUnder(cwd, entry)))].sort()) {
    const pattern = SOURCE.test(file) ? IN_SOURCE : STYLESHEET.test(file) ? IN_STYLESHEET : null;
    if (!pattern) continue;
    const names = new Set<string>();
    for (const match of readFileSync(join(cwd, file), "utf8").matchAll(pattern)) {
      const specifier = match.slice(1).find((part) => part !== undefined) ?? "";
      if (/^[./]|^[a-z]+:/.test(specifier)) continue;
      names.add(packageOf(specifier));
    }
    for (const name of names) found.set(name, [...(found.get(name) ?? []), file]);
  }
  return found;
}

function licenceOf(manifest: { license?: unknown; licenses?: unknown }): string {
  const one = (value: unknown): string | undefined =>
    typeof value === "string"
      ? value
      : typeof value === "object" && value !== null && "type" in value
        ? one(value.type)
        : undefined;
  const all = Array.isArray(manifest.licenses) ? manifest.licenses : [manifest.license];
  const names = all.map(one).filter((name) => name !== undefined);
  return names.length > 0 ? names.join(" OR ") : "not stated";
}

export function loadDependencyPlan(cwd: string, path: string): DependencyPlan {
  if (!existsSync(join(cwd, path))) throw new ScaffoldError(`Dependency plan is missing: ${path}`);
  const plan = DependencyPlan(readJson(cwd, path, "Dependency plan"));
  if (plan instanceof type.errors)
    throw new ScaffoldError(`Dependency plan is not valid: ${path}: ${plan.summary}`);
  return plan;
}

/**
 * Every listed package with what is known about it. `missing` names the packages that are listed
 * and not installed; their rows cannot be trusted.
 */
export function dependencyRows(
  cwd: string,
  settings: Settings,
): { rows: DependencyRow[]; missing: string[] } {
  const manifest = readJson(cwd, settings.manifest, "Package manifest") as Partial<
    Record<(typeof SECTIONS)[number], Record<string, string>>
  >;
  const plan = loadDependencyPlan(cwd, settings.plan);
  const importers = importersOf(cwd, settings.scan);
  const rows: DependencyRow[] = [];
  const missing: string[] = [];
  for (const section of SECTIONS) {
    for (const [name, listed] of Object.entries(manifest[section] ?? {})) {
      const installed = `${settings.modules}/${name}/package.json`;
      const own = existsSync(join(cwd, installed))
        ? (readJson(cwd, installed, "Installed package manifest") as {
            version?: string;
            license?: unknown;
            licenses?: unknown;
          })
        : undefined;
      if (!own) missing.push(name);
      rows.push({
        name,
        section,
        listed,
        version: own?.version ?? "not installed",
        licence: own ? licenceOf(own) : "not installed",
        importers: importers.get(name) ?? [],
        ...plan.packages[name],
      });
    }
  }
  rows.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { rows, missing };
}

/** A table in the shape the formatter leaves alone: every cell padded to its column. */
function table(head: string[], body: string[][]): string[] {
  const cell = (text: string) => text.replace(/\|/g, "\\|");
  const lines = [head, ...body].map((line) => line.map(cell));
  const widths = head.map((_, column) =>
    Math.max(3, ...lines.map((line) => (line[column] ?? "").length)),
  );
  const draw = (line: string[]) =>
    `| ${line.map((text, column) => text.padEnd(widths[column] ?? 3)).join(" | ")} |`;
  const [first = [], ...rest] = lines;
  return [draw(first), draw(widths.map((width) => "-".repeat(width))), ...rest.map(draw)];
}

export function planDependencies(cwd: string, config: Config, plan: Plan) {
  const settings = config.dependencies;
  // No manifest means no dependencies: there is nothing to generate the register from.
  if (!settings || !existsSync(join(cwd, settings.manifest))) return;
  const { rows, missing } = dependencyRows(cwd, settings);
  if (missing.length > 0) {
    plan.notChecked.push(
      `gen/drift: ${settings.output} was not checked (not installed: ${missing.join(", ")}).`,
    );
    return;
  }
  const place = (row: DependencyRow) => {
    const where = row.where ?? "";
    if (where === "" || settings.places.includes(where)) return where || "no entry";
    if (!existsSync(join(cwd, where)))
      throw new ScaffoldError(
        `${settings.plan}: "${row.name}" names "${where}", which is neither a path that exists nor one of: ${settings.places.join(", ")}.`,
      );
    return `[\`${where}\`](${posix.relative(posix.dirname(settings.output), where)}${where.endsWith("/") ? "/" : ""})`;
  };
  const body = rows.map((row) => [
    `\`${row.name}\``,
    row.section === "dependencies" ? "runtime" : "development",
    row.listed,
    row.version,
    row.licence,
    place(row),
    String(row.importers.length),
    row.plan ?? "no entry",
    row.reason ?? "no entry",
  ]);
  const head = [
    "Package",
    "Kind",
    "Listed as",
    "Installed",
    "Licence",
    "May be imported in",
    "Files",
    "Plan",
    "Why",
  ];
  plan.files.set(settings.output, [...settings.preamble, "", ...table(head, body), ""].join("\n"));
}
