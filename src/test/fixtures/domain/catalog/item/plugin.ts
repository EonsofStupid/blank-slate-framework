import { definePlugin } from "@/core/contracts";

export const itemSummary = definePlugin({
  name: "item-summary",
  slot: "dashboard.summary",
  order: 10,
  contribute: () => ({ label: "Items" }),
});
