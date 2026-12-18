// Style check: no stylesheet is written by hand. The entry stylesheet holds only imports, and
// every other stylesheet in the project is one the token build generates.
import { exists, type Project, read, walk } from "../files.ts";
import type { Finding, StyleConfig } from "../schema.ts";

/** Blanks out comments but keeps every line break, so line numbers stay true. */
const withoutComments = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));

export function checkStyle(project: Project, config: StyleConfig): Finding[] {
  const findings: Finding[] = [];
  const add = (file: string, line: number, message: string) =>
    findings.push({ ruleId: "style/authored-css", file, line, message });

  const sheets = walk(project, (path) => config.extensions.some((ext) => path.endsWith(ext)));
  for (const file of sheets) {
    if (file === config.entry || config.generated.includes(file)) continue;
    add(
      file,
      1,
      `${file} is a hand-written stylesheet. Style values are authored as tokens and written by the token build.`,
    );
  }

  if (exists(project, config.entry)) {
    const allowed = config.entryAllows.map((rule) => `${rule} `);
    withoutComments(read(project, config.entry))
      .split("\n")
      .forEach((raw, index) => {
        const line = raw.trim();
        if (line === "" || (allowed.some((rule) => line.startsWith(rule)) && line.endsWith(";")))
          return;
        add(
          config.entry,
          index + 1,
          `${config.entry} may hold only ${config.entryAllows.join(" and ")} lines; found: ${line.slice(0, 80)}`,
        );
      });
  }
  return findings;
}
