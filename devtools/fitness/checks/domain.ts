// Domain checks: the shape of every domain and feature folder, imports that reach past an
// entry file, and unit files that are not built with their kind's define function.
import { exists, isDir, list, type Project, read, resolveFrom, walk } from "../files.ts";
import type { DomainConfig, Finding } from "../schema.ts";

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+)["']/g;

interface Place {
  root: string;
  /** Path segments below the root: domain, feature, then the rest. */
  parts: string[];
}

function placeOf(path: string, roots: readonly string[]): Place | undefined {
  // The longest root wins, so a root nested under another folder is still found.
  const root = [...roots]
    .sort((a, b) => b.length - a.length)
    .find((candidate) => path === candidate || path.startsWith(`${candidate}/`));
  if (!root) return undefined;
  return { root, parts: path === root ? [] : path.slice(root.length + 1).split("/") };
}

const fill = (names: readonly string[], feature: string) =>
  names.map((name) => name.replace("{feature}", feature));

/** True when `name` matches a pattern in which `*` stands for any run of characters but `/`. */
const matches = (pattern: string, name: string) =>
  new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+")}$`).test(
    name,
  );

export function checkDomain(project: Project, config: DomainConfig): Finding[] {
  const findings: Finding[] = [];
  const add = (ruleId: string, file: string, line: number, message: string) =>
    findings.push({ ruleId, file, line, message });

  for (const root of config.roots) {
    if (!isDir(project, root)) {
      add("domain/shape", root, 1, `Domain root ${root} does not exist.`);
      continue;
    }
    for (const domain of list(project, root)) {
      const domainPath = `${root}/${domain}`;
      if (!isDir(project, domainPath)) {
        if (!config.rootFiles.includes(domain))
          add(
            "domain/shape",
            domainPath,
            1,
            `${domainPath} is not a domain folder or a known root file.`,
          );
        continue;
      }
      if (!KEBAB.test(domain))
        add(
          "domain/shape",
          domainPath,
          1,
          `Domain folder "${domain}" is not lowercase words joined by hyphens.`,
        );
      for (const file of config.domain.required) {
        if (!exists(project, `${domainPath}/${file}`))
          add("domain/shape", `${domainPath}/${file}`, 1, `Domain "${domain}" is missing ${file}.`);
      }
      const domainFiles = [...config.domain.required, ...config.domain.optional];
      for (const feature of list(project, domainPath)) {
        const featurePath = `${domainPath}/${feature}`;
        if (!isDir(project, featurePath)) {
          if (!domainFiles.includes(feature))
            add(
              "domain/shape",
              featurePath,
              1,
              `${featurePath} is not a feature folder or a file a domain may hold.`,
            );
          continue;
        }
        if (!KEBAB.test(feature))
          add(
            "domain/shape",
            featurePath,
            1,
            `Feature folder "${feature}" is not lowercase words joined by hyphens.`,
          );
        const required = fill(config.feature.required, feature);
        const allowed = [...required, ...fill(config.feature.optional, feature)];
        for (const file of required) {
          if (!exists(project, `${featurePath}/${file}`))
            add(
              "domain/shape",
              `${featurePath}/${file}`,
              1,
              `Feature "${domain}/${feature}" is missing ${file}.`,
            );
        }
        for (const entry of list(project, featurePath)) {
          const entryPath = `${featurePath}/${entry}`;
          if (isDir(project, entryPath)) {
            if (!config.feature.folders.includes(entry))
              add(
                "domain/shape",
                entryPath,
                1,
                `Feature "${domain}/${feature}" has a folder the pattern does not know: ${entry}/.`,
              );
            else
              for (const inner of list(project, entryPath)) {
                if (isDir(project, `${entryPath}/${inner}`))
                  add(
                    "domain/shape",
                    `${entryPath}/${inner}`,
                    1,
                    `${entry}/ holds files only, not the folder ${inner}/.`,
                  );
              }
          } else if (!allowed.includes(entry)) {
            add(
              "domain/shape",
              entryPath,
              1,
              `Feature "${domain}/${feature}" has a file the pattern does not know: ${entry}.`,
            );
          }
        }
        const files = walk(project, () => true, featurePath).map((path) =>
          path.slice(featurePath.length + 1),
        );
        for (const rule of config.define) {
          const pattern = rule.file.replace("{feature}", feature);
          for (const file of files.filter((name) => matches(pattern, name))) {
            const text = read(project, `${featurePath}/${file}`);
            const made = new RegExp(`export const\\s+(\\w+)\\s*=\\s*${rule.factory}\\s*[<(]`).exec(
              text,
            );
            if (!made)
              add(
                "contract/define",
                `${featurePath}/${file}`,
                1,
                `${file} does not export a unit built with ${rule.factory}().`,
              );
            else if (rule.exportName && made[1] !== rule.exportName)
              add(
                "contract/define",
                `${featurePath}/${file}`,
                1,
                `${file} must export its ${rule.factory}() result as "${rule.exportName}", not "${made[1]}".`,
              );
          }
        }
      }
    }
  }

  const rootNames = config.rootFiles.map((name) => name.replace(/\.tsx?$/, ""));
  const sources = config.scan.flatMap((dir) => walk(project, (path) => /\.tsx?$/.test(path), dir));
  for (const file of sources) {
    const from = placeOf(file, config.roots);
    // A file directly in a domain root is generated plumbing and may import anything below it.
    if (from && from.parts.length === 1) continue;
    if (!from && config.exemptImporters.some((prefix) => file.startsWith(prefix))) continue;
    read(project, file)
      .split("\n")
      .forEach((text, index) => {
        for (const match of text.matchAll(IMPORT)) {
          const specifier = match[1] ?? "";
          const target = specifier.startsWith(config.alias.prefix)
            ? `${config.alias.path}${specifier.slice(config.alias.prefix.length)}`.replace(
                /\/$/,
                "",
              )
            : specifier.startsWith(".")
              ? resolveFrom(file, specifier)
              : undefined;
          if (target === undefined) continue;
          const to = placeOf(target.replace(/\.tsx?$/, ""), config.roots);
          if (!to) continue;
          const [domain, feature, ...rest] = to.parts;
          if (domain === undefined) continue;
          const sameRoot = from?.root === to.root;
          const sameDomain = sameRoot && from?.parts[0] === domain;
          const sameFeature = sameDomain && feature !== undefined && from?.parts[1] === feature;
          const isEntry = (name: string | undefined) =>
            name !== undefined && config.entries.includes(name);
          let reason: string | undefined;
          if (sameFeature) continue;
          if (feature === undefined && rootNames.includes(domain)) continue;
          if (sameDomain) {
            const viaFeatureEntry =
              feature !== undefined &&
              !isEntry(feature) &&
              (rest.length === 0 || (rest.length === 1 && isEntry(rest[0])));
            if (!viaFeatureEntry)
              reason = `reaches past the entry of a sibling feature in domain "${domain}"`;
          } else {
            const viaDomainEntry = feature === undefined || (isEntry(feature) && rest.length === 0);
            if (!viaDomainEntry) reason = `reaches past the entry of domain "${domain}"`;
          }
          if (reason) add("domain/entry", file, index + 1, `Import "${specifier}" ${reason}.`);
        }
      });
  }

  return findings;
}
