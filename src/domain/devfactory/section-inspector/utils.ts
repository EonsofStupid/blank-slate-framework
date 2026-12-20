import { defineUtil } from "@/core/contracts";
import type { SectionStyleFile, SetRow } from "./schema";

/** The rows of one style's table, in the order its file lists them. */
export const setRows = defineUtil({
  name: "setRows",
  fn: (file: SectionStyleFile): SetRow[] =>
    Object.entries(file.set).map(([token, value]) => ({ id: token, cells: { token, value } })),
  examples: [
    {
      args: [{ style: "glass", set: { "depth.blur": "{blur.soft}" } }],
      returns: [{ id: "depth.blur", cells: { token: "depth.blur", value: "{blur.soft}" } }],
    },
  ],
});
