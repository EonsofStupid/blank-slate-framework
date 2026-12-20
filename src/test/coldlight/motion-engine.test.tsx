// ColdLight's own motion engine: the spring against known values, presence keeping a leaving
// element until its exit has played, FLIP playing from the old box to the new one, and reduced
// motion giving the result at once. jsdom has no Web Animations API and no layout, so both are
// stubbed here with a controllable animation and boxes taken from each item's place in its list.
import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  applyInversion,
  frames,
  invertBox,
  isMounted,
  LayoutItem,
  LayoutScope,
  linearCurve,
  nextPresence,
  type PresenceState,
  presenceMotion,
  REST,
  SpringPresence,
  sampleSpring,
  springCurve,
  springOvershoot,
  springProgress,
  springRemainder,
  springSettle,
  springShape,
} from "@/lib/coldlight/motion";
import { flipMotion } from "@/lib/coldlight/motion/flip";
import { HIDDEN, LAYOUT_SPRING, PRESENCE_SPRING, SHOWN } from "@/lib/coldlight/primitives";

const transformOf = (frame: Keyframe) => (frame as { transform?: string }).transform;
const finely = (timing: { seconds: number; bounce: number }) => sampleSpring(timing, 4000).points;

describe("motion engine: the spring", () => {
  it("reads duration and bounce the way the tokens mean them", () => {
    const shape = springShape({ seconds: 0.32, bounce: 0.2 });
    expect(shape.omega).toBeCloseTo((2 * Math.PI) / (0.32 * 1.2), 10);
    expect(shape.zeta).toBeCloseTo(0.8, 10);
    // Bounce 1 still comes to rest.
    expect(springShape({ seconds: 0.32, bounce: 1 }).zeta).toBeGreaterThan(0);
  });

  it("matches the closed form at known points", () => {
    // No bounce is critical: what is left is e^(-wt)(1 + wt); at wt = 1 that is 2/e.
    const critical = springShape({ seconds: 0.2, bounce: 0 });
    expect(springRemainder(critical, 1 / critical.omega)).toBeCloseTo(2 / Math.E, 10);
    const bouncy = springShape({ seconds: 0.32, bounce: 0.4 });
    const swing = bouncy.omega * Math.sqrt(1 - bouncy.zeta ** 2);
    // Half a swing in, the spring is at its peak: past the target by the overshoot.
    expect(springProgress(bouncy, Math.PI / swing)).toBeCloseTo(
      1 + springOvershoot({ seconds: 0.32, bounce: 0.4 }),
      10,
    );
    expect(springProgress(bouncy, 0)).toBe(0);
  });

  it.each([0, 0.2, 0.4, 0.8])("settles within rest and stays there (bounce %s)", (bounce) => {
    const timing = { seconds: 0.32, bounce };
    const shape = springShape(timing);
    const settle = springSettle(timing);
    expect(settle).toBeGreaterThan(0);
    for (let step = 0; step <= 400; step += 1) {
      const t = settle + (settle * 3 * step) / 400;
      expect(Math.abs(springRemainder(shape, t))).toBeLessThanOrEqual(REST + 1e-12);
    }
    const points = sampleSpring(timing).points;
    expect(points[0]).toBe(0);
    expect(points.at(-1)).toBe(1);
  });

  it("overshoots by what its bounce says, and more bounce overshoots more", () => {
    for (const bounce of [0.2, 0.4]) {
      const zeta = 1 - bounce;
      const expected = Math.exp((-zeta * Math.PI) / Math.sqrt(1 - zeta ** 2));
      expect(springOvershoot({ seconds: 0.32, bounce })).toBeCloseTo(expected, 12);
      const peak = Math.max(...finely({ seconds: 0.32, bounce }));
      expect(peak - 1).toBeCloseTo(expected, 4);
    }
    expect(springOvershoot({ seconds: 0.32, bounce: 0.2 })).toBeCloseTo(0.01516, 4);
    expect(springOvershoot({ seconds: 0.32, bounce: 0.4 })).toBeCloseTo(0.09478, 4);
  });

  it("never overshoots with zero bounce, and only moves forward", () => {
    expect(springOvershoot(LAYOUT_SPRING)).toBe(0);
    const points = finely({ seconds: 0.2, bounce: 0 });
    for (let index = 1; index < points.length; index += 1) {
      expect(points[index]).toBeLessThanOrEqual(1);
      expect(points[index]).toBeGreaterThanOrEqual(points[index - 1] ?? 0);
    }
  });

  it("writes a CSS linear() curve from the samples", () => {
    expect(linearCurve([0, 0.51234567, 1])).toBe("linear(0, 0.5123, 1)");
    const { seconds, curve } = springCurve(PRESENCE_SPRING);
    expect(seconds).toBeGreaterThan(PRESENCE_SPRING.seconds);
    expect(curve).toMatch(/^linear\(0, .+, 1\)$/);
  });
});

