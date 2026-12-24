// Roving tabindex for a composite widget: one item of the set is in the Tab order, the arrow
// keys move focus among the rest, Home and End jump to the ends. Disabled items are skipped.
// The widget decides what moving means: radios and automatic tabs also select the item.
import { type KeyboardEvent, useRef, useState } from "react";
import { arrowKeys, isRightToLeft, type KeyMap, type Orientation, onKeys } from "../keyboard";

export interface RovingItem {
  id: string;
  disabled?: boolean | undefined;
}

export interface RovingOptions {
  items: readonly RovingItem[];
  /** The item that takes the Tab stop when focus is outside: the checked or selected one. */
  active?: string | undefined;
  orientation?: Orientation | "both" | undefined;
  /** Past the last item comes the first again. */
  loop?: boolean | undefined;
  /** Every item stays in the Tab order; only the arrows are added (an accordion's headers). */
  keepTabOrder?: boolean | undefined;
  /** Called after focus moves to an item by a key. */
  onMove?: ((id: string) => void) | undefined;
  /** Keys beyond the arrows, Home and End, handled on every item. */
  extraKeys?: ((id: string) => KeyMap) | undefined;
}

export interface RovingItemProps {
  tabIndex: number;
  ref: (element: HTMLElement | null) => void;
  onKeyDown: (event: KeyboardEvent<Element>) => void;
  onFocus: () => void;
}

/** The index `step` places from `from` among the enabled items, or `from` when there is none. */
export function stepIndex(
  items: readonly RovingItem[],
  from: number,
  step: 1 | -1,
  loop: boolean,
): number {
  const count = items.length;
  for (let moved = 1; moved <= count; moved++) {
    let index = from + step * moved;
    if (loop) index = (index + count) % count;
    else if (index < 0 || index >= count) return from;
    if (!items[index]?.disabled) return index;
  }
  return from;
}

export function useRovingFocus(options: RovingOptions): {
  itemProps: (id: string) => RovingItemProps;
  focus: (id: string) => void;
} {
  const elements = useRef(new Map<string, HTMLElement>());
  const [focused, setFocused] = useState<string | undefined>(undefined);
  const { items, orientation = "horizontal", loop = true } = options;
  const enabled = items.filter((item) => !item.disabled);
  const usable = (id: string | undefined) => enabled.some((item) => item.id === id);
  // The Tab stop: the item last focused, else the active one, else the first enabled item.
  const stop = usable(focused) ? focused : usable(options.active) ? options.active : enabled[0]?.id;

  const focus = (id: string) => elements.current.get(id)?.focus();
  const moveTo = (index: number) => {
    const target = items[index];
    if (!target || target.disabled) return;
    focus(target.id);
    setFocused(target.id);
    options.onMove?.(target.id);
  };

  return {
    focus,
    itemProps: (id) => {
      const index = items.findIndex((item) => item.id === id);
      const element = elements.current.get(id) ?? null;
      const { forward, back } = arrowKeys(orientation, isRightToLeft(element));
      const map: Record<string, () => void> = {
        Home: () => moveTo(stepIndex(items, -1, 1, false)),
        End: () => moveTo(stepIndex(items, items.length, -1, false)),
      };
      for (const key of forward) map[key] = () => moveTo(stepIndex(items, index, 1, loop));
      for (const key of back) map[key] = () => moveTo(stepIndex(items, index, -1, loop));
      return {
        tabIndex: options.keepTabOrder ? 0 : id === stop ? 0 : -1,
        ref: (node) => {
          if (node) elements.current.set(id, node);
          else elements.current.delete(id);
        },
        onKeyDown: onKeys({ ...options.extraKeys?.(id), ...map }),
        onFocus: () => setFocused(id),
      };
    },
  };
}
