import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "devfactory",
  name: "kind-inspector",
  summary: "List every kind with its presets, variants and states, and show a kind's recipe JSON.",
});
