import { type } from "arktype";
import { createDbAdapter, type DbAdapter } from "@/adapters/db";
import { defineService, operation } from "@/core/contracts";
import { Item, NewItem } from "./schema";

const COLLECTION = "catalog.items";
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
      run: async () => [...(await db().list(COLLECTION))] as Item[],
    }),
    add: operation({
      input: NewItem,
      output: Item,
      run: async ({ name }) => {
        const count = (await db().list(COLLECTION)).length;
        return (await db().insert(COLLECTION, { id: `item-${count + 1}`, name })) as Item;
      },
    }),
  },
});
