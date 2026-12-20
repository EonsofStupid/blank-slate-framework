// Kind check: a ColdLight kind is whole or it is not there. Every name that appears as a
// component token file, a recipe, or a `kind: "<name>"` in the code that draws kinds must have
// every configured file and be drawn by at least one file.
import { exists, list, type Project, read, walk } from "../files.ts";
import type { Finding, KindConfig } from "../schema.ts";

const KIND_IN_CODE = /\bkind:\s*"([a-z][a-z0-9]*(?:-[a-z0-9]+)*)"/g;

export function checkKinds(project: Project, config: KindConfig): Finding[] {
  const findings: Finding[] = [];
  /** Where each kind was seen first: the file a finding points at. */
  const seen = new Map<string, string>();
  for (const folder of config.sources)
    for (const name of list(project, folder))
      if (name.endsWith(".json")) {
        const kind = name.slice(0, -".json".length);
        if (!seen.has(kind)) seen.set(kind, `${folder}/${name}`);
      }

  const drawn = new Map<string, string>();
  const code = config.drawnIn.flatMap((folder) =>
    walk(project, (path) => config.extensions.some((ext) => path.endsWith(ext)), folder),
  );
  for (const file of code)
    for (const match of read(project, file).matchAll(KIND_IN_CODE)) {
      const kind = match[1] ?? "";
      if (!drawn.has(kind)) drawn.set(kind, file);
      if (!seen.has(kind)) seen.set(kind, file);
    }

  for (const [kind, where] of [...seen].sort(([a], [b]) => a.localeCompare(b))) {
    const missing = config.files
      .map((pattern) => pattern.replaceAll("{kind}", kind))
      .filter((path) => !exists(project, path));
    if (!drawn.has(kind)) missing.push(`a file in ${config.drawnIn.join(" or ")} that draws it`);
    if (missing.length === 0) continue;
    findings.push({
      ruleId: "kind/complete",
      file: where,
      line: 1,
      message: `The kind "${kind}" is missing ${missing.join(", ")}.`,
    });
  }
  return findings;
}
