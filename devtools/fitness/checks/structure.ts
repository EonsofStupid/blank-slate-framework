// Structure checks: every unit of the UI library is a folder with a fixed file set, a kind's
// recipe and its folder come as a pair, a unit is imported through its folder, and nothing
// imports a file that sits deeper than the limit from outside the boundary that owns it.
import { exists, importsOf, isDir, list, type Project, read, targetOf, walk } from "../files.ts";
import type { Finding, StructureConfig } from "../schema.ts";

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

const names = (entry: string | string[], unit: string) =>
  (typeof entry === "string" ? [entry] : entry).map((name) => name.replace("{unit}", unit));

export function checkStructure(project: Project, config: StructureConfig): Finding[] {
  const findings: Finding[] = [];
  const add = (ruleId: string, file: string, line: number, message: string) =>
    findings.push({ ruleId, file, line, message });
  const { library, depth } = config;

  // Which layer holds which unit, for the pair check.
  const homes = new Map<string, string[]>();
  for (const layer of library.layers) {
    const layerPath = `${library.root}/${layer.path}`;
    if (!isDir(project, layerPath)) {
      add("structure/kind-files", layerPath, 1, `Library layer ${layerPath} does not exist.`);
      continue;
    }
    for (const unit of list(project, layerPath)) {
      const unitPath = `${layerPath}/${unit}`;
      if (!isDir(project, unitPath)) {
        if (!library.files.includes(unit))
          add(
            "structure/kind-files",
            unitPath,
            1,
            `${unitPath} is a loose file. A unit in ${layer.path}/ is a folder named after it.`,
          );
        continue;
      }
      if (!KEBAB.test(unit))
        add(
          "structure/kind-files",
          unitPath,
          1,
          `Unit folder "${unit}" is not lowercase words joined by hyphens.`,
        );
      if (layer.recipe !== "none") homes.set(unit, [...(homes.get(unit) ?? []), layer.path]);
      const required = layer.required.map((entry) => names(entry, unit));
      const allowed = [...required.flat(), ...names(layer.optional, unit)];
      const present = list(project, unitPath);
      for (const choices of required) {
        if (!choices.some((name) => present.includes(name)))
          add(
            "structure/kind-files",
            `${unitPath}/${choices[0] ?? ""}`,
            1,
            `Unit "${layer.path}/${unit}" is missing ${choices.join(" or ")}.`,
          );
      }
      for (const entry of present) {
        if (isDir(project, `${unitPath}/${entry}`))
          add(
            "structure/kind-files",
            `${unitPath}/${entry}`,
            1,
            `Unit "${layer.path}/${unit}" holds files only, not the folder ${entry}/.`,
          );
        else if (!allowed.includes(entry))
          add(
            "structure/kind-files",
            `${unitPath}/${entry}`,
            1,
            `Unit "${layer.path}/${unit}" has a file the pattern does not know: ${entry}.`,
          );
      }
      if (layer.recipe === "required") {
        for (const [folder, what] of [
          [library.recipes, "recipe"],
          [library.tokens, "tokens file"],
        ] as const) {
          if (!exists(project, `${folder}/${unit}.json`))
            add(
              "structure/kind-pair",
              unitPath,
              1,
              `Kind "${unit}" has a folder and no ${what}: ${folder}/${unit}.json is missing.`,
            );
        }
      }
    }
  }
  for (const file of list(project, library.recipes)) {
    if (!file.endsWith(".json")) continue;
    const kind = file.slice(0, -".json".length);
    if (!homes.has(kind))
      add(
        "structure/kind-pair",
        `${library.recipes}/${file}`,
        1,
        `Recipe "${kind}" has no unit folder: none of ${library.layers
          .filter((layer) => layer.recipe !== "none")
          .map((layer) => `${library.root}/${layer.path}/${kind}/`)
          .join(", ")} exists.`,
      );
    if (!exists(project, `${library.tokens}/${file}`))
      add(
        "structure/kind-pair",
        `${library.recipes}/${file}`,
        1,
        `Recipe "${kind}" has no tokens file: ${library.tokens}/${file} is missing.`,
      );
  }

  const layers = library.layers.map((layer) => `${library.root}/${layer.path}/`);
  const limitOf = (path: string) =>
    [...depth.deeper]
      .sort((a, b) => b.under.length - a.under.length)
      .find((entry) => path.startsWith(entry.under))?.limit ?? depth.limit;
  const sources = depth.scan.flatMap((dir) => walk(project, (path) => /\.tsx?$/.test(path), dir));
  for (const file of sources) {
    if (depth.exemptImporters.some((prefix) => file.startsWith(prefix))) continue;
    for (const { specifier, line } of importsOf(read(project, file))) {
      const target = targetOf(file, specifier, depth.alias);
      if (target === undefined) continue;
      // A folder is imported through its index; anything else names one file in a folder.
      const folder = isDir(project, target)
        ? target
        : target.replace(/\/index(\.server)?$/, "") !== target
          ? target.slice(0, target.lastIndexOf("/"))
          : undefined;
      const dir = folder ?? target.slice(0, Math.max(target.lastIndexOf("/"), 0));

      const layer = layers.find((prefix) => target.startsWith(prefix));
      if (layer && folder === undefined) {
        const [unit, ...inside] = target.slice(layer.length).split("/");
        if (unit && inside.length > 0 && !file.startsWith(`${layer}${unit}/`))
          add(
            "structure/kind-entry",
            file,
            line,
            `Import "${specifier}" names a file inside the unit ${layer}${unit}/. Import the folder.`,
          );
      }

      const parts = dir.split("/").filter(Boolean);
      const limit = limitOf(`${dir}/`);
      if (parts.length <= limit) continue;
      const boundary = parts.slice(0, limit).join("/");
      if (!file.startsWith(`${boundary}/`))
        add(
          "structure/depth",
          file,
          line,
          `Import "${specifier}" reaches ${parts.length} folders deep, into ${boundary}/. The limit there is ${limit}.`,
        );
    }
  }

  return findings;
}
