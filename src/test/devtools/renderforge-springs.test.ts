// @vitest-environment node
// RenderForge writes each spring as a CSS linear() curve, sampled by ColdLight's own spring
// maths, so a CSS transition and the motion engine play one and the same spring.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DURATIONS, NUMBERS } from "@/lib/coldlight/generated/numbers";
import * as spring from "@/lib/coldlight/motion/spring";
import { springCurvesFormat, springsOf } from "../../../devtools/renderforge/motion.ts";

const token = (path: string[], $type: string, $value: unknown) => ({
  name: `cl-${path.join("-")}`,
  path,
  $type,
  $value,
});

describe("renderforge: springs as CSS curves", () => {
  const tokens = [
    token(["motion", "spring", "duration"], "duration", "0.32s"),
    token(["motion", "spring", "bounce"], "number", 0.2),
    token(["motion", "enter", "duration"], "duration", "0.2s"),
    token(["motion", "press", "scale"], "number", 0.97),
  ];

  it("finds a spring in each group holding a duration and a bounce, and nothing else", () => {
    expect(springsOf(tokens)).toEqual([{ name: "cl-motion-spring", seconds: 0.32, bounce: 0.2 }]);
  });

  it("writes the curve and the settle time the engine computes", () => {
    const css = springCurvesFormat(spring, "header")({ dictionary: { allTokens: tokens } });
    const { seconds, curve } = spring.springCurve({ seconds: 0.32, bounce: 0.2 });
    expect(css).toContain(`--cl-motion-spring-curve: ${curve};`);
    expect(css).toContain(`--cl-motion-spring-settle: ${seconds}s;`);
    expect(css).toMatch(/^\/\* header \*\/\n@layer coldlight \{/);
  });

  it("the committed stylesheet holds every spring in the tokens, from the same maths", () => {
    const css = readFileSync("src/styles/springs.css", "utf8");
    for (const name of ["spring", "layout"] as const) {
      const timing = {
        seconds: DURATIONS[`cl-motion-${name}-duration`],
        bounce: NUMBERS[`cl-motion-${name}-bounce`],
      };
      expect(css).toContain(`--cl-motion-${name}-curve: ${spring.springCurve(timing).curve};`);
    }
    expect(readFileSync("src/styles.css", "utf8")).toContain('@import "./styles/springs.css";');
  });
});
