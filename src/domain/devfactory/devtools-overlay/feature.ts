import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "devfactory",
  name: "devtools-overlay",
  summary:
    "Float the ColdLight devtools over any page on Ctrl+Shift+Q, showing each role only the tabs it may see.",
});
