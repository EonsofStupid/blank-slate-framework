// Recipes: one JSON file per kind says which property of which part reads which component
// token. This format turns them into the component stylesheet, so no rule is written by hand.
// A recipe holds names only. A number or a color in one fails the build.
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { type } from "arktype";
import { formattedVariables } from "style-dictionary/utils";
import { HEADER } from "./formats.ts";
import { containerBelow, LAYOUT_FUNCTIONS, LAYOUT_KEYWORDS } from "./layout.ts";
import {
  isMotionProperty,
  MOTION_PROPERTY_TYPES,
  REDUCED_MOTION_TOKEN,
  reducedMotionLines,
  TRANSITION_PROPERTY,
  transitionList,
  typeOf,
} from "./motion.ts";
import { formatViolations, type RuleId, type Violation } from "./rules.ts";
import { tierOf } from "./validate.ts";

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const REFERENCE = /^\{([a-z0-9.-]+)\}$/;
const CALL = /^([a-z]+)\((.*)\)$/;

/** Words a recipe may use as they are: structure, never a measure or a color. */
export const KEYWORDS = [
  "none",
  "solid",
  "transparent",
  "inherit",
  "currentcolor",
  "pointer",
  "not-allowed",
  "grab",
  "hidden",
  // How an image fills a box of another shape, and how a line ends and turns.
  "cover",
  "contain",
  "round",
  // A list's markers: a bullet, a number.
  "disc",
  "decimal",
  ...LAYOUT_KEYWORDS,
] as const;

/** Functions a recipe may call. Every argument is a token reference. */
export const FUNCTIONS: Record<string, (args: string[]) => string | undefined> = {
  blur: ([radius, ...rest]) => (radius && rest.length === 0 ? `blur(${radius})` : undefined),
  // A soft light around the element: a color and how far it spreads.
  glow: ([color, spread, ...rest]) =>
    color && spread && rest.length === 0 ? `0 0 ${spread} ${color}` : undefined,
  // An element's depth: a light and a dark inner edge of one width, then a cast shadow.
  depth: ([edge, light, dark, x, y, blur, color, ...rest]) =>
    edge && light && dark && x && y && blur && color && rest.length === 0
      ? `inset ${edge} ${edge} 0 0 ${light}, inset calc(${edge} * -1) calc(${edge} * -1) 0 0 ${dark}, ${x} ${y} ${blur} ${color}`
      : undefined,
  // A color at a strength between 0 and 1, mixed toward transparent.
  mix: ([color, strength, ...rest]) =>
    color && strength && rest.length === 0
      ? `color-mix(in oklch, ${color} calc(${strength} * 100%), transparent)`
      : undefined,
};

const Declarations = type({ "[string]": "string" });
// A query restyles a part while the nearest container is narrower than a component token.
const Queries = type({ "[string]": { below: "string", base: Declarations } });
const Block = type({
  "base?": Declarations,
  "states?": { "[string]": Declarations },
  "queries?": Queries,
});
const Part = type({
  "detached?": "boolean",
  "base?": Declarations,
  "states?": { "[string]": Declarations },
  "queries?": Queries,
  "variants?": { "[string]": { "[string]": Block } },
  // What the part looks like before it has entered and once it is leaving. A transition on the
  // part plays between these and its base.
  "enter?": Declarations,
  "exit?": Declarations,
});
export const Recipe = type({
  component: NAME,
  "presets?": { "[string]": { "[string]": "string" } },
  "bindable?": "string[]",
  parts: { "[string]": Part },
});
export type Recipe = typeof Recipe.infer;

interface Token {
  name: string;
  path: string[];
  filePath?: string;
  $type?: string;
  type?: string;
  $value?: unknown;
  value?: unknown;
  original?: { $value?: unknown };
}
interface Dictionary {
  allTokens: Token[];
  [key: string]: unknown;
}

export interface LoadedRecipe {
  file: string;
  recipe: Recipe;
}

class Collector {
  readonly violations: Violation[] = [];
  add(rule: Extract<RuleId, `RF30${number}`>, path: string, file: string) {
    this.violations.push({ rule, path, file });
  }
  finish() {
    if (this.violations.length > 0) throw new Error(formatViolations(this.violations));
  }
}

