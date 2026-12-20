import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "devfactory",
  name: "dependency-register",
  summary:
    "Show the generated dependency register: every package, its version, owner folder, use and plan.",
});
