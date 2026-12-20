import { type } from "arktype";

/** A section style's authored file (tokens/section-styles/<style>.json). */
export const SectionStyleFile = type({
  style: "string > 0",
  set: { "[string]": "string" },
});
export type SectionStyleFile = typeof SectionStyleFile.infer;

/** One row of a style's table: a token it sets and the value it sets it to. */
export const SetRow = type({ id: "string > 0", cells: { token: "string > 0", value: "string" } });
export type SetRow = typeof SetRow.infer;

/** The columns of a style's table. */
export const SET_COLUMNS = [
  { id: "token", label: "Token" },
  { id: "value", label: "Set to" },
];
