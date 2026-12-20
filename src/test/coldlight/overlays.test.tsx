// The overlay kinds, whole chain, against the WAI-ARIA Authoring Practices: the keys each one
// answers, focus moving in and coming back, Escape and a press outside, the inert page behind a
// modal, nested overlays closing innermost first, and toasts announced through a live region.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AlertDialog,
  Button,
  Dialog,
  Menu,
  Popover,
  Select,
  Toaster,
  Tooltip,
} from "@/lib/coldlight/components";
import { DURATIONS } from "@/lib/coldlight/generated/numbers";
import { createToastQueue, openLayers } from "@/lib/coldlight/primitives";

const key = (target: Element, name: string, init: Partial<KeyboardEventInit> = {}) =>
  fireEvent.keyDown(target, { key: name, ...init });
const focused = () => document.activeElement;
const press = (target: Element) => {
  fireEvent.pointerDown(target);
  fireEvent.click(target);
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  // Unmounting every overlay takes every layer off the stack and every mark off the page.
  expect(openLayers()).toBe(0);
  expect(document.querySelector("[inert]")).toBeNull();
});

describe("overlay: modal dialog", () => {
  const open = () => {
    render(
      <main>
        <p>Behind</p>
        <Dialog trigger="Edit" title="Edit profile" description="Saved on close.">
          <input aria-label="Name" />
        </Dialog>
      </main>,
    );
    const trigger = screen.getByRole("button", { name: "Edit" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    return { trigger, dialog: screen.getByRole("dialog", { name: "Edit profile" }) };
  };

  it("is named and described, and moves focus to its first field", () => {
    const { trigger, dialog } = open();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", dialog.id);
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Saved on close.");
    expect(dialog).toHaveAttribute("data-cl-component", "dialog");
    expect(focused()).toBe(screen.getByLabelText("Name"));
  });

  it("makes the page behind inert and stops it scrolling, and undoes both on close", () => {
    const { trigger, dialog } = open();
    const page = screen.getByRole("main", { hidden: true }).parentElement as HTMLElement;
    expect(page.closest("[inert]")).not.toBeNull();
    expect(dialog.closest("[inert]")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("hidden");
    key(dialog, "Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("[inert]")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
    expect(focused()).toBe(trigger);
  });

  it("keeps Tab inside: past the last stop to the first, and Shift+Tab from the first to the last", () => {
    const { dialog } = open();
    const name = screen.getByLabelText("Name");
    const close = within(dialog).getByRole("button", { name: "Close" });
    close.focus();
    key(close, "Tab");
    expect(focused()).toBe(name);
    key(name, "Tab", { shiftKey: true });
    expect(focused()).toBe(close);
  });

  it("closes on a press on the backdrop, and on its Close button, returning focus each time", () => {
    const { trigger } = open();
    const backdrop = document.querySelector("[data-cl-part='backdrop']") as HTMLElement;
    fireEvent.pointerDown(backdrop);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(focused()).toBe(trigger);
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(focused()).toBe(trigger);
  });
});

describe("overlay: non-modal dialog", () => {
  it("leaves the page usable, ignores a press outside and closes on Escape", () => {
    render(
      <>
        <button type="button">Elsewhere</button>
        <Dialog trigger="Notes" title="Notes" modal={false}>
          Text
        </Dialog>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Notes" });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Notes" });
    expect(dialog).not.toHaveAttribute("aria-modal");
    expect(document.querySelector("[inert]")).toBeNull();
    expect(dialog.contains(focused())).toBe(true);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    key(dialog, "Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(focused()).toBe(trigger);
  });
});

describe("overlay: alert dialog", () => {
  const draw = () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <AlertDialog
        trigger="Delete"
        title="Delete this page?"
        description="This cannot be undone."
        confirmLabel="Delete page"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    return { onConfirm, onCancel, dialog: screen.getByRole("alertdialog") };
  };

  it("is a modal alertdialog that starts on Cancel, the least destructive action", () => {
    const { dialog } = draw();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Delete this page?");
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");
    expect(focused()).toBe(within(dialog).getByRole("button", { name: "Cancel" }));
  });

  it("is not dismissed by a press outside; Escape cancels and Confirm confirms", () => {
    const { dialog, onCancel, onConfirm } = draw();
    fireEvent.pointerDown(document.querySelector("[data-cl-part='backdrop']") as HTMLElement);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    key(dialog, "Escape");
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete page" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(focused()).toBe(screen.getByRole("button", { name: "Delete" }));
  });
});

describe("overlay: popover", () => {
  it("opens against its button, takes focus, and closes on a press outside or Escape", () => {
    render(
      <>
        <p>Outside</p>
        <Popover trigger="Details" title="Details">
          <a href="#more">More</a>
        </Popover>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Details" });
    fireEvent.click(trigger);
    const panel = screen.getByRole("dialog", { name: "Details" });
    expect(panel).not.toHaveAttribute("aria-modal");
    expect(panel).toHaveAttribute("data-side");
    expect(focused()).toBe(within(panel).getByRole("link", { name: "More" }));
    fireEvent.pointerDown(screen.getByText("Outside"));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(trigger);
    key(screen.getByRole("dialog"), "Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(focused()).toBe(trigger);
  });

  it("toggles from its own button without counting that press as outside", () => {
    render(<Popover trigger="Details" title="Details" />);
    const trigger = screen.getByRole("button", { name: "Details" });
    press(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    press(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("overlay: nested overlays", () => {
  const draw = () => {
    render(
      <Dialog trigger="Settings" title="Settings">
        <Popover trigger="Help" title="Help">
          Help text
        </Popover>
        <Dialog trigger="Advanced" title="Advanced">
          Deep
        </Dialog>
      </Dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
  };

  it("closes innermost first on Escape, returning focus one level at a time", () => {
    draw();
    const help = screen.getByRole("button", { name: "Help" });
    fireEvent.click(help);
    const popover = screen.getByRole("dialog", { name: "Help" });
    key(popover, "Escape");
    expect(screen.queryByRole("dialog", { name: "Help" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    expect(focused()).toBe(help);
    key(help, "Escape");
    expect(screen.queryByRole("dialog", { name: "Settings" })).toBeNull();
    expect(focused()).toBe(screen.getByRole("button", { name: "Settings" }));
  });

  it("closes only the inner popover on a press inside the outer dialog", () => {
    draw();
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    fireEvent.pointerDown(screen.getByRole("heading", { name: "Settings" }));
    expect(screen.queryByRole("dialog", { name: "Help" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
  });

  it("makes the outer modal inert under an inner modal, and live again when it closes", () => {
    draw();
    const outer = screen.getByRole("dialog", { name: "Settings" });
    fireEvent.click(within(outer).getByRole("button", { name: "Advanced" }));
    const inner = screen.getByRole("dialog", { name: "Advanced" });
    expect(outer.closest("[inert]")).not.toBeNull();
    expect(inner.closest("[inert]")).toBeNull();
    key(inner, "Escape");
    expect(outer.closest("[inert]")).toBeNull();
    expect(focused()).toBe(within(outer).getByRole("button", { name: "Advanced" }));
    expect(document.documentElement.style.overflow).toBe("hidden");
  });
});

describe("overlay: tooltip", () => {
  const draw = () => {
    render(
      <Tooltip text="Saves as a draft">
        <Button>Save</Button>
      </Tooltip>,
    );
    return screen.getByRole("button", { name: "Save" });
  };

  it("shows at once on focus, describes its element, and hides on blur", () => {
    const button = draw();
    fireEvent.focusIn(button);
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("Saves as a draft");
    expect(button).toHaveAttribute("aria-describedby", tip.id);
    expect(button).toHaveAccessibleDescription("Saves as a draft");
    fireEvent.focusOut(button);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(button).not.toHaveAttribute("aria-describedby");
  });

  it("shows on hover only after the hint delay from the motion tokens, and Escape hides it", () => {
    vi.useFakeTimers();
    const button = draw();
    const anchor = button.closest("[data-cl-part='anchor']") as HTMLElement;
    expect(anchor).toHaveAttribute("data-cl-component", "tooltip");
    fireEvent.pointerEnter(anchor, { pointerType: "mouse" });
    const delay = DURATIONS["cl-tooltip-delay"] * 1000;
    act(() => vi.advanceTimersByTime(delay - 10));
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => vi.advanceTimersByTime(20));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    key(document.body, "Escape");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("overlay: menu button and menu", () => {
  const items = [
    { id: "copy", label: "Copy" },
    { id: "cut", label: "Cut" },
    { id: "archive", label: "Archive", disabled: true },
    { id: "delete", label: "Delete" },
  ];
  const draw = () => {
    const onAction = vi.fn();
    render(<Menu trigger="Actions" items={items} onAction={onAction} />);
    return { onAction, trigger: screen.getByRole("button", { name: /Actions/ }) };
  };

  it("opens on Down Arrow at the first item and on Up Arrow at the last", () => {
    const { trigger } = draw();
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    key(trigger, "ArrowDown");
    const menu = screen.getByRole("menu", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(focused()).toHaveTextContent("Copy");
    expect(focused()).toHaveAttribute("data-focused");
    key(menu, "Escape");
    expect(focused()).toBe(trigger);
    key(trigger, "ArrowUp");
    expect(focused()).toHaveTextContent("Delete");
  });

  it("moves with the arrows (wrapping), Home and End, and typed characters", () => {
    const { trigger } = draw();
    fireEvent.click(trigger);
    const at = () => focused() as HTMLElement;
    key(at(), "ArrowUp");
    expect(at()).toHaveTextContent("Delete");
    key(at(), "ArrowDown");
    expect(at()).toHaveTextContent("Copy");
    key(at(), "End");
    expect(at()).toHaveTextContent("Delete");
    key(at(), "Home");
    expect(at()).toHaveTextContent("Copy");
    key(at(), "c");
    expect(at()).toHaveTextContent("Cut");
    // The same letter again cycles on through the items that start with it.
    key(at(), "c");
    expect(at()).toHaveTextContent("Copy");
    key(at(), "End");
    key(at(), "ArrowUp");
    expect(at()).toHaveTextContent("Archive");
    expect(at()).toHaveAttribute("aria-disabled", "true");
  });

  it("activates with Enter, closes and returns focus; a disabled item does nothing", () => {
    const { trigger, onAction } = draw();
    fireEvent.click(trigger);
    key(focused() as Element, "ArrowDown");
    key(focused() as Element, "Enter");
    expect(onAction).toHaveBeenCalledWith("cut");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(focused()).toBe(trigger);
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("menuitem", { name: "Archive" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    key(focused() as Element, "End");
    key(focused() as Element, "ArrowUp");
    expect(focused()).toHaveTextContent("Archive");
    key(focused() as Element, " ");
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("closes on Tab with focus on the button, so Tab moves on from there", () => {
    const { trigger } = draw();
    fireEvent.click(trigger);
    key(focused() as Element, "Tab");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(focused()).toBe(trigger);
  });
});

describe("overlay: select keyboard", () => {
  const options = [
    { id: "small", label: "Small" },
    { id: "medium", label: "Medium" },
    { id: "large", label: "Large" },
    { id: "huge", label: "Huge" },
  ];
  const draw = (selected = "medium") => {
    const onSelect = vi.fn();
    render(<Select label="Size" options={options} selected={selected} onSelect={onSelect} />);
    return { onSelect, trigger: screen.getByRole("button", { name: /Size/ }) };
  };

  it("names the button by its value and label and opens on Down Arrow at the chosen option", () => {
    const { trigger } = draw();
    expect(trigger).toHaveAccessibleName("Medium Size");
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    key(trigger, "ArrowDown");
    const list = screen.getByRole("listbox", { name: "Size" });
    expect(trigger).toHaveAttribute("aria-controls", list.id);
    expect(focused()).toBe(within(list).getByRole("option", { name: "Medium" }));
    expect(focused()).toHaveAttribute("aria-selected", "true");
    expect(focused()).toHaveAttribute("data-selected");
  });

  it("moves without wrapping, jumps with Home and End, finds by typing and chooses with Enter", () => {
    const { trigger, onSelect } = draw();
    fireEvent.click(trigger);
    const at = () => focused() as HTMLElement;
    key(at(), "End");
    expect(at()).toHaveTextContent("Huge");
    key(at(), "ArrowDown");
    expect(at()).toHaveTextContent("Huge");
    key(at(), "Home");
    key(at(), "ArrowUp");
    expect(at()).toHaveTextContent("Small");
    key(at(), "l");
    expect(at()).toHaveTextContent("Large");
    key(at(), "Enter");
    expect(onSelect).toHaveBeenCalledWith("large");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(focused()).toBe(trigger);
  });

  it("chooses by typing on the closed button, and closes on Tab or Escape with focus on the button", () => {
    const { trigger, onSelect } = draw();
    key(trigger, "h");
    expect(onSelect).toHaveBeenCalledWith("huge");
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.click(trigger);
    key(focused() as Element, "Tab");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(focused()).toBe(trigger);
    fireEvent.click(trigger);
    key(focused() as Element, "Escape");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(focused()).toBe(trigger);
  });

  it("draws its list at least as wide as the button, through a ColdLight variable", () => {
    const { trigger } = draw();
    fireEvent.click(trigger);
    const popover = screen.getByRole("listbox").closest("[data-cl-part='popover']") as HTMLElement;
    expect(popover.className).toContain("min-w-(--cl-overlay-width)");
  });
});

describe("overlay: toasts", () => {
  it("announces a notice through a polite live region that was in the page before it", () => {
    const queue = createToastQueue(3);
    render(<Toaster label="Notifications" queue={queue} />);
    const region = screen.getByRole("region", { name: "Notifications" });
    const live = within(region).getByRole("status");
    expect(live).toHaveAttribute("aria-live", "polite");
    act(() => {
      queue.add("Saved");
    });
    expect(live).toHaveTextContent("Saved");
    act(() => {
      queue.add("Upload failed", "urgent");
    });
    expect(within(live).getByRole("alert")).toHaveTextContent("Upload failed");
    expect(within(live).getByRole("alert").closest("li")).toHaveAttribute("data-tone", "urgent");
  });

  it("shows a few at a time and brings the next in as one closes", () => {
    const queue = createToastQueue(2);
    render(<Toaster label="Notifications" queue={queue} />);
    act(() => {
      for (const message of ["One", "Two", "Three"]) queue.add(message);
    });
    const list = screen.getByRole("status");
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((item) => item.firstChild?.textContent),
    ).toEqual(["One", "Two"]);
    expect(queue.waiting()).toBe(1);
    fireEvent.click(within(list).getAllByRole("button", { name: "Dismiss" })[0] as HTMLElement);
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((item) => item.firstChild?.textContent),
    ).toEqual(["Two", "Three"]);
  });

  it("closes by itself after the dwell time, which pauses while the pointer rests on it", () => {
    vi.useFakeTimers();
    const queue = createToastQueue(3);
    render(<Toaster label="Notifications" queue={queue} />);
    act(() => {
      queue.add("Saved");
    });
    const dwell = DURATIONS["cl-toast-dwell"] * 1000;
    const item = screen.getByRole("listitem");
    fireEvent.pointerEnter(item);
    act(() => vi.advanceTimersByTime(dwell * 2));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    fireEvent.pointerLeave(item);
    act(() => vi.advanceTimersByTime(dwell + 10));
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("stays reachable while a modal dialog makes the rest of the page inert", () => {
    const queue = createToastQueue(3);
    render(
      <>
        <Toaster label="Notifications" queue={queue} />
        <Dialog trigger="Open" title="Modal" />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(
      screen.getByRole("button", { name: "Open", hidden: true }).closest("[inert]"),
    ).not.toBeNull();
    act(() => {
      queue.add("Saved");
    });
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(region.closest("[inert]")).toBeNull();
    expect(region).toHaveTextContent("Saved");
  });
});
