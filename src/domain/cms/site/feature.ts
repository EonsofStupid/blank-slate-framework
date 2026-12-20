import { defineFeature } from "@/core/contracts";

export const feature = defineFeature({
  domain: "cms",
  name: "site",
  summary: "Draw a public page from its sections: front page, post, archive, search and not-found.",
});
