// Which kind of input the person used last: a key, a pointer, or neither (assistive technology
// or a script). Focus is drawn as a ring only when it did not come from a pointer, so a mouse
// click never leaves a ring behind and a Tab always shows one. One set of listeners serves the
// whole page; they are added while at least one component is listening.
import { useEffect, useState } from "react";

export type Modality = "keyboard" | "pointer" | "virtual";

let current: Modality | null = null;
const listeners = new Set<(modality: Modality) => void>();
let installed = 0;

const set = (modality: Modality) => {
  if (current === modality) return;
  current = modality;
  for (const listener of listeners) listener(modality);
};

// A key pressed with a command modifier is a shortcut, not a move through the page.
const isMoveKey = (event: KeyboardEvent) =>
  !(event.metaKey || event.ctrlKey || event.altKey) &&
  !["Control", "Shift", "Meta", "Alt"].includes(event.key);

const onKey = (event: KeyboardEvent) => {
  if (isMoveKey(event)) set("keyboard");
};
const onPointer = () => set("pointer");
// A click with no pointer before it comes from assistive technology or a script.
const onClick = (event: MouseEvent) => {
  if (event.detail === 0 && current !== "keyboard") set("virtual");
};

function install() {
  installed += 1;
  if (installed > 1 || typeof document === "undefined") return;
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("keyup", onKey, true);
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("mousedown", onPointer, true);
  document.addEventListener("touchstart", onPointer, { capture: true, passive: true });
  document.addEventListener("click", onClick, true);
}

function uninstall() {
  installed -= 1;
  if (installed > 0 || typeof document === "undefined") return;
  document.removeEventListener("keydown", onKey, true);
  document.removeEventListener("keyup", onKey, true);
  document.removeEventListener("pointerdown", onPointer, true);
  document.removeEventListener("mousedown", onPointer, true);
  document.removeEventListener("touchstart", onPointer, true);
  document.removeEventListener("click", onClick, true);
}

/** The input used last, or null before any. */
export const getModality = (): Modality | null => current;

/** Sets the modality by hand: for tests, and for a widget that moves focus itself. */
export const setModality = (modality: Modality) => set(modality);

/** Focus that arrives now should be drawn as a ring: it did not come from a pointer. */
export const isFocusVisible = () => current !== "pointer";

/** Tracks the modality while the calling component is mounted, and re-renders on a change. */
export function useModality(): Modality | null {
  const [modality, setLocal] = useState<Modality | null>(current);
  useEffect(() => {
    install();
    listeners.add(setLocal);
    setLocal(current);
    return () => {
      listeners.delete(setLocal);
      uninstall();
    };
  }, []);
  return modality;
}
