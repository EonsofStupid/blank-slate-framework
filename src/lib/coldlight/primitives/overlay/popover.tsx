// A popover: a non-modal dialog placed against the button that opens it. Focus moves in and Tab
// stays inside while it is open; Escape or a press outside closes it, and Escape returns focus to
// the button. Follows the WAI-ARIA Authoring Practices dialog pattern without aria-modal.
import { type ReactNode, useId, useRef } from "react";
import type { Resolved } from "../../resolver";
import { paintLook } from "./look";
import { useOpenState, useOverlay } from "./overlay";
import { Portal } from "./portal";
import { PLACED, type Side, usePosition } from "./position";
import { ActionButton, TriggerButton } from "./trigger";

export function PopoverPrimitive({
  look,
  titleLook,
  triggerLook,
  closeLook,
  trigger,
  title,
  closeLabel,
  side = "bottom",
  open: wanted,
  defaultOpen,
  onOpenChange,
  children,
}: {
  look: Resolved;
  titleLook: Resolved;
  triggerLook: Resolved;
  closeLook: Resolved;
  trigger: string;
  title: string;
  closeLabel: string;
  side?: Side | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  children?: ReactNode;
}) {
  const [open, setOpen] = useOpenState(wanted, defaultOpen, onOpenChange);
  const panel = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const overlay = useOverlay(panel, {
    open,
    contain: true,
    onDismiss: () => setOpen(false),
    inside: () => [triggerRef.current],
    returnFocus: () => triggerRef.current,
  });
  usePosition(triggerRef, panel, { active: overlay.mounted, side, align: "start", id });
  return (
    <>
      <TriggerButton
        look={triggerLook}
        buttonRef={triggerRef}
        layout="inline-flex items-center justify-center"
        popup="dialog"
        open={open}
        controls={overlay.mounted ? `${id}-popover` : undefined}
        onPress={() => setOpen(!open)}
      >
        {trigger}
      </TriggerButton>
      {overlay.mounted ? (
        <Portal>
          <div
            ref={panel}
            id={`${id}-popover`}
            role="dialog"
            aria-labelledby={`${id}-title`}
            tabIndex={-1}
            {...paintLook(look)}
            {...overlay.attrs}
            className={PLACED}
          >
            <h2 id={`${id}-title`} {...titleLook.dataAttrs}>
              {title}
            </h2>
            {children}
            <div className="flex justify-end">
              <ActionButton look={closeLook} onPress={() => setOpen(false)}>
                {closeLabel}
              </ActionButton>
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}
