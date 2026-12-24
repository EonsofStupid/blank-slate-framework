// Focus: whether the element has it, whether it should be drawn as a ring (it came from a key,
// not a pointer), and whether focus is anywhere inside it.
import { type FocusEvent, useState } from "react";
import { isFocusVisible, useModality } from "../modality";

export interface FocusProps {
  onFocus: (event: FocusEvent<Element>) => void;
  onBlur: (event: FocusEvent<Element>) => void;
}

/**
 * Focus on the element itself. `isFocusVisible` follows the input: a key pressed while a
 * clicked element has focus turns the ring on.
 */
export function useFocus({ isDisabled = false }: { isDisabled?: boolean | undefined } = {}): {
  focusProps: FocusProps;
  isFocused: boolean;
  isFocusVisible: boolean;
} {
  const modality = useModality();
  const [isFocused, setFocused] = useState(false);
  return {
    isFocused: isFocused && !isDisabled,
    isFocusVisible: isFocused && !isDisabled && modality !== "pointer" && isFocusVisible(),
    focusProps: {
      onFocus: (event) => {
        if (event.target === event.currentTarget) setFocused(true);
      },
      onBlur: (event) => {
        if (event.target === event.currentTarget) setFocused(false);
      },
    },
  };
}

/** Focus anywhere inside the element, the element included. */
export function useFocusWithin(): {
  focusWithinProps: FocusProps;
  isFocusWithin: boolean;
  isFocusVisibleWithin: boolean;
} {
  const modality = useModality();
  const [within, setWithin] = useState(false);
  return {
    isFocusWithin: within,
    isFocusVisibleWithin: within && modality !== "pointer" && isFocusVisible(),
    focusWithinProps: {
      onFocus: () => setWithin(true),
      onBlur: (event) => {
        // Focus moving between two elements inside is not a loss of focus.
        const next = event.relatedTarget as Node | null;
        if (!next || !event.currentTarget.contains(next)) setWithin(false);
      },
    },
  };
}
