// ColdLight's components under the UI contract, then each one's behavior: what a person does
// with the keyboard or pointer, and what the element carries for the generated stylesheet.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  Button,
  ColorWheel,
  Page,
  Region,
  Select,
  Text,
  TextField,
  UNITS,
} from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";
import { describeModuleContracts } from "@/test/contracts/unit.contract";

describeModuleContracts("coldlight components", UNITS);
describeModuleContracts("coldlight patterns", PATTERNS);

/** Every inline style on the page, as [element, property] pairs that are not ColdLight variables. */
function foreignStyles(root: HTMLElement): string[] {
  const found: string[] = [];
  for (const element of root.querySelectorAll<HTMLElement>("[style]")) {
    // React Aria positions the wheel and its thumb and hides its inputs inline: geometry it
    // computes, never a color.
    for (const property of Array.from(element.style)) {
      if (property.startsWith("--cl-")) continue;
      found.push(`${element.tagName.toLowerCase()}:${property}`);
    }
  }
  return found;
}
const COLOR_PROPERTIES = /^(background|background-color|background-image|color|border-color|fill)$/;

describe("coldlight: every component", () => {
  it("is a kind the token build knows, so the stylesheet has rules for it", () => {
    render(
      <Page>
        <Text>Body</Text>
        <Button>Go</Button>
        <Region label="Area">x</Region>
        <ColorWheel label="Hue" hue={10} valueText="10°" onHueChange={() => {}} />
        <TextField label="Name" value="" onChange={() => {}} />
        <Select label="Pick" options={[{ id: "a", label: "A" }]} selected="a" onSelect={() => {}} />
      </Page>,
    );
    const kinds = new Set(
      Array.from(document.querySelectorAll("[data-cl-component]")).map((element) =>
        element.getAttribute("data-cl-component"),
      ),
    );
    expect([...kinds].sort()).toEqual(
      ["button", "color-wheel", "page", "region", "select", "text-block", "text-field"].sort(),
    );
    for (const kind of kinds) expect(Object.keys(RECIPES)).toContain(kind);
  });

  it("sets no color inline anywhere", () => {
    const view = render(
      <Page>
        <Button tone="accent">Go</Button>
        <Region label="Area" material="glass">
          x
        </Region>
        <ColorWheel label="Hue" hue={10} valueText="10°" onHueChange={() => {}} />
      </Page>,
    );
    const colors = foreignStyles(view.container).filter((entry) =>
      COLOR_PROPERTIES.test(entry.split(":")[1] ?? ""),
    );
    expect(colors).toEqual([]);
  });
});

describe("coldlight: Button", () => {
  it("is pressed by pointer and by keyboard, and carries its tone", () => {
    const onPress = vi.fn();
    render(
      <Button tone="accent" onPress={onPress}>
        Publish
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Publish" });
    expect(button).toHaveAttribute("data-cl-component", "button");
    expect(button).toHaveAttribute("data-tone", "accent");
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    button.focus();
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onPress).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(button, { key: " " });
    fireEvent.keyUp(button, { key: " " });
    expect(onPress).toHaveBeenCalledTimes(3);
  });

  it("does nothing when disabled, and says so to the stylesheet", () => {
    const onPress = vi.fn();
    render(
      <Button onPress={onPress} isDisabled>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("data-disabled");
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("coldlight: Region and Text", () => {
  it("names a region and marks its material", () => {
    render(
      <Region label="Glass area" material="glass">
        inside
      </Region>,
    );
    const region = screen.getByRole("region", { name: "Glass area" });
    expect(region).toHaveAttribute("data-material", "glass");
    expect(region).toHaveTextContent("inside");
  });

  it("uses the element that fits the level and announces live text", () => {
    render(
      <>
        <Text level="title">Top</Text>
        <Text level="heading">Second</Text>
        <Text level="label" tone="warning" live>
          Careful
        </Text>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Top" })).toHaveAttribute(
      "data-level",
      "title",
    );
    expect(screen.getByRole("heading", { level: 2, name: "Second" })).toBeInTheDocument();
    const status = screen.getByRole("status");
    expect(within(status).getByText("Careful")).toHaveAttribute("data-tone", "warning");
  });
});

describe("coldlight: ColorWheel", () => {
  const wheel = (hue: number, onHueChange = vi.fn()) => {
    const view = render(
      <ColorWheel
        label="Hue"
        hue={hue}
        valueText={`${hue}°, nearest rose`}
        onHueChange={onHueChange}
      />,
    );
    return { view, onHueChange, slider: screen.getByRole("slider", { name: "Hue" }) };
  };

  it("reports the new angle when the slider moves, and shows the angle it is given", () => {
    const { slider, onHueChange } = wheel(15);
    expect(slider).toHaveValue("15");
    fireEvent.change(slider, { target: { value: "16" } });
    expect(onHueChange).toHaveBeenCalledWith(16);
  });

  it("speaks the text it is given, not React Aria's HSL color name", () => {
    const { slider, view } = wheel(15);
    expect(slider).toHaveAttribute("aria-valuetext", "15°, nearest rose");
    view.rerender(
      <ColorWheel
        label="Hue"
        hue={200}
        valueText="200°, nearest cerulean"
        onHueChange={() => {}}
      />,
    );
    expect(slider).toHaveAttribute("aria-valuetext", "200°, nearest cerulean");
  });

  it("leaves the ring and the thumb for the stylesheet to paint", () => {
    const { view } = wheel(15);
    const track = view.container.querySelector<HTMLElement>('[data-cl-part="track"]');
    const thumb = view.container.querySelector<HTMLElement>('[data-cl-part="thumb"]');
    expect(track?.getAttribute("data-cl-component")).toBe("color-wheel");
    expect(track?.style.background).toBe("");
    expect(track?.style.clipPath).not.toBe("");
    expect(thumb?.style.backgroundColor).toBe("");
    expect(thumb?.style.position).toBe("absolute");
  });
});

describe("coldlight: TextField and Select", () => {
  it("reports what is typed and ties the label to the field", () => {
    const onChange = vi.fn();
    render(
      <TextField
        label="Maximum chroma"
        value="0.1"
        onChange={onChange}
        numeric
        min={0}
        max={0.37}
        step={0.005}
      />,
    );
    const field = screen.getByLabelText("Maximum chroma");
    expect(field).toHaveAttribute("type", "number");
    expect(field).toHaveAttribute("max", "0.37");
    expect(field).toHaveAttribute("step", "0.005");
    expect(field).toHaveAttribute("data-cl-part", "control");
    fireEvent.change(field, { target: { value: "0.2" } });
    expect(onChange).toHaveBeenCalledWith("0.2");
  });

  it("opens, lists every option and reports the one picked", () => {
    const onSelect = vi.fn();
    render(
      <Select
        label="Lightness curve"
        options={[
          { id: "brand", label: "brand" },
          { id: "neutral", label: "neutral" },
        ]}
        selected="brand"
        onSelect={onSelect}
      />,
    );
    const trigger = screen.getByRole("button", { name: /Lightness curve/ });
    expect(trigger).toHaveTextContent("brand");
    fireEvent.click(trigger);
    const list = screen.getByRole("listbox");
    expect(
      within(list)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["brand", "neutral"]);
    const popover = list.closest("[data-cl-part='popover']");
    expect(popover).toHaveAttribute("data-cl-component", "select");
    fireEvent.click(within(list).getByRole("option", { name: "neutral" }));
    expect(onSelect).toHaveBeenCalledWith("neutral");
  });
});
