// The state adapter's kept state, whole chain: a choice is made, it is written to the browser,
// a fresh store on the next visit reads it back, and anything unreadable is ignored.
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { createGlobalState, type GlobalState } from "@/adapters/state";

interface Choice {
  mode: "full" | "icons";
}
const read = (kept: unknown): Choice | undefined => {
  const mode = (kept as { mode?: unknown } | null)?.mode;
  return mode === "full" || mode === "icons" ? { mode } : undefined;
};
/** Reads the state the way a component does, so a change redraws it. */
const Shown = ({ state }: { state: GlobalState<Choice> }) => (
  <p>{`mode: ${state.use((choice) => choice.mode)}`}</p>
);
const fresh = (key = "test-choice") => createGlobalState<Choice>({ mode: "full" }, { key, read });

describe("state adapter: global state kept in the browser", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts from the starting state and writes each change under its key", () => {
    const state = fresh();
    expect(state.get()).toEqual({ mode: "full" });
    expect(window.localStorage.getItem("test-choice")).toBeNull();
    state.set({ mode: "icons" });
    expect(JSON.parse(window.localStorage.getItem("test-choice") ?? "null")).toEqual({
      mode: "icons",
    });
  });

  it("comes back on the next visit, and redraws whoever reads it", () => {
    fresh().set({ mode: "icons" });
    const next = fresh();
    expect(next.get()).toEqual({ mode: "icons" });

    render(<Shown state={next} />);
    expect(screen.getByText("mode: icons")).toBeInTheDocument();
    act(() => next.set({ mode: "full" }));
    expect(screen.getByText("mode: full")).toBeInTheDocument();
  });

  it.each([
    ["text that is not JSON", "{not json"],
    ["a value the reader refuses", JSON.stringify({ mode: "sideways" })],
    ["nothing useful", "null"],
  ])("ignores %s and keeps the starting state", (_name, kept) => {
    window.localStorage.setItem("test-choice", kept);
    expect(fresh().get()).toEqual({ mode: "full" });
  });

  it("keeps two stores apart, and leaves a store with no key out of the browser", () => {
    fresh("first").set({ mode: "icons" });
    expect(fresh("second").get()).toEqual({ mode: "full" });
    const unkept = createGlobalState<Choice>({ mode: "full" });
    unkept.set({ mode: "icons" });
    expect(Object.keys(window.localStorage)).toEqual(["first"]);
  });
});
