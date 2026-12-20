// RenderForge, build side: the Style Dictionary config. Style Dictionary finds and merges the
// token files, resolves references, transforms and writes; RenderForge only registers hooks.
// Warnings throw, so a token collision or a broken reference fails the build.
//
// The colour arithmetic is the project's own module, handed to the chroma scale here. The
// browser imports the same file, so a preview cannot show a colour the build would not write.
// The spring maths is handed over the same way: CSS springs and the motion engine are one curve.
import {
  chromaScale,
  componentRulesFormat,
  fluidClampTransform,
  fluidScaleParser,
  HEADER,
  manifestFormat,
  numbersFormat,
  recipesFormat,
  sectionStyleNamesFormat,
  sectionStylesFormat,
  springCurvesFormat,
  tailwindThemeFormat,
  tierOf,
  tokenNamesFormat,
  validateTokens,
} from "./devtools/renderforge/index.ts";
import * as chroma from "./src/lib/coldlight/color/chroma.ts";
import * as spring from "./src/lib/coldlight/motion/spring.ts";

const scale = chromaScale(chroma);
const recipes = { recipes: "tokens/recipes" };
// A section style must set, and differ from every other style in, each of these categories.
// Each lists the token groups that belong to it.
const sectionStyles = {
  sectionStyles: "tokens/section-styles",
  categories: { shape: ["shape"], depth: ["depth"], material: ["material"], type: ["type"] },
};
// Tailwind's theme, read from the tokens (renderforge/tailwind-theme). Tailwind's defaults are
// cleared and only these namespaces are filled, so every utility class names a token. A `*` is
// the key in the namespace; a mapping with none is a whole variable, such as a default.
const tailwind = {
  tailwind: [
    { pattern: "*", namespace: "color", tier: "semantic", type: "color" },
    { pattern: "space.*", namespace: "spacing" },
    { pattern: "text-size.*", namespace: "text" },
    { pattern: "font-size.*", namespace: "text" },
    { pattern: "font-family.*", namespace: "font" },
    { pattern: "font-weight.*", namespace: "font-weight" },
    { pattern: "type.weight-*", namespace: "font-weight" },
    { pattern: "leading.*", namespace: "leading" },
    { pattern: "radius.*", namespace: "radius" },
    { pattern: "shape.corner-*", namespace: "radius" },
    { pattern: "blur.*", namespace: "blur" },
    { pattern: "duration.*", namespace: "transition-duration" },
    { pattern: "motion.*.duration", namespace: "transition-duration" },
    { pattern: "easing.*", namespace: "ease" },
    { pattern: "motion.*.easing", namespace: "ease" },
    { pattern: "ratio.*", namespace: "aspect" },
    // A container query cannot read a variable, so containers are written as their length.
    { pattern: "container.*", namespace: "container", static: true },
    { pattern: "type.family", namespace: "default-font-family" },
    { pattern: "font-family.mono", namespace: "default-mono-font-family" },
    { pattern: "duration.base", namespace: "default-transition-duration" },
    { pattern: "easing.standard", namespace: "default-transition-timing-function" },
  ],
};
// Style Dictionary's own color transform rewrites to hex or rgb, which would undo OKLCH, so
// the transforms are listed and that one is left out. A fluid token holds plain lengths;
// renderforge/fluid-clamp writes its clamp() for the web, and a platform without it does not.
const transforms = [
  "renderforge/fluid-clamp",
  "attribute/cti",
  "name/kebab",
  "time/seconds",
  "fontFamily/css",
  "cubicBezier/css",
  "border/css/shorthand",
  "shadow/css/shorthand",
];

export default {
  source: [
    "tokens/scale/**/*.json",
    "tokens/primitive/**/*.json",
    "tokens/semantic/**/*.json",
    "tokens/component/**/*.json",
  ],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  hooks: {
    parsers: {
      "renderforge/chroma-scale": scale.parser,
      "renderforge/fluid-scale": fluidScaleParser,
    },
    transforms: { "renderforge/fluid-clamp": fluidClampTransform },
    preprocessors: { "renderforge/validate": validateTokens },
    formats: {
      "renderforge/manifest": manifestFormat,
      "renderforge/token-names": tokenNamesFormat,
      "renderforge/numbers": numbersFormat,
      "renderforge/hues": scale.huesFormat,
      "renderforge/recipes": recipesFormat,
      "renderforge/component-rules": componentRulesFormat,
      "renderforge/section-styles": sectionStylesFormat,
      "renderforge/section-style-names": sectionStyleNamesFormat,
      "renderforge/tailwind-theme": tailwindThemeFormat,
      "renderforge/spring-curves": springCurvesFormat(spring, HEADER),
    },
  },
  parsers: ["renderforge/chroma-scale", "renderforge/fluid-scale"],
  preprocessors: ["renderforge/validate"],
  platforms: {
    "web-css": {
      prefix: "cl",
      transforms,
      buildPath: "src/styles/",
      files: [
        {
          destination: "tokens.css",
          format: "css/variables",
          // A kind's own tokens are written with its rules, on its element.
          filter: (token) => tierOf(token.filePath) !== "component",
          options: { outputReferences: true },
        },
        { destination: "components.css", format: "renderforge/component-rules", options: recipes },
        {
          destination: "section-styles.css",
          format: "renderforge/section-styles",
          options: sectionStyles,
        },
        { destination: "theme.css", format: "renderforge/tailwind-theme", options: tailwind },
        { destination: "springs.css", format: "renderforge/spring-curves" },
      ],
    },
    "web-code": {
      prefix: "cl",
      transforms,
      buildPath: "src/lib/coldlight/generated/",
      files: [
        { destination: "token-names.ts", format: "renderforge/token-names" },
        { destination: "manifest.json", format: "renderforge/manifest" },
        { destination: "numbers.ts", format: "renderforge/numbers" },
        { destination: "hues.ts", format: "renderforge/hues" },
        { destination: "recipes.ts", format: "renderforge/recipes", options: recipes },
        {
          destination: "section-styles.ts",
          format: "renderforge/section-style-names",
          options: sectionStyles,
        },
      ],
    },
  },
};
