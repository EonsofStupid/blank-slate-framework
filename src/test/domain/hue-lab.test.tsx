// The hue lab, whole chain: a hue goes in by keyboard and by field, the preview's variables
// must equal what the color module computes for that hue, the warning must follow the
// spacing rule, and the proposed entry must reach the clipboard.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { hueLab } from "@/domain/devfactory";
import { css, type HueSpec, onAccentStep, RECIPE, ramp, STEPS } from "@/lib/coldlight/color/chroma";
import { HUE_REGISTRY } from "@/lib/coldlight/generated/hues";

const HueLab = hueLab.HueLab.Component;
const writeText = vi.fn((_text: string) => Promise.resolve());

beforeEach(() => {
  writeText.mockClear();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

const preview = () => screen.getByRole("region", { name: /^Preview of / });
const field = (label: string) => screen.getByLabelText(label);
const type = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });
const pick = (label: RegExp, option: string) => {
  fireEvent.click(screen.getByRole("button", { name: label }));
  fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: option }));
};

/** What the preview must carry for a hue, computed here from the color module alone. */
function expected(spec: HueSpec): Record<string, string> {
  const steps = ramp(spec);
  const vars: Record<string, string> = {};
  for (const step of STEPS) vars[`--cl-hue-preview-step-${step}`] = css(steps[step]);
  vars["--cl-accent-base"] = css(steps[RECIPE["accent.base"]]);
  vars["--cl-accent-hover"] = css(steps[RECIPE["accent.hover"]]);
  vars["--cl-accent-pressed"] = css(steps[RECIPE["accent.pressed"]]);
  vars["--cl-text-on-accent"] = css(steps[onAccentStep(steps)]);
  vars["--cl-focus-color"] = css(steps[RECIPE["focus.color"]]);
  vars["--cl-glow-color"] = css(steps[RECIPE["glow.color"]]);
  return vars;
}

function shown(): Record<string, string> {
  const style = preview().style;
  return Object.fromEntries(Array.from(style).map((name) => [name, style.getPropertyValue(name)]));
}

