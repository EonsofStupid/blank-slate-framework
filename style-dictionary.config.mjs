// RenderForge, build side: the Style Dictionary config. Style Dictionary finds and merges the
// token files, resolves references, transforms and writes; RenderForge only registers hooks.
// Warnings throw, so a token collision or a broken reference fails the build.
import { manifestFormat, tokenNamesFormat, validateTokens } from "./devtools/renderforge/index.ts";

export default {
  source: ["tokens/primitive/**/*.json", "tokens/semantic/**/*.json", "tokens/component/**/*.json"],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  hooks: {
    preprocessors: { "renderforge/validate": validateTokens },
    formats: {
      "renderforge/manifest": manifestFormat,
      "renderforge/token-names": tokenNamesFormat,
    },
  },
  preprocessors: ["renderforge/validate"],
  platforms: {
    "web-css": {
      transformGroup: "css",
      buildPath: "src/styles/",
      files: [
        { destination: "tokens.css", format: "css/variables", options: { outputReferences: true } },
      ],
    },
    "web-code": {
      transformGroup: "css",
      buildPath: "src/lib/coldlight/generated/",
      files: [
        { destination: "token-names.ts", format: "renderforge/token-names" },
        { destination: "manifest.json", format: "renderforge/manifest" },
      ],
    },
  },
};
