// The controls built on ColdLight's interaction core, each against its WAI-ARIA Authoring
// Practices pattern: the roles and states it exposes, a walk through its keyboard map, what a
// pointer does, and that a disabled control does nothing. What they look like is proven in the
// browser; here the data attributes the stylesheet selects on stand for the look.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  Accordion,
  Checkbox,
  RadioGroup,
  Slider,
  Switch,
  Tabs,
  Textarea,
} from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { installPointerEvents, removePointerEvents } from "./pointer";

beforeAll(installPointerEvents);
afterAll(removePointerEvents);

/** A key pressed and released, as a person does. */
const press = (element: Element, key: string) => {
  fireEvent.keyDown(element, { key });
  fireEvent.keyUp(element, { key });
};
const kindOf = (element: Element | null) =>
  element?.closest("[data-cl-component]:not([data-cl-part])")?.getAttribute("data-cl-component");
const part = (element: Element, name: string) =>
  element
    .closest("[data-cl-component]:not([data-cl-part])")
    ?.querySelector(`[data-cl-part="${name}"]`);

describe("checkbox (APG checkbox)", () => {
  it("is a named checkbox that Space toggles, on key up, once per press", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Subscribe" onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Subscribe" });
    expect(kindOf(box)).toBe("checkbox");
    expect(box).not.toBeChecked();
    fireEvent.keyDown(box, { key: " " });
    fireEvent.keyDown(box, { key: " ", repeat: true });
    expect(box).not.toBeChecked();
    fireEvent.keyUp(box, { key: " " });
    expect(box).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith(true);
    press(box, " ");
    expect(box).not.toBeChecked();
    // Enter is not in the pattern's map.
    press(box, "Enter");
    expect(box).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("toggles when its label is pressed with a pointer, and marks its box for the stylesheet", () => {
    render(<Checkbox label="Subscribe" />);
    const box = screen.getByRole("checkbox", { name: "Subscribe" });
    const label = screen.getByText("Subscribe").closest("label") as HTMLElement;
    fireEvent.pointerDown(label, { button: 0 });
    expect(part(box, "box")).toHaveAttribute("data-pressed");
    fireEvent.pointerUp(label, { button: 0 });
    fireEvent.click(label);
    expect(box).toBeChecked();
    expect(part(box, "box")).toHaveAttribute("data-selected");
    expect(RECIPES.checkbox.states).toEqual(
      expect.arrayContaining(["selected", "indeterminate", "focus-visible", "hovered"]),
    );
  });

  it("reports mixed, and turns on from mixed", () => {
    render(<Checkbox label="All" indeterminate />);
    const box = screen.getByRole("checkbox", { name: "All" });
    expect(box).toBePartiallyChecked();
    expect(part(box, "box")).toHaveAttribute("data-indeterminate");
    press(box, " ");
    expect(box).toBeChecked();
    expect(box).not.toBePartiallyChecked();
  });

  it("is described by its description", () => {
    render(<Checkbox label="Remember me" description="For thirty days." />);
    expect(screen.getByRole("checkbox", { name: "Remember me" })).toHaveAccessibleDescription(
      "For thirty days.",
    );
  });

  it("does nothing when disabled, and says so", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Locked" isDisabled onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Locked" });
    expect(box).toBeDisabled();
    press(box, " ");
    fireEvent.click(box);
    expect(onChange).not.toHaveBeenCalled();
    expect(part(box, "box")).toHaveAttribute("data-disabled");
  });
});

