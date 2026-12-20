// Motion that CSS cannot play: a spring in and out, and a move to a new place in the layout.
// Every time, bounce and look is read from the generated tokens and handed to ColdLight's own
// motion engine (../motion), so this file holds names only. Reduced motion is the engine's job;
// the time it falls back to is the reduced-motion token.
import type { ReactNode } from "react";
import { DURATIONS, NUMBERS } from "../generated/numbers";
import {
  LayoutItem,
  LayoutScope,
  type PresenceLook,
  SpringPresence,
  type SpringTiming,
} from "../motion";
import type { Resolved } from "../resolver";

/** The spring an element enters and leaves with. */
export const PRESENCE_SPRING: SpringTiming = {
  seconds: DURATIONS["cl-motion-spring-duration"],
  bounce: NUMBERS["cl-motion-spring-bounce"],
};

/** The spring an element moves to its new place with. */
export const LAYOUT_SPRING: SpringTiming = {
  seconds: DURATIONS["cl-motion-layout-duration"],
  bounce: NUMBERS["cl-motion-layout-bounce"],
};

/** How long anything takes when the person has asked for less motion. */
export const REDUCED_SECONDS = DURATIONS["cl-motion-reduced-duration"];

export const HIDDEN: PresenceLook = {
  opacity: NUMBERS["cl-motion-hidden-strength"],
  scale: NUMBERS["cl-motion-hidden-scale"],
};

export const SHOWN: PresenceLook = {
  opacity: NUMBERS["cl-motion-shown-strength"],
  scale: NUMBERS["cl-motion-shown-strength"],
};

/** Springs its child in while `show` is true, and out when it turns false. */
export function PresencePrimitive({
  show,
  look,
  layout,
  children,
}: {
  show: boolean;
  look?: Resolved | undefined;
  layout?: string | undefined;
  children: ReactNode;
}) {
  return (
    <SpringPresence
      show={show}
      timing={PRESENCE_SPRING}
      reducedSeconds={REDUCED_SECONDS}
      hidden={HIDDEN}
      shown={SHOWN}
      attrs={look?.dataAttrs}
      className={layout}
    >
      {children}
    </SpringPresence>
  );
}

/** Ties the moves of the items inside together. `id` names the group. */
export function LayoutScopePrimitive({ id, children }: { id: string; children: ReactNode }) {
  return <LayoutScope id={id}>{children}</LayoutScope>;
}

/** Glides to its new place when the layout moves it. */
export function LayoutItemPrimitive({
  look,
  layout,
  children,
}: {
  look?: Resolved | undefined;
  layout?: string | undefined;
  children: ReactNode;
}) {
  return (
    <LayoutItem
      timing={LAYOUT_SPRING}
      reducedSeconds={REDUCED_SECONDS}
      attrs={look?.dataAttrs}
      className={layout}
    >
      {children}
    </LayoutItem>
  );
}
