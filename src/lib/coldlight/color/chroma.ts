/**
 * ColdLight chroma scale — colour as a derived scale.
 *
 * The same move `scale/type.json` makes for type. The operator authors a hue
 * (angle, maximum chroma, which lightness curve, which chroma curve) and the
 * build emits every step of the ramp. No colour value is typed by hand, so a
 * library of hundreds costs one line each, and publication prunes whatever a
 * composition never references.
 *
 * ONE MODULE, TWO CONSUMERS. The token build (RenderForge, handed this module by style-dictionary.config.mjs)
 * and the browser (the colour wheel) import this same file. A preview that ran
 * its own copy of the arithmetic could show a ramp the build would never emit,
 * and the operator would approve a colour that is not the one that ships. Node
 * runs it through its built-in type stripping, so the file uses erasable
 * TypeScript only: no enums, no namespaces, no parameter properties, and no
 * imports.
 *
 * Two things the arithmetic has to get right, both of which fail silently:
 *
 *   Gamut. OKLCH is larger than sRGB, so a plausible (L, C, H) can be
 *   unrepresentable and the browser clips it — usually by shifting hue. Every
 *   emitted step is fitted: chroma is reduced until the colour is inside sRGB,
 *   which preserves the hue and the lightness the curve asked for.
 *
 *   Contrast. A generated palette nobody looked at can ship illegible. The
 *   build measures it and fails, which is what makes generating in bulk safe.
 */

/** One OKLCH colour. L 0..1, C 0..~0.4, H in degrees. */
export interface Oklch {
  L: number;
  C: number;
  H: number;
}

/** Steps of every ramp. Fixed, so a hue is comparable to any other hue. */
export const STEPS = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 975] as const;
export type Step = (typeof STEPS)[number];

/**
 * Lightness per step, floored at 0.10 — below that OKLCH lightness stops being
 * perceptually distinguishable and every hue collapses to the same near-black.
 */
export const LIGHTNESS = {
  brand: [0.97, 0.95, 0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.42, 0.34, 0.26, 0.2, 0.14],
  neutral: [0.98, 0.96, 0.92, 0.85, 0.78, 0.7, 0.62, 0.54, 0.45, 0.36, 0.26, 0.18, 0.12],
  "high-contrast": [1.0, 0.97, 0.93, 0.86, 0.76, 0.64, 0.52, 0.42, 0.33, 0.25, 0.18, 0.13, 0.1],
} as const satisfies Record<string, readonly number[]>;
export type LightnessCurve = keyof typeof LIGHTNESS;

/** Chroma per step, as a fraction of the hue's maximum. */
export const CHROMA = {
  "linear-to-500": [0.12, 0.2, 0.35, 0.55, 0.78, 0.92, 1, 0.95, 0.85, 0.72, 0.55, 0.4, 0.28],
  flat: STEPS.map(() => 1),
} as const satisfies Record<string, readonly number[]>;
export type ChromaCurve = keyof typeof CHROMA;

/** One entry of `$chromaScale.hues` in tokens/scale/chroma.json. */
export interface HueSpec {
  hue: number;
  maxChroma: number;
  lightness?: LightnessCurve;
  chroma?: ChromaCurve;
}

export type Ramp = Record<Step, Oklch>;

const round = (n: number): number => Number.parseFloat(n.toFixed(4));

/** Index into a fixed-length table the caller already sized; never out of range. */
const at = <T>(list: readonly T[], i: number): T => {
  const v = list[i];
  if (v === undefined) throw new Error(`index ${i} out of range`);
  return v;
};

