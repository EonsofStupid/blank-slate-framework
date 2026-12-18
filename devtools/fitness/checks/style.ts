// Style check: no stylesheet is written by hand. The entry stylesheet holds only imports, and
// every other stylesheet in the project is one the token build generates.
import { exists, type Project, read, walk } from "../files.ts";
import type { Finding, StyleConfig } from "../schema.ts";

/** Blanks out comments but keeps every line break, so line numbers stay true. */
const withoutComments = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));

interface Statement {
  text: string;
  /** The line the statement starts on. */
  line: number;
  /** Whether it ended with a semicolon. */
  closed: boolean;
}

/** Splits a stylesheet into statements: up to a `;` outside quotes and blocks, or a whole block. */
function statements(text: string): Statement[] {
  const found: Statement[] = [];
  let quote = "";
  let depth = 0;
  let current = "";
  let line = 1;
  let start = 1;
  const push = (closed: boolean) => {
    const trimmed = current.trim();
    if (trimmed !== "") found.push({ text: trimmed, line: start, closed });
    current = "";
  };
  for (const char of text) {
    if (current.trim() === "") start = line;
    if (char === "\n") line += 1;
    if (quote) {
      if (char === quote) quote = "";
      current += char;
    } else if (char === ";" && depth === 0) {
      push(true);
    } else {
      if (char === '"' || char === "'") quote = char;
      if (char === "{") depth += 1;
      current += char;
      // A block ends its own statement, so one rule is one finding.
      if (char === "}" && depth > 0 && --depth === 0) push(false);
    }
  }
  push(false);
  return found;
}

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
    const text = withoutComments(read(project, config.entry));
    for (const statement of statements(text)) {
      const allowed = config.entryAllows.some(
        (rule) => statement.text.startsWith(rule) && /\s/.test(statement.text.charAt(rule.length)),
      );
      if (allowed && statement.closed && !/[{}]|url\(\s*["']?data:/i.test(statement.text)) continue;
      add(
        config.entry,
        statement.line,
        `${config.entry} may hold only ${config.entryAllows.join(" and ")} lines; found: ${statement.text.slice(0, 80)}`,
      );
    }
  }
  return findings;
}
