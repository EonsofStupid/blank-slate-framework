// A select: a button that shows the chosen option and opens a list box of options in a popover.
// Written to match what React Aria's Select did here, key for key: Down Arrow, Up Arrow, Enter
// and Space on the button open the list on the chosen option (Down and Up on the first or last
// when none is chosen); a character typed on the closed button chooses the next option starting
// with it. In the list, Down and Up move without wrapping, Home, End, Page Up and Page Down jump
// to the ends, typing moves to a match, Enter or Space chooses and closes, Escape closes, and
// Tab closes and moves on. Focus returns to the button. WAI-ARIA Authoring Practices: Listbox.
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
import { useOverlay } from "./overlay";
import { Portal } from "./portal";
import { PLACED_WIDE, usePosition } from "./position";
import { TriggerButton } from "./trigger";

export interface Option {
  id: string;
  label: string;
}

export function SelectPrimitive({
  look,
  labelLook,
  controlLook,
  popoverLook,
  itemLook,
  layout,
  label,
  options,
  selected,
  onSelect,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  popoverLook: Resolved;
  itemLook: Resolved;
  layout: string;
  label: string;
  options: readonly Option[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const chosen = options.findIndex((option) => option.id === selected);
  const [active, setActive] = useState(Math.max(0, chosen));
  const popover = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [typeahead] = useState(createTypeahead);
  const id = useId();
  const labels = options.map((option) => option.label);

  const overlay = useOverlay(popover, {
    open,
    closeOnBlur: true,
    onDismiss: () => setOpen(false),
    inside: () => [triggerRef.current],
    initialFocus: () => optionRefs.current[active],
    returnFocus: () => triggerRef.current,
  });
  usePosition(triggerRef, popover, {
    active: overlay.mounted,
    side: "bottom",
    align: "start",
    id,
    matchWidth: true,
  });

  useEffect(() => {
    if (open && overlay.mounted) focusElement(optionRefs.current[active]);
  }, [open, overlay.mounted, active]);

  const openAt = (where: "chosen" | "first" | "last") => {
    setActive(
      where === "chosen" && chosen >= 0
        ? chosen
        : Math.max(0, edgeIndex(where === "last" ? "last" : "first", options.length)),
    );
    setOpen(true);
  };
  const choose = (index: number) => {
    const option = options[index];
    setOpen(false);
    focusElement(triggerRef.current);
    if (option) onSelect(option.id);
  };

  const onTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openAt(chosen >= 0 ? "chosen" : event.key === "ArrowDown" ? "first" : "last");
    } else if (isTypeaheadKey(event) && event.key !== " ") {
      const match = typeahead(event.key, labels, chosen);
      const option = options[match];
      if (option) onSelect(option.id);
    }
  };

  const onListKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = (index: number) => {
      event.preventDefault();
      if (index >= 0) setActive(index);
    };
    switch (event.key) {
      case "ArrowDown":
        return move(stepOverlayIndex(active, 1, options.length, false));
      case "ArrowUp":
        return move(stepOverlayIndex(active, -1, options.length, false));
      case "Home":
      case "PageUp":
        return move(edgeIndex("first", options.length));
      case "End":
      case "PageDown":
        return move(edgeIndex("last", options.length));
      case "Enter":
      case " ":
        event.preventDefault();
        return choose(active);
      case "Tab":
        setOpen(false);
        focusElement(triggerRef.current);
        return;
      default:
        if (isTypeaheadKey(event)) move(typeahead(event.key, labels, active));
    }
  };

  const chosenLabel = options[chosen]?.label ?? "";
  return (
    <div {...paintLook(look)} className={layout}>
      <span id={`${id}-label`} {...labelLook.dataAttrs}>
        {label}
      </span>
      <TriggerButton
        look={controlLook}
        buttonRef={triggerRef}
        layout="flex w-full items-center justify-between"
        popup="listbox"
        open={open}
        controls={overlay.mounted ? `${id}-list` : undefined}
        labelledBy={`${id}-value ${id}-label`}
        onPress={() => (open ? setOpen(false) : openAt("chosen"))}
        onKeyDown={onTriggerKey}
      >
        <span id={`${id}-value`}>{chosenLabel}</span>
        <span aria-hidden="true">▾</span>
      </TriggerButton>
      {overlay.mounted ? (
        <Portal>
          <div
            ref={popover}
            {...paintLook(popoverLook)}
            {...overlay.attrs}
            className={`${PLACED_WIDE} overflow-auto`}
          >
            <div
              id={`${id}-list`}
              role="listbox"
              aria-labelledby={`${id}-label`}
              tabIndex={-1}
              className="flex flex-col outline-hidden"
            >
              {options.map((option, index) => (
                <div
                  key={option.id}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  id={`${id}-option-${index}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={index === chosen}
                  {...paintLook(itemLook)}
                  {...(index === active ? { "data-focused": "true" } : {})}
                  {...(index === chosen ? { "data-selected": "true" } : {})}
                  onPointerMove={() => {
                    if (index !== active) setActive(index);
                  }}
                  onClick={() => choose(index)}
                  onKeyDown={onListKey}
                >
                  {option.label}
                </div>
              ))}
            </div>
          </div>
        </Portal>
      ) : null}
    </div>
  );
}
