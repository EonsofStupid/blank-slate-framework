import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "devfactory",
  name: "rule-browser",
  summary:
    "List BeBop's rules with their fix text, and the last run's findings when the dev server has them.",
});
