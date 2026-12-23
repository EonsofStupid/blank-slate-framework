import type { ReactNode } from "react";
import { AriaLink, AriaRouterProvider } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";

/** Tells every link inside how to move between screens without reloading the page. */
export function NavigationProvider({
  navigate,
  children,
}: {
  navigate: (href: string) => void;
  children: ReactNode;
}) {
  return <AriaRouterProvider navigate={navigate}>{children}</AriaRouterProvider>;
}

/** A link to another screen or another site. `current` marks the screen being shown. */
export function LinkPrimitive({
  look,
  layout,
  href,
  current,
  children,
}: {
  look: Resolved;
  layout?: string | undefined;
  href: string;
  current?: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <AriaLink
      {...paint(look)}
      {...(layout ? { className: layout } : {})}
      href={href}
      {...(current ? { "aria-current": "page" as const } : {})}
    >
      {children}
    </AriaLink>
  );
}
