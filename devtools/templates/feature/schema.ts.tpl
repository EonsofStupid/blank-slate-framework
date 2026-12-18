import { type } from "arktype";

/** The data this feature owns. Replace the fields with the real ones. */
export const {{Feature}} = type({
  id: "string > 0",
});
export type {{Feature}} = typeof {{Feature}}.infer;
