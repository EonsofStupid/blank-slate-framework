// Proves the preview has no second copy of the color maths: when the color module's own
// functions are replaced, every color the preview shows changes with them. A preview that
// computed colors anywhere else would keep showing real ones and fail this test.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/coldlight/color/chroma", async (original) => {
  const real = await original<typeof import("@/lib/coldlight/color/chroma")>();
  return {
    ...real,
    css: (color: { L: number; C: number; H: number }) => `probe(${color.L} ${color.H})`,
    ramp: (spec: import("@/lib/coldlight/color/chroma").HueSpec) => {
      const steps = real.ramp(spec);
      for (const step of real.STEPS) steps[step] = { ...steps[step], H: steps[step].H + 1000 };
      return steps;
    },
    // No hue the field accepts fails AA, because the text takes whichever end of the ramp
    // reads best. The failing branch is reached by name here.
    checkPaletteContrast: (name: string, steps: import("@/lib/coldlight/color/chroma").Ramp) =>
      name === "illegible" ? { name, ratio: 3.21 } : real.checkPaletteContrast(name, steps),
  };
});

import { hueLab } from "@/domain/devfactory";
import { HuePreview } from "@/lib/coldlight/patterns";

describe("hue lab: one copy of the color maths", () => {
  it("shows only colors that came through the color module's ramp and css", () => {
    render(<hueLab.HueLab.Component />);
    const preview = screen.getByRole("region", { name: /^Preview of / });
    const values = Array.from(preview.style).map((name) => preview.style.getPropertyValue(name));
    expect(values).toHaveLength(19);
    // 210 + 1000: the hue the replaced ramp returned, printed by the replaced css.
    for (const value of values) expect(value).toMatch(/^probe\(\d(\.\d+)? 1210\)$/);
    const swatches = within(preview).getAllByLabelText(/^Step \d+: /);
    expect(swatches).toHaveLength(13);
    for (const swatch of swatches)
      expect(swatch.getAttribute("aria-label")).toMatch(/: probe\(\d(\.\d+)? 1210\)$/);
    expect(preview.innerHTML).not.toContain("oklch(");
  });

  it("shows the ratio, as a warning that is announced, when the color module fails a palette", () => {
    render(<HuePreview name="illegible" spec={{ hue: 210, maxChroma: 0.15 }} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("AA contrast fails: 3.21:1");
    expect(within(status).getByText("AA contrast fails: 3.21:1")).toHaveAttribute(
      "data-tone",
      "warning",
    );
    expect(screen.queryByText("AA contrast: pass")).not.toBeInTheDocument();
  });
});