describe("motion engine: presence and FLIP maths", () => {
  it("keeps an element mounted until its exit has finished", () => {
    let state: PresenceState = "present";
    state = nextPresence(state, "hide");
    expect(state).toBe("exiting");
    expect(isMounted(state)).toBe(true);
    state = nextPresence(state, "show");
    expect(state).toBe("entering");
    state = nextPresence(nextPresence(state, "hide"), "finished");
    expect(state).toBe("absent");
    expect(isMounted(state)).toBe(false);
  });

  it("inverts the new box back onto the old one, and plays home to no transform", () => {
    const first = { x: 10, y: 20, width: 100, height: 40 };
    const last = { x: 30, y: 220, width: 200, height: 40 };
    const inversion = invertBox(first, last);
    expect(applyInversion(inversion, last)).toEqual(first);
    const motion = flipMotion(first, last);
    expect(transformOf(motion(0))).toBe("translate(-20px, -200px) scale(0.5, 1)");
    expect(transformOf(motion(1))).toBe("translate(0px, 0px) scale(1, 1)");
  });

  it("plays a spring as linear() where it can, and as sampled keyframes where it cannot", () => {
    const motion = presenceMotion(HIDDEN, SHOWN);
    const plan = { kind: "spring" as const, timing: PRESENCE_SPRING };
    const curved = frames(motion, plan, true);
    expect(curved?.keyframes).toHaveLength(2);
    expect(String(curved?.options.easing)).toMatch(/^linear\(/);
    const sampled = frames(motion, plan, false);
    expect(sampled?.keyframes.length).toBeGreaterThan(2);
    expect(sampled?.keyframes.at(-1)).toMatchObject({ offset: 1, opacity: SHOWN.opacity });
  });

  it("under reduced motion moves nothing, and at zero time plays nothing", () => {
    const motion = presenceMotion(HIDDEN, SHOWN);
    expect(frames(motion, { kind: "reduced", seconds: 0 }, true)).toBeUndefined();
    const faded = frames(motion, { kind: "reduced", seconds: 0.1 }, true);
    for (const frame of faded?.keyframes ?? []) expect(frame).not.toHaveProperty("transform");
  });
});

// A stand-in for the Web Animations API: records each call and finishes only when told to.
interface Call {
  element: Element;
  keyframes: Keyframe[];
  finish: () => void;
}
let calls: Call[] = [];
let reduced = false;

beforeEach(() => {
  calls = [];
  reduced = false;
  Element.prototype.animate = function animate(keyframes) {
    let finish = () => {};
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    calls.push({ element: this, keyframes: keyframes as Keyframe[], finish });
    return { finished, cancel: () => {} } as unknown as Animation;
  };
  vi.stubGlobal("CSS", { supports: () => true });
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  delete (Element.prototype as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
});

const presence = (show: boolean) => (
  <SpringPresence
    show={show}
    timing={PRESENCE_SPRING}
    reducedSeconds={0}
    hidden={HIDDEN}
    shown={SHOWN}
  >
    <p>Here</p>
  </SpringPresence>
);

describe("motion engine: presence in React", () => {
  it("does not play an entry for a child present on first render", () => {
    render(presence(true));
    expect(calls).toHaveLength(0);
  });

  it("keeps the leaving child in the page until its exit finishes, then removes it", async () => {
    const { rerender } = render(presence(true));
    rerender(presence(false));
    expect(calls).toHaveLength(1);
    expect(calls[0]?.keyframes.at(-1)).toMatchObject({ opacity: HIDDEN.opacity });
    // The exit is still playing: the child is still there.
    await act(async () => {});
    expect(screen.getByText("Here")).toBeInTheDocument();
    await act(async () => calls[0]?.finish());
    await waitFor(() => expect(screen.queryByText("Here")).toBeNull());
  });

  it("enters with a spring from the hidden look when shown again", async () => {
    const { rerender } = render(presence(false));
    expect(screen.queryByText("Here")).toBeNull();
    rerender(presence(true));
    expect(screen.getByText("Here")).toBeInTheDocument();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.keyframes[0]).toMatchObject({ opacity: HIDDEN.opacity });
  });

  it("under reduced motion plays nothing and removes the child at once", async () => {
    reduced = true;
    const { rerender } = render(presence(true));
    rerender(presence(false));
    expect(calls).toHaveLength(0);
    await waitFor(() => expect(screen.queryByText("Here")).toBeNull());
  });
});

describe("motion engine: FLIP in React", () => {
  const ROW = 100;
  const original = Element.prototype.getBoundingClientRect;
  beforeEach(() => {
    // Each item's box is its row in the list.
    Element.prototype.getBoundingClientRect = function box(this: Element) {
      const row = this.closest("li");
      const index = row?.parentElement ? [...row.parentElement.children].indexOf(row) : 0;
      return { left: 0, top: index * ROW, width: 200, height: 80 } as DOMRect;
    };
  });
  afterEach(() => {
    Element.prototype.getBoundingClientRect = original;
  });

  const list = (order: string[]) => (
    <LayoutScope id="test">
      <ul>
        {order.map((title) => (
          <li key={title}>
            <LayoutItem timing={LAYOUT_SPRING} reducedSeconds={0}>
              {title}
            </LayoutItem>
          </li>
        ))}
      </ul>
    </LayoutScope>
  );

  it("plays each moved item from its old box to its new one", () => {
    const { rerender } = render(list(["A", "B", "C"]));
    expect(calls).toHaveLength(0);
    rerender(list(["B", "C", "A"]));
    const moves = Object.fromEntries(
      calls.map((call) => [
        call.element.textContent,
        call.keyframes.map((key) => transformOf(key)),
      ]),
    );
    expect(moves).toEqual({
      A: ["translate(0px, -200px) scale(1, 1)", "translate(0px, 0px) scale(1, 1)"],
      B: ["translate(0px, 100px) scale(1, 1)", "translate(0px, 0px) scale(1, 1)"],
      C: ["translate(0px, 100px) scale(1, 1)", "translate(0px, 0px) scale(1, 1)"],
    });
  });

  it("does not play for an item that did not move", () => {
    const { rerender } = render(list(["A", "B"]));
    rerender(list(["A", "B"]));
    expect(calls).toHaveLength(0);
  });

  it("under reduced motion moves nothing", () => {
    reduced = true;
    const { rerender } = render(list(["A", "B", "C"]));
    rerender(list(["C", "B", "A"]));
    expect(calls).toHaveLength(0);
  });
});
