// The state data attributes the generated stylesheet selects on, and the one way to join the
// props several interaction hooks return. A recipe's `hovered` state selects `[data-hovered]`;
// this file is where those names are written, so a recipe keeps working whatever sets them.

/** The states an interaction can put an element in, by the name a recipe uses. */
export const STATE_ATTRIBUTES = {
  hovered: "data-hovered",
  pressed: "data-pressed",
  focused: "data-focused",
  focusVisible: "data-focus-visible",
  focusWithin: "data-focus-within",
  disabled: "data-disabled",
  selected: "data-selected",
  indeterminate: "data-indeterminate",
  expanded: "data-expanded",
  current: "data-current",
  invalid: "data-invalid",
  dragging: "data-dragging",
} as const;

export type InteractionState = Partial<Record<keyof typeof STATE_ATTRIBUTES, boolean | undefined>>;

/** The data attributes for the states that are on. A state that is off sets nothing. */
export function stateAttrs(state: InteractionState): Record<`data-${string}`, "true"> {
  const attrs: Record<`data-${string}`, "true"> = {};
  for (const [name, on] of Object.entries(state))
    if (on) attrs[STATE_ATTRIBUTES[name as keyof typeof STATE_ATTRIBUTES]] = "true";
  return attrs;
}

type Props = Record<string, unknown>;
const HANDLER = /^on[A-Z]/;

/**
 * Joins prop objects. Event handlers with the same name all run, in order; any other prop is
 * taken from the last object that sets it.
 */
export function mergeProps<T extends Props = Props>(
  ...sources: readonly (object | undefined)[]
): T {
  const merged: Props = {};
  for (const source of sources) {
    if (!source) continue;
    for (const [key, value] of Object.entries(source as Props)) {
      const before = merged[key];
      if (HANDLER.test(key) && typeof before === "function" && typeof value === "function") {
        merged[key] = (...args: unknown[]) => {
          before(...args);
          value(...args);
        };
      } else if (value !== undefined) merged[key] = value;
    }
  }
  return merged as T;
}
