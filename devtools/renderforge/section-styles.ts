// Section styles: one JSON file per style re-points tokens for a region of a page. This format
// turns each into a scoped block of variables, so every kind drawn inside picks the style up
// through its own tokens. A style holds references only; a raw value in one fails the build.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { type } from "arktype";
import { formattedVariables } from "style-dictionary/utils";
import { HEADER } from "./formats.ts";
import { formatViolations, type Violation } from "./rules.ts";
import { tierOf } from "./validate.ts";

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const REFERENCE = /^\{([a-z0-9.-]+)\}$/;
const REFERENCES = /\{([a-z0-9.-]+)\}/g;

export const SectionStyle = type({ style: NAME, set: { "[string]": "string" } });
export type SectionStyle = typeof SectionStyle.infer;

/** The element attribute a block is scoped to. */
export const SECTION_STYLE_ATTRIBUTE = "data-cl-section-style";

interface Token {
  name: string;
  path: string[];
  filePath?: string;
  $type?: string;
  type?: string;
  original?: { $value?: unknown };
}
interface Dictionary {
  allTokens: Token[];
  [key: string]: unknown;
}

export interface SectionStyleOptions {
  /** The folder the style files are read from. */
  sectionStyles?: string;
  /** Category name to the token groups (first path segment) that belong to it. */
  categories?: Record<string, string[]>;
  usesDtcg?: boolean;
}

export interface LoadedSectionStyle {
  file: string;
  style: SectionStyle;
}

class Collector {
  readonly violations: Violation[] = [];
  add(rule: "RF400" | "RF401" | "RF402", path: string, file: string) {
    this.violations.push({ rule, path, file });
  }
  finish() {
    if (this.violations.length > 0) throw new Error(formatViolations(this.violations));
  }
}

/** Reads every style in a folder, in name order. A file that is not a style is RF401. */
export function loadSectionStyles(folder: string): LoadedSectionStyle[] {
  if (!existsSync(folder)) return [];
  const problems = new Collector();
  const loaded: LoadedSectionStyle[] = [];
  for (const name of readdirSync(folder).sort()) {
    if (!name.endsWith(".json")) continue;
    const file = join(folder, name).replace(/\\/g, "/");
    const stem = basename(name, ".json");
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      problems.add("RF401", stem, file);
      continue;
    }
    const style = SectionStyle(parsed);
    const isList = Array.isArray((parsed as { set?: unknown } | null)?.set);
    if (style instanceof type.errors || isList || style.style !== stem) {
      problems.add("RF401", stem, file);
      continue;
    }
    loaded.push({ file, style });
  }
  problems.finish();
  return loaded;
}

const pathOf = (token: Token) => token.path.join(".");
const typeOf = (token: Token) => token.$type ?? token.type;
/** The tokens a token's authored value points at. */
const referencesOf = (token: Token) =>
  [...JSON.stringify(token.original?.$value ?? "").matchAll(REFERENCES)].map(
    (match) => match[1] ?? "",
  );

interface Analysis {
  styles: { name: string; file: string; set: Map<string, Token> }[];
  /** Every token some style re-points, by path, in name order. */
  targets: Token[];
  /** Tokens whose value depends on a target, so they must be computed again inside a block. */
  dependents: Token[];
}

