// The whole chain on the fixture feature, imported only through its generated entries:
// data goes into the service, the ui unit renders it, a person adds an item, the service
// stores it and the list shows it. Each link is a real unit built with its contract.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useEffect, useState } from "react";
import { describe, expect, it } from "vitest";

import { item } from "./domain/catalog";
import { item as itemServer } from "./domain/catalog/index.server";

const { ItemList, itemLabel } = item;
const service = itemServer.itemService;

/** What a page would do: load from the service, pass data down, send additions back. */
function Screen() {
  const [items, setItems] = useState<item.Item[]>([]);
  const load = () => service.operations.list({}).then(setItems);
  // biome-ignore lint/correctness/useExhaustiveDependencies: load once on mount
  useEffect(() => {
    void load();
  }, []);
  return (
    <ItemList.Component
      items={items}
      onAdd={(name: string) => service.operations.add({ name }).then(load)}
    />
  );
}

describe("fixture feature catalog/item: data in, rendered, acted on, stored", () => {
  it("shows stored items, adds one through the form, and stores what was added", async () => {
    await service.operations.add({ name: "Blue pen" });

    render(<Screen />);
    const list = screen.getByRole("region", { name: "Items" });
    expect(await within(list).findByText("Blue pen")).toBeInTheDocument();
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);

    const input = screen.getByLabelText("New item");
    const add = screen.getByRole("button", { name: "Add item" });
    expect(add).toBeDisabled();

    fireEvent.change(input, { target: { value: "  Red   stapler " } });
    expect(add).toBeEnabled();
    fireEvent.click(add);

    // The util cleaned the name, the service stored it, the list re-rendered from the service.
    expect(await within(list).findByText("Red stapler")).toBeInTheDocument();
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Blue pen", "Red stapler"]);
    expect(input).toHaveValue("");
    expect(add).toBeDisabled();
    await expect(service.operations.list({})).resolves.toEqual([
      { id: "item-1", name: "Blue pen" },
      { id: "item-2", name: "Red stapler" },
    ]);
  });

  it("accepts 100 characters and rejects 101 through the service", async () => {
    const name = "x".repeat(100);
    await expect(service.operations.add({ name })).resolves.toMatchObject({ name });
    await expect(service.operations.add({ name: "x".repeat(101) })).rejects.toThrow(
      /input rejected: name/,
    );
  });

  it("does not store a blank item: the form will not submit it and the service refuses it", async () => {
    const before = await service.operations.list({});
    render(<Screen />);
    await screen.findByText("Blue pen");
    fireEvent.change(screen.getByLabelText("New item"), { target: { value: "   " } });
    fireEvent.submit(screen.getByRole("button", { name: "Add item" }));
    await expect(service.operations.add({ name: "" })).rejects.toThrow(/input rejected: name/);
    await expect(service.operations.add({ name: "x".repeat(101) })).rejects.toThrow(
      /input rejected/,
    );
    await waitFor(async () => expect(await service.operations.list({})).toEqual(before));
  });

  it("refuses to draw items that are not the schema", () => {
    expect(() => ItemList.Component({ items: [{ id: "", name: "x" }], onAdd: () => {} })).toThrow(
      /ui "ItemList": props rejected/,
    );
    expect(itemLabel.fn("  a   b ")).toBe("a b");
  });
});
