import { defineUtil } from "@/core/contracts";

export const itemLabel = defineUtil({
  name: "itemLabel",
  fn: (name: string) => name.trim().replace(/\s+/g, " "),
  examples: [
    { args: ["  Red   stapler "], returns: "Red stapler" },
    { args: ["Blue pen"], returns: "Blue pen" },
  ],
});