/** OKLCH -> linear sRGB. Björn Ottosson's matrices. */
export function oklchToLinearSrgb(L: number, C: number, H: number): [number, number, number] {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const EPS = 1e-4;
export const inSrgbGamut = (L: number, C: number, H: number): boolean =>
  oklchToLinearSrgb(L, C, H).every((v) => v >= -EPS && v <= 1 + EPS);

/**
 * The largest chroma at this lightness and hue that sRGB can actually show.
 *
 * Reducing chroma rather than clipping the channels is what keeps the hue: a
 * clipped out-of-gamut red drifts orange, and the drift is invisible in the
 * source because the source still says the hue you wrote.
 */
export function fitChroma(L: number, C: number, H: number): number {
  if (inSrgbGamut(L, C, H)) return C;
  let lo = 0;
  let hi = C;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inSrgbGamut(L, mid, H)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** WCAG 2.x relative luminance, from the same linear values the gamut fit uses. */
export function relativeLuminance(L: number, C: number, H: number): number {
  const [r, g, b] = oklchToLinearSrgb(L, C, H).map((v) => Math.min(1, Math.max(0, v))) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export type Triple = [number, number, number];

export function contrastRatio(a: Triple, b: Triple): number {
  const la = relativeLuminance(...a);
  const lb = relativeLuminance(...b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** One hue's full ramp, keyed by step. */
export function ramp({
  hue,
  maxChroma,
  lightness = "brand",
  chroma = "linear-to-500",
}: HueSpec): Ramp {
  const ls = LIGHTNESS[lightness];
  const cs = CHROMA[chroma];
  if (!ls) throw new Error(`unknown lightness curve: ${lightness}`);
  if (!cs) throw new Error(`unknown chroma curve: ${chroma}`);

  const out = {} as Ramp;
  for (const [i, step] of STEPS.entries()) {
    const L = at(ls, i);
    /*
     * Rounded DOWN, never to nearest. Rounding a fitted chroma up by half a
     * ten-thousandth puts it back outside sRGB, and the browser then clips —
     * which shifts the hue. The gamut fit has to survive its own serialisation.
     */
    const C = Math.floor(fitChroma(L, maxChroma * at(cs, i), hue) * 1e4) / 1e4;
    out[step] = { L: round(L), C, H: hue };
  }
  return out;
}

/** The `oklch(L C H)` literal the build writes and the browser paints. */
export const css = ({ L, C, H }: Oklch): string => `oklch(${L} ${C} ${C === 0 ? 0 : H})`;

/** A DTCG colour token, as Style Dictionary reads it. */
export interface ColorToken {
  $value: string;
  $type: "color";
}

/**
 * Expand a `$chromaScale` declaration into global colour tokens.
 *
 * Emits `color.<hue>.<step>` for every hue in the registry. Literals are legal
 * here and only here — the global tier is where values live; alias, palette and
 * component tiers reference and never restate.
 */
// biome-ignore lint/suspicious/noExplicitAny: a Style Dictionary token tree is untyped JSON
export function expandChromaScale(node: any): any {
  const spec = node.$chromaScale;
  if (!spec) return node;

  node.color ??= { $type: "color" };
  for (const [name, cfg] of Object.entries<HueSpec>(spec.hues ?? {})) {
    const group: Record<string, ColorToken> = {};
    for (const [step, value] of Object.entries(ramp(cfg))) {
      group[step] = { $value: css(value), $type: "color" };
    }
    node.color[name] = group;
  }

  delete node.$chromaScale;
  return node;
}

/**
 * The six bindings a palette owns, as a formula over one hue.
 *
 * A palette was never six decisions — it was one decision (which hue) and five
 * consequences. Writing it as a recipe makes that true in the source, so adding
 * a palette cannot get the consequences wrong.
 */
export const RECIPE = {
  "accent.base": 400,
  "accent.hover": 300,
  "accent.pressed": 500,
  "focus.color": 300,
  "glow.color": 400,
} as const satisfies Record<string, Step>;

/** Whichever end of the ramp is legible on the accent. */
export function onAccentStep(steps: Ramp): 25 | 975 {
  const accent = steps[RECIPE["accent.base"]];
  const light = contrastRatio([accent.L, accent.C, accent.H], [steps[25].L, steps[25].C, 0]);
  const dark = contrastRatio([accent.L, accent.C, accent.H], [steps[975].L, steps[975].C, 0]);
  return light >= dark ? 25 : 975;
}

/** Palette token tree for one generated hue, referencing that hue's globals. */
export function paletteFor(name: string, steps: Ramp) {
  const ref = (step: Step): ColorToken => ({ $value: `{color.${name}.${step}}`, $type: "color" });
  const tree: Record<"accent" | "text" | "focus" | "glow", Record<string, ColorToken>> = {
    accent: {},
    text: { "on-accent": ref(onAccentStep(steps)) },
    focus: {},
    glow: {},
  };
  for (const [path, step] of Object.entries(RECIPE)) {
    const [group, key] = path.split(".") as ["accent" | "focus" | "glow", string];
    tree[group][key] = ref(step);
  }
  return tree;
}

/** The AA threshold a generated palette must clear (rule RF200). */
export const AA = 4.5;

export interface ContrastFailure {
  name: string;
  ratio: number;
}

export function checkPaletteContrast(name: string, steps: Ramp): ContrastFailure | null {
  const accent = steps[RECIPE["accent.base"]];
  const on = steps[onAccentStep(steps)];
  const ratio = contrastRatio([accent.L, accent.C, accent.H], [on.L, on.C, on.H]);
  return ratio >= AA ? null : { name, ratio: round(ratio) };
}

/**
 * The GROUND ramp — the same hue, at a ceiling low enough to read as neutral.
 *
 * A ground is not a desaturated palette. It keeps its own steps, because the
 * ground the modes bind was never the 25..975 brand ramp: surfaces need a dense
 * cluster near the ends (base, raised, sunken sit within a few points of each
 * other) and text needs two figures in the middle. Reusing the brand steps
 * would either coarsen the surfaces or invent surface distinctions nobody asked
 * for.
 *
 * This is what makes light mode a TINT SELECTION rather than a fixed frost:
 * every registered hue emits a ground, so a soft teal or amber ground costs no
 * authoring and cannot drift from the hue it claims to be.
 */
export const GROUND_STEPS = [0, 50, 100, 200, 400, 600, 800, 900, 1000] as const;
export type GroundStep = (typeof GROUND_STEPS)[number];
export type GroundRamp = Record<GroundStep, Oklch>;

/** Lightness per ground step. Matches the frost ramp this replaced. */
export const GROUND_LIGHTNESS = [0.985, 0.97, 0.94, 0.88, 0.62, 0.44, 0.28, 0.18, 0.12] as const;

/** Chroma per ground step, as a fraction of the tint's ground ceiling. */
export const GROUND_CHROMA = [0.55, 0.64, 0.73, 0.82, 0.91, 1, 0.91, 0.73, 0.64] as const;

/**
 * The ground ceiling. Above roughly 0.03 a ground stops reading as a neutral
 * with a tint and starts reading as a coloured panel, which is a palette's job.
 */
export const GROUND_CEILING = 0.022;

/** One tint's ground ramp, keyed by ground step. */
export function groundRamp({
  hue,
  groundChroma = GROUND_CEILING,
}: {
  hue: number;
  groundChroma?: number;
}): GroundRamp {
  const out = {} as GroundRamp;
  for (const [i, step] of GROUND_STEPS.entries()) {
    const L = at(GROUND_LIGHTNESS, i);
    const C = Math.floor(fitChroma(L, groundChroma * at(GROUND_CHROMA, i), hue) * 1e4) / 1e4;
    out[step] = { L: round(L), C, H: hue };
  }
  return out;
}

/**
 * Ground contrast holds (rule RF200): a tint nobody looked at can ship illegible.
 *
 * Both grounds are measured, because a tint is available to light and dark
 * alike: muted text on the lightest surface, and muted text on the darkest.
 * Primary text clears by a wide margin whenever muted does, so muted is the
 * binding pair and the one worth failing the build over.
 */
export function checkGroundContrast(name: string, steps: GroundRamp): ContrastFailure | null {
  const pair = (a: GroundStep, b: GroundStep) =>
    contrastRatio([steps[a].L, steps[a].C, steps[a].H], [steps[b].L, steps[b].C, steps[b].H]);
  const light = pair(600, 0);
  const dark = pair(400, 1000);
  const worst = Math.min(light, dark);
  return worst >= AA ? null : { name, ratio: round(worst) };
}
