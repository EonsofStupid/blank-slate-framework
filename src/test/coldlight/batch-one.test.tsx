import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  Badge,
  Checkbox,
  CheckboxGroup,
  List,
  Notice,
  SecretField,
  Switch,
  TextArea,
} from "@/lib/coldlight/components";

function ToggleHarness({
  Control,
  changed,
}: {
  Control: typeof Switch;
  changed: (next: boolean) => void;
}) {
  const [value, set] = useState(false);
  return (
    <Control
      label="Enabled"
      isSelected={value}
      onChange={(next) => {
        changed(next);
        set(next);
      }}
    />
  );
}

function GroupHarness({ changed }: { changed: (next: string[]) => void }) {
  const [value, set] = useState<string[]>([]);
  return (
    <CheckboxGroup
      label="Topics"
      options={[{ id: "arts", label: "Arts" }]}
      value={value}
      onChange={(next) => {
        changed(next);
        set(next);
      }}
    />
  );
}

function ListHarness({ changed }: { changed: (next: string) => void }) {
  const [value, set] = useState("");
  return (
    <List
      label="Stories"
      items={[
        { id: "a", label: "First" },
        { id: "b", label: "Second" },
      ]}
      selected={value}
      onSelect={(next) => {
        changed(next);
        set(next);
      }}
    />
  );
}

afterEach(cleanup);
it("text in becomes edited text out, on the textarea control part", () => {
  const changed = vi.fn();
  render(<TextArea label="Body" value="Old" size="tall" onChange={changed} />);
  const input = screen.getByRole("textbox", { name: "Body" });
  expect(input).toHaveAttribute("data-cl-part", "control");
  expect(input).toHaveAttribute("data-size", "tall");
  fireEvent.change(input, { target: { value: "New body" } });
  expect(changed).toHaveBeenCalledWith("New body");
});
it("password in stays hidden until reveal, then hides again without changing the value", () => {
  const changed = vi.fn();
  render(<SecretField label="Password" value="secret" onChange={changed} />);
  const input = screen.getByLabelText("Password");
  expect(input).toHaveAttribute("type", "password");
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(input).toHaveAttribute("type", "text");
  expect(input).toHaveValue("secret");
  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(input).toHaveAttribute("type", "password");
  expect(changed).not.toHaveBeenCalled();
});
for (const [name, Control] of [
  ["switch", Switch],
  ["checkbox", Checkbox],
] as const) {
  it(`${name}: Pointer changes the controlled value and reaches selected on the styled root`, async () => {
    const changed = vi.fn();
    const view = render(<ToggleHarness Control={Control} changed={changed} />);
    const input = screen.getByRole(name, { name: "Enabled" });
    await act(async () => input.focus());
    fireEvent.click(input);
    expect(changed).toHaveBeenCalledWith(true);
    expect(input).toBeChecked();
    expect(
      view.container.querySelector(`[data-cl-component="${name}"]:not([data-cl-part])`),
    ).toHaveAttribute("data-selected");
  });
  it(`${name}: disabled blocks pointer and keyboard`, () => {
    const changed = vi.fn();
    render(<Control label="Locked" isDisabled onChange={changed} />);
    const input = screen.getByRole(name);
    expect(input).toBeDisabled();
    fireEvent.click(input.closest("label") ?? input);
    fireEvent.keyDown(input, { key: " " });
    fireEvent.keyUp(input, { key: " " });
    expect(changed).not.toHaveBeenCalled();
  });
}
it("checkbox group reports a selected category through its controlled value", () => {
  const changed = vi.fn();
  render(<GroupHarness changed={changed} />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Arts" }));
  expect(changed).toHaveBeenCalledWith(["arts"]);
  expect(screen.getByRole("checkbox")).toBeChecked();
});
it("list selection reports the chosen id and marks the current item", () => {
  const changed = vi.fn();
  render(<ListHarness changed={changed} />);
  fireEvent.click(screen.getByRole("option", { name: "Second" }));
  expect(changed).toHaveBeenCalledWith("b");
  expect(screen.getByRole("option", { name: "Second" })).toHaveAttribute("data-current");
});
it("badge and notice connect their semantic tone to the visible message", () => {
  render(
    <>
      <Badge tone="positive">Published</Badge>
      <Notice title="Saved" tone="positive">
        Your post is saved.
      </Notice>
    </>,
  );
  expect(screen.getByText("Published")).toHaveAttribute("data-tone", "positive");
  expect(screen.getByRole("status")).toHaveTextContent("Your post is saved.");
  expect(screen.getByText("Saved")).toHaveAttribute("data-cl-part", "title");
});
