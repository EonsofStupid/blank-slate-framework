// The one way a ColdLight element gets an inline style: CSS variables whose names start with
// --cl-. Anything else is refused, so a color or a size can never be set on an element.
import type { CSSProperties } from "react";
import type { ClVars, Resolved } from "../../resolver";

export function clStyle(...sources: readonly (ClVars | undefined)[]): CSSProperties {
  const merged: Record<string, string> = {};
  for (const source of sources) {
    for (const [name, value] of Object.entries(source ?? {})) {
      if (!name.startsWith("--cl-"))
        throw new Error(`clStyle sets ColdLight variables only; "${name}" is not one.`);
      merged[name] = value;
    }
  }
  return merged as CSSProperties;
}

/** What the resolver returned, spread onto an element. */
export const paint = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});