/** Reads every recipe in a folder, in name order. A file that is not a recipe is RF301. */
export function loadRecipes(folder: string): LoadedRecipe[] {
  const problems = new Collector();
  const loaded: LoadedRecipe[] = [];
  for (const name of readdirSync(folder).sort()) {
    if (!name.endsWith(".json")) continue;
    const file = join(folder, name).replace(/\\/g, "/");
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      problems.add("RF301", basename(name, ".json"), file);
      continue;
    }
    const recipe = Recipe(parsed);
    if (recipe instanceof type.errors) {
      problems.add("RF301", basename(name, ".json"), file);
      continue;
    }
    if (recipe.component !== basename(name, ".json") || !Object.hasOwn(recipe.parts, "root"))
      problems.add("RF301", recipe.component, file);
    loaded.push({ file, recipe });
  }
  problems.finish();
  return loaded;
}

const componentTokens = (dictionary: Dictionary, component: string) =>
  dictionary.allTokens.filter(
    (token) => tierOf(token.filePath) === "component" && token.path[0] === component,
  );

/** Turns one recipe value into CSS, or returns undefined when it is not allowed. */
function cssOf(value: string, vars: Map<string, string>): string | undefined {
  const reference = (text: string) => {
    const match = REFERENCE.exec(text.trim());
    const name = match ? vars.get(match[1] ?? "") : undefined;
    return name ? `var(--${name})` : undefined;
  };
  if (REFERENCE.test(value)) return reference(value);
  if ((KEYWORDS as readonly string[]).includes(value)) return value;
  const call = CALL.exec(value);
  const layout = call ? LAYOUT_FUNCTIONS[call[1] ?? ""] : undefined;
  if (call && layout) return layout(call[2] ?? "", reference);
  const fn = call ? FUNCTIONS[call[1] ?? ""] : undefined;
  if (!call || !fn) return undefined;
  const args = (call[2] ?? "").split(",").map(reference);
  return args.every((arg) => arg !== undefined) ? fn(args as string[]) : undefined;
}

/** Every property a part sets anywhere, apart from the ones that only describe a transition. */
function propertiesOf(shape: Recipe["parts"][string]): Set<string> {
  const blocks = [
    shape.base,
    shape.enter,
    shape.exit,
    ...Object.values(shape.states ?? {}),
    ...Object.values(shape.variants ?? {}).flatMap((values) =>
      Object.values(values).flatMap((block) => [block.base, ...Object.values(block.states ?? {})]),
    ),
  ];
  return new Set(
    blocks.flatMap((block) => Object.keys(block ?? {})).filter((name) => !isMotionProperty(name)),
  );
}

const selectorOf = (component: string, part: string) =>
  part === "root"
    ? `[data-cl-component="${component}"]:not([data-cl-part])`
    : `[data-cl-component="${component}"][data-cl-part="${part}"]`;

