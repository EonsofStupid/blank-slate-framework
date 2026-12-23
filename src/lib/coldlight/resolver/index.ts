// RenderForge, runtime side. A kind, a preset and a state go in; the data attributes the
// generated stylesheet selects on, and the CSS variables to set, come out. Pure: no DOM, no
// hooks, nothing from React. Every name is checked against what the token build wrote.
import type { AxesOf, PartOf, PresetOf, StateOf } from "../generated/kinds";
import { type Kind, RECIPES } from "../generated/recipes";
import { SECTION_STYLE_ATTRIBUTE, SECTION_STYLES } from "../generated/section-styles";
import type { TokenName } from "../generated/token-names";

export type { Kind };
export type ClVars = Record<`--cl-${string}`, string>;
export type DataAttrs = Record<`data-${string}`, string>;

interface Shape {
  parts: readonly string[];
  axes: Readonly<Record<string, readonly string[]>>;
  presets: Readonly<Record<string, Readonly<Record<string, string>>>>;
  states: readonly string[];
  fallbacks: Readonly<Record<string, string>>;
}
const SHAPES: Readonly<Record<string, Shape>> = RECIPES;

export class ResolveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResolveError";
  }
}

/** A set of named choices. A kind that declares none takes none: an empty object, never a stray name. */
type Choices<T> = [keyof T] extends [never] ? Readonly<Record<string, never>> : T;

/** What may be asked of one kind. Every name is checked against the kind's recipe as a type. */
export interface ResolveInput<K extends Kind = Kind> {
  kind: K;
  /** A part of the kind. Left out, the element is the kind's root. */
  part?: PartOf<K> | undefined;
  /** A named set of variant choices from the recipe. */
  preset?: PresetOf<K> | undefined;
  /** Variant choices by axis; these win over the preset. */
  variants?:
    | Choices<{ readonly [Axis in keyof AxesOf<K>]?: AxesOf<K>[Axis] | undefined }>
    | undefined;
  /** States the element is in that the browser or a library does not mark itself. */
  state?: Choices<{ readonly [State in StateOf<K>]?: boolean | undefined }> | undefined;
  /** Points one of the kind's bindable tokens at another token, for this element only. */
  bind?: Partial<Record<TokenName, TokenName>> | undefined;
  /** A section style this element starts: everything drawn inside it takes the style. */
  sectionStyle?: string | undefined;
}

export interface Resolved {
  kind: Kind;
  dataAttrs: DataAttrs;
  cssVars: ClVars;
}

const list = (names: readonly string[]) => (names.length > 0 ? names.join(", ") : "none");

/** The same checks at run time, for a name that only arrives as text. */
interface LooseInput {
  kind: string;
  part?: string | undefined;
  preset?: string | undefined;
  variants?: Readonly<Record<string, string | undefined>> | undefined;
  state?: Readonly<Record<string, boolean | undefined>> | undefined;
  bind?: Partial<Record<TokenName, TokenName>> | undefined;
  sectionStyle?: string | undefined;
}

export function renderForge<K extends Kind>(request: ResolveInput<K>): Resolved {
  // The typed request is narrower than the text the checks below read; they re-check every name.
  const input = request as unknown as LooseInput;
  const shape = SHAPES[input.kind];
  if (!shape)
    throw new ResolveError(
      `Unknown kind "${input.kind}". Valid kinds: ${list(Object.keys(SHAPES))}.`,
    );
  const fail = (what: string, name: string, valid: readonly string[]): never => {
    throw new ResolveError(
      `Unknown ${what} "${name}" for ${input.kind}. Valid names: ${list(valid)}.`,
    );
  };

  const dataAttrs: DataAttrs = { "data-cl-component": input.kind };
  if (input.part !== undefined && input.part !== "root") {
    if (!shape.parts.includes(input.part)) fail("part", input.part, shape.parts);
    dataAttrs["data-cl-part"] = input.part;
  }

  const preset = input.preset === undefined ? {} : shape.presets[input.preset];
  if (!preset) fail("preset", input.preset ?? "", Object.keys(shape.presets));
  // A choice left undefined does not undo the preset's.
  const chosen = Object.entries(input.variants ?? {}).filter(([, value]) => value !== undefined);
  for (const [axis, value] of Object.entries({ ...preset, ...Object.fromEntries(chosen) })) {
    if (value === undefined) continue;
    const values = shape.axes[axis];
    if (!values) fail("variant", axis, Object.keys(shape.axes));
    else if (!values.includes(value)) fail(`${axis} value`, value, values);
    dataAttrs[`data-${axis}`] = value;
  }

  for (const [state, on] of Object.entries(input.state ?? {})) {
    if (!shape.states.includes(state)) fail("state", state, shape.states);
    if (on) dataAttrs[`data-${state}`] = "true";
  }

  if (input.sectionStyle !== undefined) {
    const styles: readonly string[] = SECTION_STYLES;
    if (!styles.includes(input.sectionStyle)) fail("section style", input.sectionStyle, styles);
    dataAttrs[SECTION_STYLE_ATTRIBUTE] = input.sectionStyle;
  }

  const cssVars: ClVars = {};
  for (const [target, source] of Object.entries(input.bind ?? {})) {
    const fallback = shape.fallbacks[target];
    if (!fallback) fail("bindable token", target, Object.keys(shape.fallbacks));
    cssVars[`--${target as `cl-${string}`}`] = `var(--${source}, var(--${fallback}))`;
  }

  return { kind: request.kind, dataAttrs, cssVars };
}
