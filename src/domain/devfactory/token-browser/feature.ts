import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "devfactory",
  name: "token-browser",
  summary:
    "Search every generated token and copy its name or CSS variable, with its tier and source file.",
});
