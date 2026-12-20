// Motion: what a recipe may say about time. A transition names properties the part sets and
// reads its duration and curve from tokens of those types; a kind's duration tokens are pointed
// at one reduced-motion token when the person asks for less motion. Nothing here holds a value.

interface Token {
  name: string;
  path: string[];
  $type?: string;
  type?: string;
  $value?: unknown;
}

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** The property that lists what a transition animates. Its value is a list of property names. */
export const TRANSITION_PROPERTY = "transition-property";

/** Properties that take a token of one motion type and no other. */
export const MOTION_PROPERTY_TYPES: Readonly<Record<string, string>> = {
  "transition-duration": "duration",
  "transition-delay": "duration",
  "transition-timing-function": "cubicBezier",
};

/** The semantic token every duration is pointed at under reduced motion, unless the config names another. */
export const REDUCED_MOTION_TOKEN = "motion.reduced.duration";

export const typeOf = (token: Token | undefined) => token?.$type ?? token?.type;

/** True for a property that only says how another property changes over time. */
export const isMotionProperty = (property: string) =>
  property === TRANSITION_PROPERTY || Object.hasOwn(MOTION_PROPERTY_TYPES, property);

/**
 * Reads a transition-property value: property names separated by commas. Returns the CSS and
 * the names the part never sets; `undefined` when the value is not a list of names at all.
 */
export function transitionList(
  value: string,
  set: ReadonlySet<string>,
): { css: string; unset: string[] } | undefined {
  const names = value.split(",").map((name) => name.trim());
  if (names.length === 0 || !names.every((name) => NAME.test(name))) return undefined;
  if (new Set(names).size !== names.length) return undefined;
  return { css: names.join(", "), unset: names.filter((name) => !set.has(name)) };
}

/** The lines of the reduced-motion block for one kind: each duration token re-pointed. */
export function reducedMotionLines(durations: readonly Token[], reduced: Token): string[] {
  return durations.map((token) => `    --${token.name}: var(--${reduced.name});`);
}

const seconds = (value: unknown): number | undefined => {
  const match = /^(-?\d*\.?\d+)(ms|s)$/.exec(String(value).trim());
  if (!match) return undefined;
  const amount = Number(match[1]);
  return Number((match[2] === "ms" ? amount / 1000 : amount).toFixed(4));
};

const curve = (value: unknown): number[] | undefined => {
  const parts = Array.isArray(value)
    ? value.map(Number)
    : (/^cubic-bezier\((.+)\)$/.exec(String(value).trim())?.[1] ?? "").split(",").map(Number);
  return parts.length === 4 && parts.every((part) => Number.isFinite(part)) ? parts : undefined;
};

/** Every duration token in seconds and every curve as four numbers, for code that plays motion. */
export function motionTimings(tokens: readonly Token[]) {
  const durations: Record<string, number> = {};
  const easings: Record<string, number[]> = {};
  for (const token of [...tokens].sort((a, b) => a.name.localeCompare(b.name))) {
    const type = typeOf(token);
    const time = type === "duration" ? seconds(token.$value) : undefined;
    const bezier = type === "cubicBezier" ? curve(token.$value) : undefined;
    if (time !== undefined) durations[token.name] = time;
    if (bezier !== undefined) easings[token.name] = bezier;
  }
  return { durations, easings };
}
