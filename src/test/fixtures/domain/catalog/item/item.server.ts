import { type } from "arktype";
import { cell, createDbAdapter, type DbAdapter } from "@/adapters/db";
import { defineService, operation } from "@/core/contracts";
import { Item, NewItem } from "./schema";

// The fixture borrows a real table: an item is a row of cl_authors, its id the row's slug.
const TABLE = "cl_authors";
const itemOf = (row: Readonly<Record<string, unknown>>) => ({
  id: cell(row, "slug"),
  name: cell(row, "name"),
});
const Nothing = type({});

let adapter: DbAdapter | undefined;
/** Created on first use, never at module load. */
const db = () => {
  adapter ??= createDbAdapter("memory");
  return adapter;
};

export const itemService = defineService({
  name: "item",
  operations: {
    list: operation({
      input: Nothing,
      output: Item.array(),
      // Rows read back from storage are untrusted: the output schema checks them again.
      run: async () => (await db().select(TABLE)).map(itemOf) as Item[],
    }),
    add: operation({
      input: NewItem,
      output: Item,
      run: async ({ name }) => {
        const count = (await db().select(TABLE)).length;
        const [row] = await db().insert(TABLE, [
          {
            id: crypto.randomUUID(),
            slug: `item-${count + 1}`,
            name,
            bio: "",
            created_at: new Date().toISOString(),
          },
        ]);
        return itemOf(row ?? {}) as Item;
      },
    }),
  },
});
