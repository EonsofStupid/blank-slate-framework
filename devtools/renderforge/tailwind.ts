// Tailwind's theme, written from the tokens. Tailwind v4 reads its scales from CSS variables in
// an `@theme` block; this format writes that block so every utility class Tailwind can make
// resolves to a ColdLight token, and clears Tailwind's own palette and scales first, so a class
// such as `bg-blue-500` or `gap-4` makes nothing at all.
//
// The block is `@theme inline`: a utility is written with the token's own variable, never a
// copy of its value, so a section style or a theme that re-points the token still reaches it.
// A token used where CSS cannot read a variable, such as a container query, is marked static
// and written as its resolved length.
import { type } from "arktype";
import { HEADER } from "./formats.ts";
import { formatViolations, type Violation } from "./rules.ts";
import { tierOf } from "./validate.ts";

interface Token {
  name: string;
  path: string[];
  filePath?: string;
  $type?: string;
  type?: string;
  $value?: unknown;
  value?: unknown;
}

/** One mapping from tokens onto a Tailwind theme namespace. */
export const TailwindMapping = type({
  /**
   * The token path, dot-separated. Each `*` stands for one or more characters, dots included;
   * what it matched, dots written as hyphens, is the key in the namespace. With no `*` the
   * namespace is the whole variable name, as for `default-font-family`.
   */
  pattern: /^[a-z0-9.*-]+$/,
  /** The Tailwind namespace, without its leading hyphens: `color`, `spacing`, `ease`. */
  namespace: /^[a-z][a-z-]*$/,
  "tier?": "'scale' | 'primitive' | 'semantic'",
  "type?": "string > 0",
  /** Written as the resolved length, for places CSS cannot read a variable. Must be in rem. */
  "static?": "boolean",
});
export type TailwindMapping = typeof TailwindMapping.infer;

export interface TailwindThemeOptions {
  /** The mappings, in the order the variables are written. */
  tailwind?: TailwindMapping[];
  /** The file named in a violation about a mapping. */
  config?: string;
}

interface Entry {
  variable: string;
  value: string;
  token: Token;
}

const STATIC_LENGTH = /^\d+(\.\d+)?rem$/;

const escapeRegExp = (text: string) => text.replace(/[.+?^${}()|[\]\\-]/g, "\\$&");

/** Turns a pattern into a regular expression whose groups are what each `*` matched. */
function matcher(pattern: string): RegExp {
  return new RegExp(`^${pattern.split("*").map(escapeRegExp).join("([a-z0-9.-]+)")}$`);
}

const typeOf = (token: Token) => token.$type ?? token.type;
const resolvedOf = (token: Token) => String(token.$value ?? token.value ?? "");

/** Every theme variable the mappings make, checked; throws the RF500 violations. */
export function tailwindTheme(tokens: readonly Token[], options: TailwindThemeOptions): Entry[] {
  const mappings = options.tailwind ?? [];
  const config = options.config ?? "style-dictionary.config.mjs";
  const violations: Violation[] = [];
  const entries: Entry[] = [];
  const taken = new Map<string, Token>();
  const candidates = tokens.filter((token) => tierOf(token.filePath) !== "component");

  for (const raw of mappings) {
    const mapping = TailwindMapping(raw);
    if (mapping instanceof type.errors) {
      violations.push({ rule: "RF500", path: JSON.stringify(raw), file: config });
      continue;
    }
    const pattern = matcher(mapping.pattern);
    let matched = 0;
    for (const token of candidates) {
      const found = pattern.exec(token.path.join("."));
      if (!found) continue;
      if (mapping.tier && tierOf(token.filePath) !== mapping.tier) continue;
      if (mapping.type && typeOf(token) !== mapping.type) continue;
      matched += 1;
      const key = found
        .slice(1)
        .map((part) => part.replace(/\./g, "-"))
        .join("-");
      const variable = `--${mapping.namespace}${key ? `-${key}` : ""}`;
      const file = String(token.filePath ?? "tokens").replace(/\\/g, "/");
      const owner = taken.get(variable);
      if (owner && owner !== token) {
        violations.push({ rule: "RF500", path: token.path.join("."), file });
        continue;
      }
      if (owner) continue;
      const value = mapping.static ? resolvedOf(token) : `var(--${token.name})`;
      if (mapping.static && !STATIC_LENGTH.test(value)) {
        violations.push({ rule: "RF500", path: token.path.join("."), file });
        continue;
      }
      taken.set(variable, token);
      entries.push({ variable, value, token });
    }
    if (matched === 0) violations.push({ rule: "RF500", path: mapping.pattern, file: config });
  }

  if (violations.length > 0) throw new Error(formatViolations(violations));
  return entries;
}

/**
 * theme.css: Tailwind's `@theme`, with every default cleared and each namespace filled from the
 * tokens. Imported once, after Tailwind, by the stylesheet entry.
 */
export function tailwindThemeFormat({
  dictionary,
  options,
}: {
  dictionary: { allTokens: Token[] };
  options: TailwindThemeOptions;
}): string {
  const entries = tailwindTheme(dictionary.allTokens, options);
  return [
    `/* ${HEADER} */`,
    "/* Tailwind's theme: its defaults cleared, each namespace read from a ColdLight token. */",
    "@theme inline {",
    "  --*: initial;",
    ...entries.map((entry) => `  ${entry.variable}: ${entry.value};`),
    "}",
    "",
  ].join("\n");
}
