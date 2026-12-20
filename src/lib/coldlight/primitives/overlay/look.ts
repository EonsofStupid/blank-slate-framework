// What the resolver returned, spread onto an overlay element: its data attributes and its
// ColdLight variables. The same as `paint` in the primitives' index, kept here so the overlay
// files do not import their own index.
import type { Resolved } from "../../resolver";
import { clStyle } from "../style";

export const paintLook = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});
