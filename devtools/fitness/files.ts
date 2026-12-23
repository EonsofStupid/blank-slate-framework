// File-system helpers. Paths are always relative to the project root, with forward slashes.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

export interface Project {
  cwd: string;
  ignore: readonly string[];
}

export const abs = (project: Project, path: string) => join(project.cwd, path);
export const exists = (project: Project, path: string) => existsSync(abs(project, path));
export const isDir = (project: Project, path: string) =>
  exists(project, path) && statSync(abs(project, path)).isDirectory();
export const read = (project: Project, path: string) => readFileSync(abs(project, path), "utf8");

/** Names in a folder, sorted, with the ignored ones left out. */
export function list(project: Project, dir: string): string[] {
  if (!isDir(project, dir)) return [];
  return readdirSync(abs(project, dir))
    .filter((name) => !project.ignore.includes(name))
    .sort();
}

/** Every file under `dir` (default: the root) whose path passes `keep`. */
export function walk(project: Project, keep: (path: string) => boolean, dir = ""): string[] {
  const found: string[] = [];
  for (const name of list(project, dir)) {
    const path = dir ? `${dir}/${name}` : name;
    if (isDir(project, path)) found.push(...walk(project, keep, path));
    else if (keep(path)) found.push(path);
  }
  return found;
}

/** Resolves `target` against the folder of `from`. Returns a root-relative path; may start with `..`. */
export const resolveFrom = (from: string, target: string) =>
  posix.normalize(posix.join(posix.dirname(from), target)).replace(/\/$/, "");

const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+)["']/g;

/** Every module a source text imports, with the line it is on. */
export function importsOf(text: string): { specifier: string; line: number }[] {
  return text
    .split("\n")
    .flatMap((line, index) =>
      [...line.matchAll(IMPORT)].map((match) => ({ specifier: match[1] ?? "", line: index + 1 })),
    );
}

/** Where an import points, as a path from the project root without its ending; undefined for a package. */
export function targetOf(
  file: string,
  specifier: string,
  alias: { prefix: string; path: string },
): string | undefined {
  const target = specifier.startsWith(alias.prefix)
    ? `${alias.path}${specifier.slice(alias.prefix.length)}`.replace(/\/$/, "")
    : specifier.startsWith(".")
      ? resolveFrom(file, specifier)
      : undefined;
  return target?.replace(/\.tsx?$/, "");
}