describe("radio group (APG radio group)", () => {
  const options = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Bravo" },
    { id: "c", label: "Charlie", disabled: true },
    { id: "d", label: "Delta" },
  ];
  const radios = () => screen.getAllByRole("radio");
  const tabStops = () => radios().filter((radio) => radio.tabIndex === 0);

  it("is a named group with one Tab stop: the checked radio", () => {
    render(<RadioGroup label="Pick" options={options} defaultValue="b" />);
    const group = screen.getByRole("radiogroup", { name: "Pick" });
    expect(kindOf(group)).toBe("radio-group");
    expect(within(group).getAllByRole("radio")).toHaveLength(4);
    expect(tabStops()).toEqual([screen.getByRole("radio", { name: "Bravo" })]);
  });

  it("puts the Tab stop on the first radio when none is checked, and Space checks it", () => {
    render(<RadioGroup label="Pick" options={options} />);
    const alpha = screen.getByRole("radio", { name: "Alpha" });
    expect(tabStops()).toEqual([alpha]);
    act(() => alpha.focus());
    expect(alpha).not.toBeChecked();
    press(alpha, " ");
    expect(alpha).toBeChecked();
  });

  it("walks its keyboard map: the arrows move and check, wrap at the ends, and skip disabled", () => {
    const onChange = vi.fn();
    render(<RadioGroup label="Pick" options={options} defaultValue="a" onChange={onChange} />);
    const [alpha, bravo, , delta] = radios() as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    act(() => alpha.focus());
    press(alpha, "ArrowDown");
    expect(bravo).toBeChecked();
    expect(bravo).toHaveFocus();
    press(bravo, "ArrowRight");
    expect(delta).toBeChecked();
    expect(delta).toHaveFocus();
    press(delta, "ArrowDown");
    expect(alpha).toBeChecked();
    press(alpha, "ArrowUp");
    expect(delta).toBeChecked();
    press(delta, "ArrowLeft");
    expect(bravo).toBeChecked();
    expect(tabStops()).toEqual([bravo]);
    expect(onChange.mock.calls.map(([id]) => id)).toEqual(["b", "d", "a", "d", "b"]);
    expect(bravo.closest("label")).toHaveAttribute("data-selected");
  });

  it("checks the radio a pointer presses", () => {
    render(<RadioGroup label="Pick" options={options} />);
    fireEvent.click(screen.getByText("Delta"));
    expect(screen.getByRole("radio", { name: "Delta" })).toBeChecked();
  });

  it("does nothing when disabled", () => {
    const onChange = vi.fn();
    render(<RadioGroup label="Pick" options={options} isDisabled onChange={onChange} />);
    for (const radio of radios()) expect(radio).toBeDisabled();
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
    press(radios()[0] as HTMLElement, "ArrowDown");
    fireEvent.click(screen.getByText("Delta"));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("switch (APG switch)", () => {
  it("is a named switch that Space, Enter and a pointer turn on and off", () => {
    const onChange = vi.fn();
    render(<Switch label="Wi-Fi" onChange={onChange} />);
    const control = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(kindOf(control)).toBe("switch");
    expect(control).toHaveAttribute("aria-checked", "false");
    press(control, " ");
    expect(control).toHaveAttribute("aria-checked", "true");
    expect(control).toHaveAttribute("data-selected");
    expect(part(control, "track")).toHaveAttribute("data-selected");
    press(control, "Enter");
    expect(control).toHaveAttribute("aria-checked", "false");
    fireEvent.pointerDown(control, { button: 0 });
    fireEvent.pointerUp(control, { button: 0 });
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
    expect(onChange.mock.calls.map(([on]) => on)).toEqual([true, false, true]);
  });

  it("does nothing when disabled", () => {
    const onChange = vi.fn();
    render(<Switch label="Wi-Fi" isDisabled onChange={onChange} />);
    const control = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(control).toBeDisabled();
    press(control, " ");
    fireEvent.click(control);
    expect(onChange).not.toHaveBeenCalled();
    expect(control).toHaveAttribute("data-disabled");
  });
});

describe("slider (APG slider)", () => {
  const slider = () => screen.getByRole("slider", { name: "Volume" });

  it("exposes its range and value, and walks its keyboard map", () => {
    const onChange = vi.fn();
    render(<Slider label="Volume" defaultValue={50} onChange={onChange} />);
    const thumb = slider();
    expect(kindOf(thumb)).toBe("slider");
    expect(thumb).toHaveAttribute("aria-valuemin", "0");
    expect(thumb).toHaveAttribute("aria-valuemax", "100");
    expect(thumb).toHaveAttribute("aria-orientation", "horizontal");
    const now = () => Number(thumb.getAttribute("aria-valuenow"));
    const walk: [string, number][] = [
      ["ArrowRight", 51],
      ["ArrowUp", 52],
      ["ArrowLeft", 51],
      ["ArrowDown", 50],
      ["PageUp", 60],
      ["PageDown", 50],
      ["End", 100],
      ["ArrowRight", 100],
      ["Home", 0],
      ["ArrowDown", 0],
    ];
    for (const [key, value] of walk) {
      fireEvent.keyDown(thumb, { key });
      expect(now(), key).toBe(value);
    }
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it("speaks a value as words, and keeps to its steps", () => {
    render(
      <Slider
        label="Volume"
        defaultValue={0.5}
        min={0}
        max={1}
        step={0.05}
        valueText={(value) => `${Math.round(value * 100)} percent`}
      />,
    );
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    expect(slider()).toHaveAttribute("aria-valuenow", "0.55");
    expect(slider()).toHaveAttribute("aria-valuetext", "55 percent");
  });

  it("hands its position to the stylesheet as the slider's own variables", () => {
    render(<Slider label="Volume" defaultValue={25} />);
    const root = slider().closest(
      '[data-cl-component="slider"]:not([data-cl-part])',
    ) as HTMLElement;
    expect(root.style.getPropertyValue("--cl-slider-position")).toBe("0.25");
    expect(root.style.getPropertyValue("--cl-slider-remainder")).toBe("0.75");
  });

  it("sets the value where a pointer lands on the track, and follows a drag until release", () => {
    render(<Slider label="Volume" defaultValue={0} />);
    const track = slider().parentElement as HTMLElement;
    track.getBoundingClientRect = () => ({ left: 0, width: 200 }) as DOMRect;
    fireEvent.pointerDown(track, { button: 0, clientX: 100 });
    expect(slider()).toHaveAttribute("aria-valuenow", "50");
    expect(slider()).toHaveFocus();
    expect(slider()).toHaveAttribute("data-dragging");
    fireEvent.pointerMove(document, { clientX: 150 });
    expect(slider()).toHaveAttribute("aria-valuenow", "75");
    fireEvent.pointerUp(document, { clientX: 150 });
    fireEvent.pointerMove(document, { clientX: 10 });
    expect(slider()).toHaveAttribute("aria-valuenow", "75");
    expect(slider()).not.toHaveAttribute("data-dragging");
  });

  it("does nothing when disabled, and leaves the Tab order", () => {
    const onChange = vi.fn();
    render(<Slider label="Volume" defaultValue={40} isDisabled onChange={onChange} />);
    const thumb = slider();
    expect(thumb).toHaveAttribute("aria-disabled", "true");
    expect(thumb.tabIndex).toBe(-1);
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    fireEvent.pointerDown(thumb.parentElement as HTMLElement, { button: 0, clientX: 5 });
    expect(onChange).not.toHaveBeenCalled();
    expect(thumb).toHaveAttribute("aria-valuenow", "40");
  });
});

describe("tabs (APG tabs)", () => {
  const tabs = [
    { id: "one", label: "One", content: "First panel" },
    { id: "two", label: "Two", content: "Second panel" },
    { id: "three", label: "Three", content: "Third panel", disabled: true },
    { id: "four", label: "Four", content: "Fourth panel" },
  ];
  const tab = (name: string) => screen.getByRole("tab", { name });

  it("ties each tab to its panel and shows only the selected one", () => {
    render(<Tabs label="Sections" tabs={tabs} />);
    const list = screen.getByRole("tablist", { name: "Sections" });
    expect(kindOf(list)).toBe("tabs");
    expect(list).toHaveAttribute("aria-orientation", "horizontal");
    expect(tab("One")).toHaveAttribute("aria-selected", "true");
    expect(tab("Two")).toHaveAttribute("aria-selected", "false");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("First panel");
    expect(panel.id).toBe(tab("One").getAttribute("aria-controls"));
    expect(panel).toHaveAccessibleName("One");
    expect(panel).toHaveAttribute("tabindex", "0");
    expect(screen.getAllByRole("tabpanel", { hidden: true })).toHaveLength(4);
  });

  it("walks its keyboard map with automatic activation: arrows wrap and skip disabled, Home and End", () => {
    const onChange = vi.fn();
    render(<Tabs label="Sections" tabs={tabs} onChange={onChange} />);
    act(() => tab("One").focus());
    const walk: [string, string][] = [
      ["ArrowRight", "Two"],
      ["ArrowRight", "Four"],
      ["ArrowRight", "One"],
      ["ArrowLeft", "Four"],
      ["Home", "One"],
      ["End", "Four"],
    ];
    for (const [key, name] of walk) {
      fireEvent.keyDown(document.activeElement as Element, { key });
      expect(tab(name), key).toHaveFocus();
      expect(tab(name)).toHaveAttribute("aria-selected", "true");
      expect(tab(name).tabIndex).toBe(0);
    }
    expect(screen.getAllByRole("tab").filter((t) => t.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Fourth panel");
    expect(onChange.mock.calls.map(([id]) => id)).toEqual([
      "two",
      "four",
      "one",
      "four",
      "one",
      "four",
    ]);
  });

  it("with manual activation moves focus only, and Enter or Space selects", () => {
    render(<Tabs label="Sections" tabs={tabs} activation="manual" />);
    act(() => tab("One").focus());
    fireEvent.keyDown(tab("One"), { key: "ArrowRight" });
    expect(tab("Two")).toHaveFocus();
    expect(tab("One")).toHaveAttribute("aria-selected", "true");
    press(tab("Two"), "Enter");
    expect(tab("Two")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tab("Two"), { key: "ArrowRight" });
    press(tab("Four"), " ");
    expect(tab("Four")).toHaveAttribute("aria-selected", "true");
    expect(tab("Four")).toHaveAttribute("data-selected");
  });

  it("selects a tab a pointer presses, but not a disabled one", () => {
    render(<Tabs label="Sections" tabs={tabs} />);
    fireEvent.click(tab("Two"));
    expect(tab("Two")).toHaveAttribute("aria-selected", "true");
    expect(tab("Three")).toBeDisabled();
    fireEvent.click(tab("Three"));
    expect(tab("Three")).toHaveAttribute("aria-selected", "false");
  });
});

describe("accordion (APG accordion)", () => {
  const items = [
    { id: "a", title: "Shipping", content: "Ships in two days" },
    { id: "b", title: "Returns", content: "Thirty days" },
    { id: "c", title: "Warranty", content: "Two years", disabled: true },
    { id: "d", title: "Contact", content: "Write to us" },
  ];
  const header = (name: string) => screen.getByRole("button", { name });

  it("puts each header button in a heading, tied to its panel region", () => {
    render(<Accordion items={items} defaultExpanded={["a"]} level={4} />);
    const button = header("Shipping");
    expect(kindOf(button)).toBe("accordion");
    expect(button.parentElement).toEqual(
      screen.getByRole("heading", { level: 4, name: "Shipping" }),
    );
    expect(button).toHaveAttribute("aria-expanded", "true");
    const region = screen.getByRole("region", { name: "Shipping" });
    expect(region.id).toBe(button.getAttribute("aria-controls"));
    expect(region).toHaveTextContent("Ships in two days");
    expect(header("Returns")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Thirty days")).not.toBeVisible();
  });

  it("walks its keyboard map: Enter and Space toggle, arrows move between headers, Home and End", () => {
    render(<Accordion items={items} />);
    act(() => header("Shipping").focus());
    press(header("Shipping"), "Enter");
    expect(header("Shipping")).toHaveAttribute("aria-expanded", "true");
    press(header("Shipping"), " ");
    expect(header("Shipping")).toHaveAttribute("aria-expanded", "false");
    const walk: [string, string][] = [
      ["ArrowDown", "Returns"],
      ["ArrowDown", "Contact"],
      ["ArrowDown", "Shipping"],
      ["ArrowUp", "Contact"],
      ["Home", "Shipping"],
      ["End", "Contact"],
    ];
    for (const [key, name] of walk) {
      fireEvent.keyDown(document.activeElement as Element, { key });
      expect(header(name), key).toHaveFocus();
    }
    // Every header stays in the Tab order.
    for (const name of ["Shipping", "Returns", "Contact"]) expect(header(name).tabIndex).toBe(0);
  });

  it("keeps one panel open at a time unless several are allowed", () => {
    const { unmount } = render(<Accordion items={items} defaultExpanded={["a"]} />);
    fireEvent.click(header("Returns"));
    expect(header("Returns")).toHaveAttribute("aria-expanded", "true");
    expect(header("Shipping")).toHaveAttribute("aria-expanded", "false");
    unmount();
    render(<Accordion items={items} defaultExpanded={["a"]} multiple />);
    fireEvent.click(header("Returns"));
    expect(header("Shipping")).toHaveAttribute("aria-expanded", "true");
    expect(header("Returns")).toHaveAttribute("aria-expanded", "true");
  });

  it("says a panel that may not close is disabled, and keeps it open", () => {
    render(<Accordion items={items} defaultExpanded={["a"]} collapsible={false} />);
    expect(header("Shipping")).toHaveAttribute("aria-disabled", "true");
    press(header("Shipping"), "Enter");
    expect(header("Shipping")).toHaveAttribute("aria-expanded", "true");
  });

  it("does nothing for a disabled header", () => {
    const onChange = vi.fn();
    render(<Accordion items={items} onChange={onChange} />);
    expect(header("Warranty")).toBeDisabled();
    fireEvent.click(header("Warranty"));
    press(header("Warranty"), "Enter");
    expect(onChange).not.toHaveBeenCalled();
  });
});

/** A textarea whose text the caller holds. */
function HeldTextarea() {
  const [text, setText] = useState("");
  return <Textarea label="Message" description="Plain text." value={text} onChange={setText} />;
}

describe("textarea", () => {
  it("is a labelled, described multi-line field that reports what is typed", () => {
    render(<HeldTextarea />);
    const field = screen.getByRole("textbox", { name: "Message" });
    expect(field.tagName).toBe("TEXTAREA");
    expect(kindOf(field)).toBe("textarea");
    expect(field).toHaveAccessibleDescription("Plain text.");
    fireEvent.change(field, { target: { value: "Hi\nthere" } });
    expect(field).toHaveValue("Hi\nthere");
    fireEvent.mouseDown(document.body);
    act(() => field.focus());
    expect(field).toHaveAttribute("data-focused");
    expect(field).not.toHaveAttribute("data-focus-visible");
  });

  it("is disabled when asked", () => {
    render(<Textarea label="Archived" isDisabled />);
    const field = screen.getByRole("textbox", { name: "Archived" });
    expect(field).toBeDisabled();
    expect(field).toHaveAttribute("data-disabled");
  });
});
