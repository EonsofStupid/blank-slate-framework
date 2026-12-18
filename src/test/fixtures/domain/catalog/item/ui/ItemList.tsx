import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { itemDraft } from "../hooks";
import { Item } from "../schema";
import { itemLabel } from "../utils";

const Props = type({
  items: Item.array(),
  onAdd: "Function",
});

const useItemDraft = itemDraft.use;

function ItemListView({ items, onAdd }: typeof Props.infer) {
  const draft = useItemDraft();
  return (
    <section aria-label="Items">
      {items.length === 0 ? (
        <p>No items yet.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.canAdd) return;
          onAdd(itemLabel.fn(draft.name));
          draft.reset();
        }}
      >
        <label htmlFor="item-name">New item</label>
        <input
          id="item-name"
          value={draft.name}
          onChange={(event) => draft.setName(event.target.value)}
        />
        <button type="submit" disabled={!draft.canAdd}>
          Add item
        </button>
      </form>
    </section>
  );
}

export const ItemList = defineUi({
  name: "ItemList",
  props: Props,
  render: ItemListView,
  examples: [
    { items: [], onAdd: () => {} },
    { items: [{ id: "item-1", name: "Blue pen" }], onAdd: () => {} },
  ],
});
