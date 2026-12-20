// Primitives for the static catalog kinds: a value shown against a range, and a portrait.
// Behavior and accessibility only, written to the WAI-ARIA Authoring Practices; no look.
import { useId } from "react";
import type { ClVars, Resolved } from "../resolver";
import { clStyle } from "./style";

/**
 * A value against a range, as `progressbar` or `meter`. A visible label names it. A progress bar
 * with no value is busy for an unknown time: it then carries no value, as the pattern asks.
 * `amount` carries the filled share as a ColdLight variable the recipe reads.
 */
export function ValuePrimitive({
  role,
  look,
  labelLook,
  trackLook,
  fillLook,
  label,
  value,
  min,
  max,
  valueText,
  amount,
}: {
  role: "progressbar" | "meter";
  look: Resolved;
  labelLook: Resolved;
  trackLook: Resolved;
  fillLook: Resolved;
  label: string;
  value?: number | undefined;
  min: number;
  max: number;
  valueText?: string | undefined;
  amount: ClVars;
}) {
  const id = useId();
  const known = value !== undefined;
  // Both roles take a name and a range. The lint cannot read a role held in a variable, so
  // these are spread rather than written as attributes.
  const range = {
    "aria-labelledby": id,
    "aria-valuemin": min,
    "aria-valuemax": max,
    ...(known ? { "aria-valuenow": value } : { "aria-busy": true }),
    ...(known && valueText ? { "aria-valuetext": valueText } : {}),
  };
  return (
    <div {...look.dataAttrs} style={clStyle(look.cssVars, amount)} className="flex flex-col">
      <span {...labelLook.dataAttrs} id={id}>
        {label}
      </span>
      <div {...trackLook.dataAttrs} className="flex w-full" role={role} {...range}>
        <div {...fillLook.dataAttrs} />
      </div>
    </div>
  );
}

/** A picture of a person or a thing. The element around it carries the name, so it adds none. */
export function PortraitPrimitive({ look, src }: { look: Resolved; src: string }) {
  return <img {...look.dataAttrs} src={src} alt="" className="block h-full w-full" />;
}
