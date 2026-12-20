// A value that is either held by the caller (controlled) or by the widget itself
// (uncontrolled, from a starting value). Either way the widget reports every change.
import { useRef, useState } from "react";

export function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange: ((next: T) => void) | undefined,
): [T, (next: T) => void] {
  const [own, setOwn] = useState<T>(initial);
  // Whether the caller holds the value is fixed at the first render, as a native input's is.
  const controlled = useRef(value !== undefined).current;
  const current = controlled && value !== undefined ? value : own;
  const set = (next: T) => {
    if (!controlled) setOwn(next);
    if (!Object.is(next, current)) onChange?.(next);
  };
  return [current, set];
}
