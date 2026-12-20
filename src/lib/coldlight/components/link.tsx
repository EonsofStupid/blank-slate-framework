import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { LinkPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** Where the link goes: a path in this app or a full address. */
  href: "string > 0",
  /** `navigation` is a link in a list of screens; `inline` sits in running text. */
  "standing?": "'inline' | 'navigation'",
  /** True when the link points at the screen being shown. */
  "current?": "boolean",
});

/** A link. Inside the app it changes screen without reloading the page. */
export const linkUi = defineUi({
  name: "Link",
  props: Props,
  render: ({ children, href, standing = "inline", current }) => (
    <LinkPrimitive
      look={renderForge({ kind: "link", preset: standing })}
      layout={standing === "navigation" ? "block" : undefined}
      href={href}
      current={current}
    >
      {children}
    </LinkPrimitive>
  ),
  examples: [
    { children: "Read more", href: "/" },
    { children: "This screen", href: "/", standing: "navigation", current: true },
    { children: "Another screen", href: "/", standing: "navigation" },
  ],
});
export const Link = linkUi.Component;