/** Validates the styles against the dictionary. Throws with every violation found. */
function analyse(dictionary: Dictionary, options: SectionStyleOptions): Analysis {
  const loaded = loadSectionStyles(options.sectionStyles ?? "tokens/section-styles");
  const problems = new Collector();
  const shared = dictionary.allTokens.filter((token) => tierOf(token.filePath) !== "component");
  const byPath = new Map(shared.map((token) => [pathOf(token), token]));

  const styles = loaded.map(({ file, style }) => {
    const set = new Map<string, Token>();
    for (const [target, value] of Object.entries(style.set)) {
      const at = `${style.style}.set.${target}`;
      const token = byPath.get(target);
      if (!token) {
        problems.add("RF401", at, file);
        continue;
      }
      const source = byPath.get(REFERENCE.exec(value)?.[1] ?? "");
      if (!source || typeOf(source) !== typeOf(token)) problems.add("RF400", at, file);
      else set.set(target, source);
    }
    // Inside the style's block a re-pointed token leads to its new source, and every other
    // token to what it was authored to reference. A target that leads back to itself, alone
    // or through another target of the same style, could never resolve.
    const next = (path: string) => {
      const chosen = set.get(path);
      if (chosen) return [pathOf(chosen)];
      const token = byPath.get(path);
      return token ? referencesOf(token) : [];
    };
    const loops = (target: string) => {
      const seen = new Set<string>();
      const queue = next(target);
      for (let path = queue.pop(); path !== undefined; path = queue.pop()) {
        if (path === target) return true;
        if (seen.has(path)) continue;
        seen.add(path);
        queue.push(...next(path));
      }
      return false;
    };
    for (const target of [...set.keys()].filter(loops)) {
      problems.add("RF400", `${style.style}.set.${target}`, file);
      set.delete(target);
    }
    return { name: style.style, file, set };
  });

  /** Whether `from` reaches `to` by following authored references. */
  const reaches = (from: Token, to: string, seen = new Set<string>()): boolean => {
    const path = pathOf(from);
    if (path === to) return true;
    if (seen.has(path)) return false;
    seen.add(path);
    return referencesOf(from).some((step) => {
      const token = byPath.get(step);
      return token ? reaches(token, to, seen) : false;
    });
  };

  const targetPaths = [...new Set(styles.flatMap((style) => [...style.set.keys()]))].sort();
  const targets = targetPaths.flatMap((path) => byPath.get(path) ?? []);
  const dependents = shared
    .filter((token) => !targetPaths.includes(pathOf(token)))
    .filter((token) => targetPaths.some((path) => reaches(token, path)));

  // A style that is not valid yet is not compared with the others.
  problems.finish();

  type Style = (typeof styles)[number];
  // What a style gives a target: its own choice, or what the target points at without it.
  // Spelling out the default is the same as leaving it alone.
  const effective = (style: Style, target: Token) => {
    const chosen = style.set.get(pathOf(target));
    if (chosen) return pathOf(chosen);
    const authored = target.original?.$value;
    const reference = typeof authored === "string" ? REFERENCE.exec(authored)?.[1] : undefined;
    return reference ?? JSON.stringify(authored);
  };
  for (const [category, groups] of Object.entries(options.categories ?? {})) {
    const inCategory = targets.filter((token) => groups.includes(token.path[0] ?? ""));
    const sets = (style: Style) => inCategory.some((token) => style.set.has(pathOf(token)));
    const signature = (style: Style) =>
      inCategory.map((token) => effective(style, token)).join("|");
    const compared: Style[] = [];
    for (const style of styles) {
      const twin = compared.some((other) => signature(other) === signature(style));
      if (!sets(style) || twin) problems.add("RF402", `${style.name}.${category}`, style.file);
      if (sets(style)) compared.push(style);
    }
  }

  problems.finish();
  return { styles, targets, dependents };
}

/** section-styles.css: one block of variables per style, in the component cascade layer. */
export function sectionStylesFormat({
  dictionary,
  options,
}: {
  dictionary: Dictionary;
  options: SectionStyleOptions;
}): string {
  const { styles, targets, dependents } = analyse(dictionary, options);
  // Every block declares the same variables, so a style nested in another takes nothing from
  // it: what a style leaves alone is written back to what it is outside any section.
  const declared = [...targets, ...dependents];
  const base = new Map<string, string>();
  if (declared.length > 0)
    for (const line of formattedVariables({
      format: "css",
      dictionary: { ...dictionary, allTokens: declared } as never,
      outputReferences: true,
      usesDtcg: options.usesDtcg ?? true,
      formatting: { indentation: "    " },
    }).split("\n")) {
      const name = /^\s*--([a-z0-9-]+):/.exec(line)?.[1];
      if (name) base.set(name, line);
    }
  const names = declared.map((token) => token.name).sort();

  const out: string[] = [`/* ${HEADER} */`, "@layer coldlight {"];
  for (const style of styles) {
    out.push(`  [${SECTION_STYLE_ATTRIBUTE}="${style.name}"] {`);
    for (const name of names) {
      const target = targets.find((token) => token.name === name);
      const source = target ? style.set.get(pathOf(target)) : undefined;
      out.push(source ? `    --${name}: var(--${source.name});` : (base.get(name) ?? ""));
    }
    out.push("  }");
  }
  return `${[...out, "}"].join("\n")}\n`;
}

/** section-styles.ts: the style names the resolver may be asked for. */
export function sectionStyleNamesFormat({
  dictionary,
  options,
}: {
  dictionary: Dictionary;
  options: SectionStyleOptions;
}): string {
  const names = analyse(dictionary, options).styles.map((style) => style.name);
  return [
    `// ${HEADER}`,
    `export const SECTION_STYLE_ATTRIBUTE = "${SECTION_STYLE_ATTRIBUTE}";`,
    "",
    `export const SECTION_STYLES = ${JSON.stringify(names)} as const;`,
    "",
    "export type SectionStyleName = (typeof SECTION_STYLES)[number];",
    "",
  ].join("\n");
}
