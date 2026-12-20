// ColdLight's own interaction core, proven through the elements it drives: a press counts once
// from any input and only when released over the element, hover ignores touch, focus is drawn
// as a ring only after a key, and the keyboard helpers, ids and announcer do what they say.
import { readFileSync } from "node:fs";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Button, Link } from "@/lib/coldlight/components";
import {
  ANNOUNCEMENT_MS,
  announce,
  clearAnnouncer,
  findTypeahead,
  mergeProps,
  STATE_ATTRIBUTES,
  setModality,
  stateAttrs,
  stepIndex,
  useFieldIds,
  useTypeahead,
} from "@/lib/coldlight/primitives";
import { installPointerEvents, removePointerEvents } from "./pointer";

const STYLESHEET = readFileSync("src/styles/components.css", "utf8");

describe("interactions: the state names", () => {
  it("are the attributes the generated stylesheet selects on", () => {
    const used = new Set(STYLESHEET.match(/\[data-[a-z-]+\]/g));
    for (const name of ["hovered", "pressed", "focused", "focusVisible", "disabled", "selected"])
      expect(used).toContain(`[${STATE_ATTRIBUTES[name as keyof typeof STATE_ATTRIBUTES]}]`);
    expect(stateAttrs({ hovered: true, pressed: false, focusVisible: true })).toEqual({
      "data-hovered": "true",
      "data-focus-visible": "true",
    });
  });

  it("joins handlers instead of replacing them", () => {
    const first = vi.fn();
    const second = vi.fn();
    const merged = mergeProps<{ onClick: () => void; id: string }>(
      { onClick: first, id: "a" },
      { onClick: second, id: "b" },
    );
    merged.onClick();
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
    expect(merged.id).toBe("b");
  });
});

describe.each([
  ["pointer events", true],
  ["mouse events only", false],
])("interactions: press through %s", (_, pointer) => {
  beforeAll(() => (pointer ? installPointerEvents() : removePointerEvents()));
  afterAll(removePointerEvents);

  const down = (element: Element) =>
    pointer ? fireEvent.pointerDown(element, { button: 0 }) : fireEvent.mouseDown(element);
  const up = (element: Element) =>
    pointer ? fireEvent.pointerUp(element, { button: 0 }) : fireEvent.mouseUp(element);
  const leave = (element: Element) =>
    pointer
      ? fireEvent.pointerLeave(element, { relatedTarget: document.body })
      : fireEvent.mouseLeave(element, { relatedTarget: document.body });
  const enter = (element: Element) =>
    pointer ? fireEvent.pointerEnter(element) : fireEvent.mouseEnter(element);

  it("presses once on release over the element, and the click after it is not a second press", () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    down(button);
    expect(button).toHaveAttribute("data-pressed");
    up(button);
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(button).not.toHaveAttribute("data-pressed");
  });

  it("cancels when released away, and takes the press back when the pointer returns", () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    down(button);
    leave(button);
    expect(button).not.toHaveAttribute("data-pressed");
    up(document.body);
    expect(onPress).not.toHaveBeenCalled();

    down(button);
    leave(button);
    enter(button);
    expect(button).toHaveAttribute("data-pressed");
    up(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("ignores any button but the main one", () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    if (pointer) fireEvent.pointerDown(button, { button: 2 });
    else fireEvent.mouseDown(button, { button: 2 });
    expect(button).not.toHaveAttribute("data-pressed");
  });
});

describe("interactions: press from the keyboard", () => {
  it("presses on key up, once, however long the key is held", () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.keyDown(button, { key: " " });
    expect(button).toHaveAttribute("data-pressed");
    fireEvent.keyDown(button, { key: " ", repeat: true });
    fireEvent.keyDown(button, { key: " ", repeat: true });
    expect(onPress).not.toHaveBeenCalled();
    fireEvent.keyUp(button, { key: " " });
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("stops the browser's own activation, so a native click cannot press twice", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(fireEvent.keyDown(button, { key: "Enter" })).toBe(false);
    expect(fireEvent.keyUp(button, { key: "Enter" })).toBe(false);
    // Any other key is left alone.
    expect(fireEvent.keyDown(button, { key: "a" })).toBe(true);
  });

  it("drops a key press when focus leaves before the key comes up", () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.blur(button);
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("interactions: hover", () => {
  beforeAll(installPointerEvents);
  afterAll(removePointerEvents);

  it("follows a mouse and ignores a touch", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.pointerEnter(button, { pointerType: "touch" });
    expect(button).not.toHaveAttribute("data-hovered");
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    expect(button).toHaveAttribute("data-hovered");
    fireEvent.pointerLeave(button, { pointerType: "mouse", relatedTarget: document.body });
    expect(button).not.toHaveAttribute("data-hovered");
  });

  it("never marks a disabled control", () => {
    render(<Button isDisabled>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    expect(button).not.toHaveAttribute("data-hovered");
  });
});

describe("interactions: hover without pointer events", () => {
  beforeAll(removePointerEvents);

  it("ignores the mouse event a touch screen makes up after a tap", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.touchEnd(document.body);
    fireEvent.mouseEnter(button);
    expect(button).not.toHaveAttribute("data-hovered");
  });
});

describe("interactions: focus-visible by input", () => {
  it("draws a ring after a key and not after a pointer, and is focused either way", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.mouseDown(document.body);
    act(() => button.focus());
    expect(button).toHaveAttribute("data-focused");
    expect(button).not.toHaveAttribute("data-focus-visible");
    // A key pressed while a clicked element has focus turns the ring on.
    fireEvent.keyDown(document.body, { key: "ArrowDown" });
    expect(button).toHaveAttribute("data-focus-visible");
    act(() => button.blur());
    expect(button).not.toHaveAttribute("data-focused");
    expect(button).not.toHaveAttribute("data-focus-visible");
  });

  it("draws a ring when Tab brings focus, and ignores a shortcut", () => {
    render(<Link href="/a">Somewhere</Link>);
    const link = screen.getByRole("link", { name: "Somewhere" });
    act(() => setModality("pointer"));
    fireEvent.keyDown(document.body, { key: "c", ctrlKey: true });
    act(() => link.focus());
    expect(link).not.toHaveAttribute("data-focus-visible");
    act(() => link.blur());
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => link.focus());
    expect(link).toHaveAttribute("data-focus-visible");
  });
});

