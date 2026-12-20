// The button that opens an overlay. It carries the states its recipe selects on and the ARIA
// that ties it to what it opens.
import type { ReactNode, Ref } from "react";
import type { Resolved } from "../../resolver";
import { useTriggerStates } from "./keyboard";
import { paintLook } from "./look";

export function TriggerButton({
  look,
  buttonRef,
  layout,
  popup,
  open,
  controls,
  onPress,
  onKeyDown,
  labelledBy,
  children,
}: {
  look: Resolved;
  buttonRef?: Ref<HTMLButtonElement> | undefined;
  layout?: string | undefined;
  /** What it opens, as `aria-haspopup` names it. */
  popup: "dialog" | "menu" | "listbox";
  open: boolean;
  /** The id of what it opens; set only while that is in the page. */
  controls?: string | undefined;
  onPress: () => void;
  onKeyDown?: ((event: React.KeyboardEvent<HTMLButtonElement>) => void) | undefined;
  labelledBy?: string | undefined;
  children: ReactNode;
}) {
  const { attrs, handlers } = useTriggerStates();
  return (
    <button
      ref={buttonRef}
      type="button"
      {...paintLook(look)}
      {...attrs}
      {...handlers}
      className={layout}
      aria-haspopup={popup}
      aria-expanded={open}
      aria-controls={controls}
      aria-labelledby={labelledBy}
      onClick={onPress}
      onKeyDown={onKeyDown}
    >
      {children}
    </button>
  );
}

/** A plain action button inside an overlay, such as Close, Cancel or Confirm. */
export function ActionButton({
  look,
  buttonRef,
  onPress,
  children,
}: {
  look: Resolved;
  buttonRef?: Ref<HTMLButtonElement> | undefined;
  onPress: () => void;
  children: ReactNode;
}) {
  const { attrs, handlers } = useTriggerStates();
  return (
    <button
      ref={buttonRef}
      type="button"
      {...paintLook(look)}
      {...attrs}
      {...handlers}
      className="inline-flex items-center justify-center"
      onClick={onPress}
    >
      {children}
    </button>
  );
}
