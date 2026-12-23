// A pinned dependency has an existing owner and no imports outside that boundary.
import { importsOf, isDir, type Project, read, walk } from "../files.ts";
import type { DependencyConfig, Finding } from "../schema.ts";

const EXACT = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export function checkDependencies(project: Project, config: DependencyConfig): Finding[] {
  const manifest = JSON.parse(read(project, "package.json")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const findings: Finding[] = [];
  const add = (file: string, line: number, message: string) =>
    findings.push({ ruleId: "deps/pinned-owner", file, line, message });
  for (const entry of config.packages) {
    const version = manifest.dependencies?.[entry.name] ?? manifest.devDependencies?.[entry.name];
    if (version === undefined) {
      if (!entry.pending)
        add("package.json", 1, `${entry.name} is not declared. Install an exact version.`);
    } else if (!EXACT.test(version)) {
      add(
        "package.json",
        1,
        `${entry.name} uses ${version}. Pin an exact version, not a range or tag.`,
      );
    }
    if (!isDir(project, entry.owner))
      add(entry.owner, 1, `${entry.name} has no owning folder: ${entry.owner}. Restore its owner.`);
  }
  for (const file of walk(project, (path) => /\.(?:[cm]?[jt]s|[jt]sx)$/.test(path))) {
    if (config.exempt.some((path) => file.startsWith(path))) continue;
    for (const { specifier, line } of importsOf(read(project, file))) {
      const entry = config.packages.find(
        (item) => specifier === item.name || specifier.startsWith(`${item.name}/`),
      );
      if (
        entry &&
        !file.startsWith(`${entry.owner}/`) &&
        !entry.allowed.some((path) => (path.endsWith("/") ? file.startsWith(path) : file === path))
      )
        add(
          file,
          line,
          `Import ${specifier} only through ${entry.owner}; this file is outside its owner.`,
        );
    }
  }
  return findings;
}
