// What a person chose for the app frame: whether the rail shows labels or marks only, and
// whether the right panel is open. One choice for every screen, kept in the browser.
import { type } from "arktype";
import { createGlobalState } from "@/adapters/state";

export const FrameState = type({
  railMode: "'full' | 'icons'",
  panelOpen: "boolean",
});
export type FrameState = typeof FrameState.infer;

const frame = createGlobalState<FrameState>(
  { railMode: "full", panelOpen: true },
  {
    key: "cl-frame",
    read: (kept) => {
      const state = FrameState(kept);
      return state instanceof type.errors ? undefined : state;
    },
  },
);

/** The frame's state and the two ways to change it, shaped as the props `Frame` takes. */
export function useFrameState() {
  return {
    railMode: frame.use((state) => state.railMode),
    panelOpen: frame.use((state) => state.panelOpen),
    onRailModeChange: (railMode: FrameState["railMode"]) => frame.set({ railMode }),
    onPanelOpenChange: (panelOpen: boolean) => frame.set({ panelOpen }),
  };
}

/** Puts the frame back to how it starts. For tests. */
export const resetFrameState = () => frame.set({ railMode: "full", panelOpen: true });
