// A plain element with a resolved look. Behavior and accessibility only; it paints nothing.
import type { ReactNode } from "react";
import type { ClVars, Resolved } from "../../resolver";
import { clStyle } from "../style";

type Tag =
  | "div"
  | "section"
  | "main"
  | "header"
  | "nav"
  | "aside"
  | "footer"
  | "article"
  | "p"
  | "span"
  | "h1"
  | "h2"
  | "h3"
  | "pre"
  | "ul"
  | "li";

/** A plain element with a resolved look. */
export function Box({
  as: Element = "div",
  look,
  vars,
  layout,
  label,
  title,
  children,
}: {
  as?: Tag;
  look: Resolved;
  /** Values computed at run time, as ColdLight variables. */
  vars?: ClVars | undefined;
  layout?: string | undefined;
  label?: string | undefined;
  title?: string | undefined;
  children?: ReactNode;
}) {
  return (
    <Element
      {...look.dataAttrs}
      style={clStyle(look.cssVars, vars)}
      className={layout}
      aria-label={label}
      title={title}
    >
      {children}
    </Element>
  );
}
