// Draws an overlay at the end of the page, outside every clipping or stacking ancestor. On the
// server, and while the page hydrates, it draws nothing, so both sides agree; after that it draws
// in the same render, so an overlay's element exists when its effects run.
import { type ReactNode, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const never = () => () => {};

export function Portal({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return ready ? createPortal(children, document.body) : null;
}
