import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "devfactory",
  name: "stage-routes",
  summary:
    "Show the stage, the setting it came from, the viewer's role and every route in the route tree.",
});
