import { createGlobalState } from "@/adapters/state";
import { defineHook } from "@/core/contracts";

// Global state: whether the side panel is open stays the same on every developer screen.
const framePanel = createGlobalState({ open: true });

/** Whether the frame's side panel is open, and a way to open or close it. */
export const useFramePanel = defineHook({
  name: "useFramePanel",
  use: () => {
    const open = framePanel.use((state) => state.open);
    return { open, toggle: () => framePanel.set({ open: !framePanel.get().open }) };
  },
});