describe("hue lab", () => {
  it("starts on a new hue and previews exactly what the color module computes", () => {
    render(<HueLab />);
    expect(shown()).toEqual(expected({ hue: 210, maxChroma: 0.15 }));
    expect(Object.keys(shown())).toHaveLength(19);
    expect(preview()).toHaveAccessibleName("Preview of new-hue");
  });

  it("follows the wheel when its slider moves, in the field, the preview and the proposal", () => {
    render(<HueLab />);
    const slider = screen.getByRole("slider", { name: "Hue" });
    // The real arrow key is pressed in the browser check; here the slider's value changes.
    fireEvent.change(slider, { target: { value: "211" } });
    expect(field("Hue angle")).toHaveValue(211);
    expect(shown()).toEqual(expected({ hue: 211, maxChroma: 0.15 }));
    expect(shown()).not.toEqual(expected({ hue: 210, maxChroma: 0.15 }));
    expect(slider).toHaveAttribute("aria-valuetext", "211°, nearest cyan");
    expect(screen.getByText('"new-hue": { "hue": 211, "maxChroma": 0.15 }')).toBeInTheDocument();
  });

  it("shows every step as a swatch bound to its own variable, with the color in its name", () => {
    render(<HueLab />);
    const steps = ramp({ hue: 210, maxChroma: 0.15 });
    const ramps = within(preview()).getByRole("list", { name: "Ramp" });
    expect(within(ramps).getAllByRole("listitem")).toHaveLength(STEPS.length);
    for (const step of STEPS) {
      const swatch = within(ramps).getByLabelText(`Step ${step}: ${css(steps[step])}`);
      expect(swatch).toHaveAttribute("data-cl-part", "swatch");
      expect(swatch.style.getPropertyValue("--cl-hue-preview-swatch-color")).toBe(
        `var(--cl-hue-preview-step-${step}, var(--cl-hue-preview-step-500))`,
      );
    }
  });

  it("puts an accent button on a glass region and on a flat one, inside the preview's variables", () => {
    render(<HueLab />);
    for (const [material, name] of [
      ["glass", "Accent on glass"],
      ["flat", "Accent on flat"],
    ] as const) {
      const region = within(preview()).getByRole("region", {
        name: material === "glass" ? "Glass" : "Flat",
      });
      expect(region).toHaveAttribute("data-material", material);
      const button = within(region).getByRole("button", { name });
      expect(button).toHaveAttribute("data-tone", "accent");
      // The button sets no color itself: it inherits the accent the preview's root carries.
      expect(button.getAttribute("style") ?? "").toBe("");
    }
  });

  it("warns inside ten degrees, names the nearest first, and stops at exactly ten", () => {
    render(<HueLab />);
    type("Hue angle", "7.5");
    expect(screen.getByText("Within 10° of crimson at 0° and rose at 15°")).toBeInTheDocument();
    expect(shown()).toEqual(expected({ hue: 7.5, maxChroma: 0.15 }));

    type("Hue angle", "10");
    expect(screen.queryByText(/^Within .*crimson/)).not.toBeInTheDocument();
    expect(screen.getByText("Within 10° of rose at 15°")).toBeInTheDocument();

    type("Hue angle", "9.9");
    expect(screen.getByText("Within 10° of rose at 15° and crimson at 0°")).toBeInTheDocument();
  });

  it("never blocks on the warning: the preview and the proposal still follow the hue", () => {
    render(<HueLab />);
    type("Hue angle", "7.5");
    type("Name", "coral");
    expect(screen.getByText('"coral": { "hue": 7.5, "maxChroma": 0.15 }')).toBeInTheDocument();
    expect(preview()).toHaveAccessibleName("Preview of coral");
    expect(screen.getByRole("button", { name: "Copy" })).toBeEnabled();
  });

  it("loads a registered hue, does not warn it about itself, and warns once it is moved", () => {
    render(<HueLab />);
    pick(/Hue to edit/, "crimson");
    expect(field("Hue angle")).toHaveValue(0);
    expect(field("Maximum chroma")).toHaveValue(0.21);
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
    expect(screen.queryByText(/^Within/)).not.toBeInTheDocument();
    expect(shown()).toEqual(expected({ hue: 0, maxChroma: 0.21 }));
    expect(screen.getByText('"crimson": { "hue": 0, "maxChroma": 0.21 }')).toBeInTheDocument();

    type("Hue angle", "8");
    expect(screen.getByText("Within 10° of rose at 15°")).toBeInTheDocument();
  });

  it("offers every registered hue and New hue, read from the generated registry", () => {
    render(<HueLab />);
    fireEvent.click(screen.getByRole("button", { name: /Hue to edit/ }));
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual([
      "New hue",
      ...Object.keys(HUE_REGISTRY),
    ]);
  });

  it("changes the ramp with the curves and maximum chroma, and proposes only what is not default", () => {
    render(<HueLab />);
    type("Maximum chroma", "0.2");
    pick(/Lightness curve/, "high-contrast");
    pick(/Chroma curve/, "flat");
    const spec = { hue: 210, maxChroma: 0.2, lightness: "high-contrast", chroma: "flat" } as const;
    expect(shown()).toEqual(expected(spec));
    expect(
      screen.getByText(
        '"new-hue": { "hue": 210, "maxChroma": 0.2, "lightness": "high-contrast", "chroma": "flat" }',
      ),
    ).toBeInTheDocument();
  });

  it("holds maximum chroma inside its range instead of previewing an impossible hue", () => {
    render(<HueLab />);
    type("Maximum chroma", "5");
    expect(shown()).toEqual(expected({ hue: 210, maxChroma: 0.37 }));
    type("Maximum chroma", "");
    expect(shown()).toEqual(expected({ hue: 210, maxChroma: 0 }));
  });

  it("does not offer an entry the token build would refuse", () => {
    render(<HueLab />);
    const copy = () => screen.getByRole("button", { name: "Copy" });
    type("Maximum chroma", "0");
    expect(screen.getByText("Maximum chroma must be above 0.")).toBeInTheDocument();
    expect(screen.queryByText(/"new-hue":/)).not.toBeInTheDocument();
    expect(copy()).toBeDisabled();
    fireEvent.click(copy());
    expect(writeText).not.toHaveBeenCalled();

    type("Maximum chroma", "0.2");
    for (const name of ["Coral Red", "coral_red", "", "-coral"]) {
      type("Name", name);
      expect(
        screen.getByText("A hue name uses lowercase letters, digits and hyphens."),
      ).toBeInTheDocument();
      expect(copy()).toBeDisabled();
    }
    type("Name", "coral-red");
    expect(screen.getByText('"coral-red": { "hue": 210, "maxChroma": 0.2 }')).toBeInTheDocument();
    expect(copy()).toBeEnabled();
  });

  it("says the palette passes AA for a hue the scale can hold", () => {
    render(<HueLab />);
    expect(within(preview()).getByRole("status")).toHaveTextContent("AA contrast: pass");
  });

  it("copies the proposed entry, confirms it, and withdraws the confirmation on the next edit", async () => {
    render(<HueLab />);
    type("Hue angle", "22.5");
    type("Name", "coral");
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(screen.getByText("Copied")).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith('"coral": { "hue": 22.5, "maxChroma": 0.15 }');
    // What was copied parses as the entry the scale holds.
    expect(JSON.parse(`{${writeText.mock.calls[0]?.[0]}}`)).toEqual({
      coral: { hue: 22.5, maxChroma: 0.15 },
    });
    type("Hue angle", "23");
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
  });
});