/** components.css: each kind's own tokens on its element, then its rules, in one cascade layer. */
export function componentRulesFormat({
  dictionary,
  options,
}: {
  dictionary: Dictionary;
  options: { recipes?: string; usesDtcg?: boolean; reducedMotion?: string };
}): string {
  const recipes = loadRecipes(options.recipes ?? "tokens/recipes");
  const problems = new Collector();
  const out: string[] = [`/* ${HEADER} */`, "@layer coldlight {"];
  const rule = (selector: string, lines: string[]) => {
    if (lines.length > 0) out.push(`  ${selector} {`, ...lines, "  }");
  };
  // A rule one level down, inside an at-rule that is itself inside the layer.
  const nested = (selector: string, lines: string[]) =>
    lines.length > 0 ? [`    ${selector} {`, ...lines.map((line) => `  ${line}`), "    }"] : [];
  const reducedPath = options.reducedMotion ?? REDUCED_MOTION_TOKEN;
  const reduced = dictionary.allTokens.find(
    (token) => token.path.join(".") === reducedPath && tierOf(token.filePath) !== "component",
  );
  const reducedMotion: string[] = [];
  // A query's rule sits one level deeper, inside its @container block.
  const nestedAt = (at: string, selector: string, lines: string[]) => {
    if (lines.length > 0)
      out.push(
        `  ${at} {`,
        `    ${selector} {`,
        ...lines.map((line) => `  ${line}`),
        "    }",
        "  }",
      );
  };

  for (const { file, recipe } of recipes) {
    const { component } = recipe;
    const tokens = componentTokens(dictionary, component);
    const vars = new Map(tokens.map((token) => [token.path.join("."), token.name]));
    const types = new Map(tokens.map((token) => [token.path.join("."), typeOf(token)]));
    const declare = (
      declarations: Record<string, string> | undefined,
      path: string,
      set: ReadonlySet<string>,
    ) =>
      Object.entries(declarations ?? {}).flatMap(([property, value]) => {
        const at = `${path}.${property}`;
        // A transition lists names, not values: every one is a property this part sets.
        if (property === TRANSITION_PROPERTY) {
          const list = transitionList(value, set);
          if (!list || list.unset.length > 0) problems.add("RF302", at, file);
          return list && list.unset.length === 0 ? [`    ${property}: ${list.css};`] : [];
        }
        const css = NAME.test(property) ? cssOf(value, vars) : undefined;
        if (css === undefined) problems.add("RF300", at, file);
        // A time reads a duration token and a curve reads a cubicBezier token, never another type.
        const wanted = MOTION_PROPERTY_TYPES[property];
        const given = types.get(REFERENCE.exec(value)?.[1] ?? "");
        if (css !== undefined && wanted !== undefined && given !== wanted)
          problems.add("RF303", at, file);
        return css === undefined ? [] : [`    ${property}: ${css};`];
      });
    // A container query cannot read a variable, so the token's resolved length is written.
    const queries = (
      selector: string,
      block: { queries?: Record<string, { below: string; base: Record<string, string> }> },
      path: string,
      set: ReadonlySet<string>,
    ) => {
      for (const [name, query] of Object.entries(block.queries ?? {})) {
        const where = `${path}.queries.${name}`;
        if (!NAME.test(name)) problems.add("RF301", where, file);
        const target = REFERENCE.exec(query.below.trim())?.[1];
        const token = tokens.find((candidate) => candidate.path.join(".") === target);
        const at = containerBelow(token?.$value ?? token?.value);
        if (at === undefined) problems.add("RF300", `${where}.below`, file);
        else nestedAt(at, selector, declare(query.base, `${where}.base`, set));
      }
    };
    const stateOf = (state: string, path: string) => {
      if (!NAME.test(state)) problems.add("RF301", path, file);
      return `[data-${state}]`;
    };

    // The kind's tokens are declared on its own element, so a value set on an ancestor
    // (an accent, a material) is picked up where the component is drawn.
    const own = formattedVariables({
      format: "css",
      dictionary: { ...dictionary, allTokens: tokens } as never,
      outputReferences: true,
      usesDtcg: options.usesDtcg ?? true,
      formatting: { indentation: "    " },
    });
    const holders = Object.entries(recipe.parts)
      .filter(([part, shape]) => part === "root" || shape.detached)
      .map(([part]) => selectorOf(component, part));
    if (tokens.length > 0) rule(holders.join(",\n  "), own.split("\n"));

    for (const [part, shape] of Object.entries(recipe.parts)) {
      if (!NAME.test(part)) problems.add("RF301", `${component}.${part}`, file);
      const selector = selectorOf(component, part);
      const at = `${component}.${part}`;
      const set = propertiesOf(shape);
      rule(selector, declare(shape.base, `${at}.base`, set));
      for (const [state, declarations] of Object.entries(shape.states ?? {}))
        rule(
          selector + stateOf(state, `${at}.states.${state}`),
          declare(declarations, `${at}.states.${state}`, set),
        );
      for (const [axis, values] of Object.entries(shape.variants ?? {})) {
        if (!NAME.test(axis)) problems.add("RF301", `${at}.variants.${axis}`, file);
        for (const [value, block] of Object.entries(values)) {
          const variant = `${selector}[data-${axis}="${value}"]`;
          const where = `${at}.variants.${axis}.${value}`;
          if (!NAME.test(value)) problems.add("RF301", where, file);
          rule(variant, declare(block.base, `${where}.base`, set));
          for (const [state, declarations] of Object.entries(block.states ?? {}))
            rule(
              variant + stateOf(state, `${where}.states.${state}`),
              declare(declarations, `${where}.states.${state}`, set),
            );
          queries(variant, block, where, set);
        }
      }
      // Entering: React Aria marks the element while it prepares, and @starting-style covers an
      // element nothing marks. Leaving: React Aria keeps the element until its transition ends.
      const enter = declare(shape.enter, `${at}.enter`, set);
      rule(`${selector}[data-entering]`, enter);
      rule(`${selector}[data-exiting]`, declare(shape.exit, `${at}.exit`, set));
      if (enter.length > 0) out.push("  @starting-style {", ...nested(selector, enter), "  }");
      // A part's own queries come last, so a narrow container wins over its base.
      queries(selector, shape, at, set);
    }

    // Less motion: every duration the kind holds is pointed at the reduced-motion token, on the
    // same elements that declare it, so nothing the kind times can outlast the person's setting.
    const durations = tokens.filter((token) => typeOf(token) === "duration");
    if (durations.length > 0 && (!reduced || typeOf(reduced) !== "duration"))
      problems.add("RF303", `${component}.reduced-motion`, file);
    else if (durations.length > 0 && reduced)
      reducedMotion.push(
        ...nested(holders.join(",\n    "), reducedMotionLines(durations, reduced)),
      );
  }
  problems.finish();
  if (reducedMotion.length > 0)
    out.push("  @media (prefers-reduced-motion: reduce) {", ...reducedMotion, "  }");
  return `${[...out, "}"].join("\n")}\n`;
}

