// RenderForge's token rules. Each has a stable id, so BeBop can attach the registry entry and
// log outcomes against it. The fix text here is what `build` prints for a person; a test keeps
// it equal to the registry's remediation.
export const RULES = {
  RF001: {
    name: "primitive-no-reference",
    fix: "A primitive token holds a raw value. Move the reference into tokens/semantic/ and point it at a primitive.",
  },
  RF002: {
    name: "semantic-must-reference",
    fix: "A semantic token points at a primitive. Add the raw value under tokens/primitive/ and reference it as {group.name}.",
  },
  RF003: {
    name: "token-has-type",
    fix: "Set $type on the token or on its group. Use a DTCG type: color, dimension, duration, fontFamily, fontWeight, number, cubicBezier, shadow, border, transition, typography.",
  },
  RF004: {
    name: "token-name-format",
    fix: "Use lowercase letters, digits and hyphens in every path segment.",
  },
  RF005: {
    name: "primitive-color-oklch",
    fix: "Write the color as oklch(L C H). To add a hue, add one line to tokens/scale/chroma.json and let the build write its steps.",
  },
  RF006: {
    name: "component-must-reference",
    fix: "A component token points at a semantic or primitive token. Add the raw value under tokens/primitive/ and reference it as {group.name}.",
  },
  RF100: {
    name: "token-build-failed",
    fix: "Read the build error: two tokens share a name or a value collides, or a reference points at a token that does not exist. Rename the token or correct the reference in tokens/.",
  },
  RF200: {
    name: "palette-contrast-holds",
    fix: "The hue's accent and its text, or its ground and muted text, fall below 4.5:1. Change the hue's maxChroma or its curves in tokens/scale/chroma.json until the ratio clears.",
  },
  RF300: {
    name: "recipe-value-is-component-token",
    fix: "Point the property at a token of the same kind, as {kind.name}, and put the value in tokens/component/<kind>.json. A recipe may also use the functions and keywords listed in devtools/renderforge/recipes.ts; it never holds a number or a color.",
  },
  RF301: {
    name: "recipe-shape",
    fix: "A recipe is { component, presets?, parts: { root, ... } }; a part holds base, states and variants; the file is named after its component and every preset names a variant that exists.",
  },
  RF302: {
    name: "recipe-transition-property-is-set",
    fix: "List in transition-property only properties this part sets in its base, a state, a variant, enter or exit, separated by commas and each named once. Set the missing property in the recipe or take its name out of the list.",
  },
  RF303: {
    name: "recipe-motion-token-typed",
    fix: "Point transition-duration and transition-delay at a component token whose $type is duration, and transition-timing-function at one whose $type is cubicBezier. A kind that holds a duration token also needs the semantic token motion.reduced.duration, which its durations are pointed at under reduced motion.",
  },
  RF400: {
    name: "section-style-value-is-reference",
    fix: "Point the token at another token of the same type, as {group.name}, and put any new raw value in tokens/primitive/. A section style never holds a number or a color, and never points a token at itself or at a token built on it.",
  },
  RF401: {
    name: "section-style-shape",
    fix: "A section style is { style, set: { token path: reference } }; the file is named after its style, and every token it sets exists outside tokens/component/.",
  },
  RF402: {
    name: "section-style-distinct",
    fix: "Set at least one token of the named category in this style, and make the category's values differ from every other style's. A style that changes color alone is not a section style.",
  },
  RF500: {
    name: "tailwind-theme-maps-tokens",
    fix: "Each entry of the tailwind option in style-dictionary.config.mjs must match at least one token, give each Tailwind variable one token only, and mark static only a token whose value is a rem length. Correct the pattern, narrow it with tier or type, or rename the token.",
  },
  RF900: {
    name: "generated-tokens-fresh",
    fix: "Run `bun run tokens:build` and commit the result. Never edit a generated file by hand; change the token JSON it is built from.",
  },
} as const;

export type RuleId = keyof typeof RULES;

/** Every rule id this tool can report. The registry must hold an entry for each. */
export const RULE_IDS = Object.keys(RULES) as RuleId[];

export interface Violation {
  rule: RuleId;
  /** The token's path, dot-separated. */
  path: string;
  file: string;
}

export interface Finding {
  ruleId: RuleId;
  file: string;
  line: number;
  message: string;
}

const HEAD = "RenderForge found";

/** One block per violation: rule id and name, token, file, fix. */
export function formatViolations(violations: readonly Violation[]): string {
  const blocks = violations.map(
    (v) =>
      `[${v.rule}] ${RULES[v.rule].name}\n  token: ${v.path}\n  file:  ${v.file}\n  fix:   ${RULES[v.rule].fix}`,
  );
  return `${HEAD} ${violations.length} token violation(s).\n\n${blocks.join("\n\n")}\n`;
}

const BLOCK = /\[(RF\d{3})\] [a-z-]+\n {2}token: (.+)\n {2}file: {2}(.+)/g;

/** Reads the violations back out of an error message, however the build wrapped the error. */
export function parseViolations(message: string): Violation[] {
  const found: Violation[] = [];
  for (const match of message.matchAll(BLOCK)) {
    const rule = match[1] ?? "";
    if (rule in RULES)
      found.push({ rule: rule as RuleId, path: match[2] ?? "", file: match[3] ?? "" });
  }
  return found;
}
