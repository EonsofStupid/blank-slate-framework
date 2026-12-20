// Draws an overlay at the end of the page, outside every clipping or stacking ancestor. On the
// server, and in the first render after hydration, it draws nothing, so both sides agree.
import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Portal({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? createPortal(children, document.body) : null;
}