/** recipes.ts: what the resolver may be asked for, and what each bindable token falls back to. */
export function recipesFormat({
  dictionary,
  options,
}: {
  dictionary: Dictionary;
  options: { recipes?: string };
}): string {
  const recipes = loadRecipes(options.recipes ?? "tokens/recipes");
  const problems = new Collector();
  const byPath = new Map(dictionary.allTokens.map((token) => [token.path.join("."), token.name]));
  const table: Record<string, unknown> = {};

  for (const { file, recipe } of recipes) {
    const axes: Record<string, string[]> = {};
    const states = new Set<string>();
    const collect = (block: { states?: Record<string, unknown> | undefined }) => {
      for (const state of Object.keys(block.states ?? {})) states.add(state);
    };
    for (const shape of Object.values(recipe.parts)) {
      collect(shape);
      for (const [axis, values] of Object.entries(shape.variants ?? {})) {
        axes[axis] = [...new Set([...(axes[axis] ?? []), ...Object.keys(values)])].sort();
        for (const block of Object.values(values)) collect(block);
      }
    }
    for (const [preset, choices] of Object.entries(recipe.presets ?? {}))
      for (const [axis, value] of Object.entries(choices))
        if (!axes[axis]?.includes(value))
          problems.add("RF301", `${recipe.component}.presets.${preset}.${axis}`, file);

    // A bindable token can be pointed at another token for one element. Its fallback is the
    // token it references today, so the element is never left without a value.
    const fallbacks: Record<string, string> = {};
    for (const path of recipe.bindable ?? []) {
      const token = componentTokens(dictionary, recipe.component).find(
        (candidate) => candidate.path.join(".") === path,
      );
      const original = token?.original?.$value;
      const target = typeof original === "string" ? REFERENCE.exec(original) : null;
      const fallback = target ? byPath.get(target[1] ?? "") : undefined;
      if (!token || !fallback) problems.add("RF301", `${recipe.component}.bindable.${path}`, file);
      else fallbacks[token.name] = fallback;
    }

    table[recipe.component] = {
      parts: Object.keys(recipe.parts),
      axes,
      presets: recipe.presets ?? {},
      states: [...states].sort(),
      fallbacks,
    };
  }
  problems.finish();
  return [
    `// ${HEADER}`,
    `export const RECIPES = ${JSON.stringify(table, null, 2)} as const;`,
    "",
    "export type Kind = keyof typeof RECIPES;",
    "",
  ].join("\n");
}