describe("interactions: roving and typeahead", () => {
  const items = [{ id: "a" }, { id: "b", disabled: true }, { id: "c" }];

  it("steps over disabled items, and wraps only when asked", () => {
    expect(stepIndex(items, 0, 1, true)).toBe(2);
    expect(stepIndex(items, 2, 1, true)).toBe(0);
    expect(stepIndex(items, 2, 1, false)).toBe(2);
    expect(stepIndex(items, 0, -1, true)).toBe(2);
  });

  const fruit = [
    { id: "apple", label: "Apple" },
    { id: "apricot", label: "Apricot" },
    { id: "banana", label: "Banana" },
    { id: "blueberry", label: "Blueberry", disabled: true },
    { id: "cherry", label: "Cherry" },
  ];

  it("finds by first letters, cycles on a repeated letter, and skips disabled items", () => {
    expect(findTypeahead(fruit, "b", undefined)).toBe("banana");
    expect(findTypeahead(fruit, "a", "apple")).toBe("apricot");
    expect(findTypeahead(fruit, "aa", "apricot")).toBe("apple");
    expect(findTypeahead(fruit, "apr", "apple")).toBe("apricot");
    expect(findTypeahead(fruit, "bl", undefined)).toBeUndefined();
    expect(findTypeahead(fruit, "z", "apple")).toBeUndefined();
  });

  it("builds one search from keys typed close together and starts again after a pause", () => {
    const onMatch = vi.fn();
    let current: string | undefined;
    const { result } = renderHook(() =>
      useTypeahead({ items: fruit, current: () => current, onMatch }),
    );
    const type = (key: string, timeStamp: number) =>
      result.current.onKeyDown({
        key,
        timeStamp,
        preventDefault: () => {},
      } as never);
    type("c", 1000);
    expect(onMatch).toHaveBeenLastCalledWith("cherry");
    current = "cherry";
    type("a", 2000);
    expect(onMatch).toHaveBeenLastCalledWith("apple");
    current = "apple";
    type("p", 2100);
    type("r", 2200);
    expect(onMatch).toHaveBeenLastCalledWith("apricot");
  });
});

describe("interactions: ids and labels", () => {
  it("ties a label and a description to their field, and keeps the ids across renders", () => {
    const { result, rerender } = renderHook(() => useFieldIds({ hasDescription: true }));
    const first = result.current;
    expect(first.labelProps.htmlFor).toBe(first.fieldId);
    expect(first.fieldProps["aria-describedby"]).toBe(first.descriptionId);
    expect(first.nameProps["aria-labelledby"]).toBe(first.labelId);
    rerender();
    expect(result.current.fieldId).toBe(first.fieldId);
    const other = renderHook(() => useFieldIds()).result.current;
    expect(other.fieldId).not.toBe(first.fieldId);
    expect(other.descriptionProps).toBeUndefined();
  });
});

describe("interactions: the live announcer", () => {
  afterEach(() => {
    vi.useRealTimers();
    clearAnnouncer();
  });

  it("speaks politely or assertively, says a repeat again, and clears itself", () => {
    vi.useFakeTimers();
    announce("Saved");
    announce("Saved");
    announce("Connection lost", "assertive");
    const polite = screen.getByRole("status");
    const assertive = screen.getByRole("alert");
    expect(polite).toHaveAttribute("aria-live", "polite");
    expect(assertive).toHaveAttribute("aria-live", "assertive");
    expect(polite.children).toHaveLength(2);
    expect(assertive).toHaveTextContent("Connection lost");
    expect(polite).toHaveClass("sr-only");
    vi.advanceTimersByTime(ANNOUNCEMENT_MS);
    expect(polite).toBeEmptyDOMElement();
  });

  it("says nothing for an empty message", () => {
    announce("  ");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
