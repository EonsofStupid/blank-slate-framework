import { type } from "arktype";

export const Item = type({
  id: "string > 0",
  name: "string > 0",
});
export type Item = typeof Item.infer;

export const NewItem = type({
  name: "0 < string <= 100",
});
export type NewItem = typeof NewItem.infer;
