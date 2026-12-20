// Style check: no stylesheet is written by hand. The entry stylesheet holds only imports, and
// every other stylesheet in the project is one the token build generates. In code, a `style`
// prop is given only the helper that accepts design variables and nothing else.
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

/**
 * What a Tailwind utility may not do in ColdLight and domain code, by category. Tailwind is for
 * layout there: where a box sits, how its children flow and how much space is between them.
 * Every look comes from a recipe, which reads a token. The first match names the category.
 */
const TAILWIND_DENIED: ReadonlyArray<{ category: string; test: RegExp }> = [
  {
    category: "a colour",
    test: /^(bg|from|via|to|fill|stroke|accent|caret|placeholder|decoration|selection)(-|$)/,
  },
  {
    category: "a type",
    test: /^(font|leading|tracking|indent|italic|not-italic|uppercase|lowercase|capitalize|normal-case|underline|overline|line-through|no-underline|antialiased|subpixel-antialiased)(-|$)|^text-(?!(left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$)/,
  },
  { category: "a shadow", test: /^(shadow|inset-shadow|drop-shadow|text-shadow|inset-ring)(-|$)/ },
  {
    category: "a look (border, outline, ring, radius, opacity or filter)",
    test: /^(border(?!-(collapse|separate)$)|divide|outline(?!-(hidden|none)$)|ring|rounded|opacity|blur|brightness|contrast|grayscale|hue-rotate|invert|saturate|sepia|backdrop|filter|mix-blend|bg-blend)(-|$)/,
  },
  { category: "motion", test: /^(transition|duration|delay|ease|animate)(-|$)/ },
];

/** The utility a class names, with its variants, `!` and a negative sign taken off. */
function utilityOf(name: string): string {
  let depth = 0;
  let last = 0;
  for (let index = 0; index < name.length; index += 1) {
    const char = name.charAt(index);
    if (char === "[" || char === "(") depth += 1;
    else if ((char === "]" || char === ")") && depth > 0) depth -= 1;
    else if (char === ":" && depth === 0) last = index + 1;
  }
  return name.slice(last).replace(/^!|!$/g, "").replace(/^-/, "");
}

/** Why a class is refused in layout-only code, or undefined when it is a layout utility. */
export function deniedTailwind(name: string): string | undefined {
  if (name.includes("[")) return "an arbitrary value";
  const utility = utilityOf(name);
  return TAILWIND_DENIED.find((rule) => rule.test.test(utility))?.category;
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

  const inline = config.inline;
  if (inline) {
    const markup = walk(
      project,
      (path) =>
        inline.roots.some((root) => path.startsWith(`${root}/`)) &&
        inline.extensions.some((ext) => path.endsWith(ext)) &&
        !inline.exempt.some((prefix) => path.startsWith(prefix)),
    );
    for (const file of markup) {
      read(project, file)
        .split("\n")
        .forEach((text, index) => {
          // A prop (`style=`), an object key (`style:`) and an assignment all set a style.
          for (const match of text.matchAll(/\bstyle\s*(?:=(?!=)|:)\s*\{?\s*/g)) {
            const after = text.slice((match.index ?? 0) + match[0].length);
            if (after.startsWith(`${inline.helper}(`)) continue;
            findings.push({
              ruleId: "style/inline-style",
              file,
              line: index + 1,
              message: `${file} sets an inline style without ${inline.helper}(). A style prop carries design variables only.`,
            });
          }
        });
    }
  }
  const tailwind = config.tailwind;
  if (tailwind) {
    const attribute = new RegExp(
      `\\b(?:${tailwind.attributes.join("|")})\\s*(?:=(?!=)|:)\\s*\\{?\\s*(["'\`])([^"'\`]*)\\1`,
      "g",
    );
    const code = walk(
      project,
      (path) =>
        tailwind.roots.some((root) => path.startsWith(`${root}/`)) &&
        tailwind.extensions.some((ext) => path.endsWith(ext)),
    );
    for (const file of code) {
      read(project, file)
        .split("\n")
        .forEach((text, index) => {
          for (const match of text.matchAll(attribute)) {
            for (const name of (match[2] ?? "").split(/\s+/).filter(Boolean)) {
              const category = deniedTailwind(name);
              if (category === undefined) continue;
              findings.push({
                ruleId: "style/tailwind-layout-only",
                file,
                line: index + 1,
                message: `${file} uses the Tailwind class ${name}, which sets ${category}. Tailwind is for layout here; the look comes from the kind's recipe.`,
              });
            }
          }
        });
    }
  }
  return findings;
}
