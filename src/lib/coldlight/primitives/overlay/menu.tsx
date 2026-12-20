// A menu button and its menu, per the WAI-ARIA Authoring Practices "Menu Button" and "Menu"
// patterns. Enter, Space or Down Arrow on the button opens the menu on its first item; Up Arrow
// opens it on its last. In the menu, Down and Up move and wrap, Home and End jump, a typed
// character moves to the next item starting with it, Enter or Space activates and closes,
// Escape closes and returns focus to the button, and Tab closes and moves on. Disabled items can
// be focused but not activated. Submenus are not built.
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import type { Resolved } from "../../resolver";
import {
  createTypeahead,
  edgeIndex,
  focusElement,
  isTypeaheadKey,
  stepOverlayIndex,
} from "./keyboard";
import { paintLook } from "./look";
import { useOpenState, useOverlay } from "./overlay";
import { Portal } from "./portal";
import { PLACED, usePosition } from "./position";
import { TriggerButton } from "./trigger";

export interface MenuEntry {
  id: string;
  label: string;
  disabled?: boolean | undefined;
}

export function MenuPrimitive({
  look,
  itemLook,
  triggerLook,
  trigger,
  items,
  onAction,
  open: wanted,
  onOpenChange,
}: {
  look: Resolved;
  itemLook: Resolved;
  triggerLook: Resolved;
  trigger: string;
  items: readonly MenuEntry[];
  onAction: (id: string) => void;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}) {
  const [open, setOpen] = useOpenState(wanted, undefined, onOpenChange);
  const [active, setActive] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [typeahead] = useState(createTypeahead);
  const id = useId();
  const labels = items.map((item) => item.label);

  const overlay = useOverlay(menu, {
    open,
    closeOnBlur: true,
    onDismiss: () => setOpen(false),
    inside: () => [triggerRef.current],
    initialFocus: () => itemRefs.current[active],
    returnFocus: () => triggerRef.current,
  });
  usePosition(triggerRef, menu, { active: overlay.mounted, side: "bottom", align: "start", id });

  // Focus follows the active item while the menu is open.
  useEffect(() => {
    if (open && overlay.mounted) focusElement(itemRefs.current[active]);
  }, [open, overlay.mounted, active]);

  const openAt = (where: "first" | "last") => {
    setActive(Math.max(0, edgeIndex(where, items.length)));
    setOpen(true);
  };
  const activate = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    setOpen(false);
    focusElement(triggerRef.current);
    onAction(item.id);
  };

  const onTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openAt(event.key === "ArrowDown" ? "first" : "last");
    }
  };

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = (index: number) => {
      event.preventDefault();
      if (index >= 0) setActive(index);
    };
    switch (event.key) {
      case "ArrowDown":
        return move(stepOverlayIndex(active, 1, items.length, true));
      case "ArrowUp":
        return move(stepOverlayIndex(active, -1, items.length, true));
      case "Home":
      case "PageUp":
        return move(edgeIndex("first", items.length));
      case "End":
      case "PageDown":
        return move(edgeIndex("last", items.length));
      case "Enter":
      case " ":
        event.preventDefault();
        return activate(active);
      case "Tab":
        // Focus goes back to the button first, so Tab's own move starts from there.
        setOpen(false);
        focusElement(triggerRef.current);
        return;
      default:
        if (isTypeaheadKey(event)) move(typeahead(event.key, labels, active));
    }
  };

  return (
    <>
      <TriggerButton
        look={triggerLook}
        buttonRef={triggerRef}
        layout="inline-flex items-center justify-center gap-inline-snug"
        popup="menu"
        open={open}
        controls={overlay.mounted ? `${id}-menu` : undefined}
        onPress={() => (open ? setOpen(false) : openAt("first"))}
        onKeyDown={onTriggerKey}
      >
        <span id={`${id}-label`}>{trigger}</span>
        <span aria-hidden="true">▾</span>
      </TriggerButton>
      {overlay.mounted ? (
        <Portal>
          <div
            ref={menu}
            id={`${id}-menu`}
            role="menu"
            aria-labelledby={`${id}-label`}
            tabIndex={-1}
            {...paintLook(look)}
            {...overlay.attrs}
            className={PLACED}
          >
            {items.map((item, index) => (
              <div
                key={item.id}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                role="menuitem"
                tabIndex={-1}
                aria-disabled={item.disabled || undefined}
                {...itemLook.dataAttrs}
                {...(index === active ? { "data-focused": "true" } : {})}
                {...(item.disabled ? { "data-disabled": "true" } : {})}
                onPointerMove={() => {
                  if (index !== active) setActive(index);
                }}
                onClick={() => activate(index)}
                onKeyDown={onMenuKey}
              >
                {item.label}
              </div>
            ))}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
