import { defineUtil } from "@/core/contracts";
import type { HueSpec } from "@/lib/coldlight/color/chroma";
import { hueDistance } from "@/lib/coldlight/color/hue-spacing";
import { HUE_NAME, type HueDraft, MAX_CHROMA } from "./schema";

/** The text of a number field as a chroma: 0 when it is not a number, held inside the range. */
export const chromaOf = defineUtil({
  name: "chromaOf",
  fn: (text: string): number => {
    const value = Number.parseFloat(text);
    return Number.isFinite(value) ? Math.min(MAX_CHROMA, Math.max(0, value)) : 0;
  },
  examples: [
    { args: ["0.2"], returns: 0.2 },
    { args: ["9"], returns: MAX_CHROMA },
    { args: ["-1"], returns: 0 },
    { args: [""], returns: 0 },
  ],
});

/** The text of a number field as an angle from 0 up to 360. */
export const angleOf = defineUtil({
  name: "angleOf",
  fn: (text: string): number => {
    const value = Number.parseFloat(text);
    return Number.isFinite(value) ? ((value % 360) + 360) % 360 : 0;
  },
  examples: [
    { args: ["7.5"], returns: 7.5 },
    { args: ["370"], returns: 10 },
    { args: ["-30"], returns: 330 },
    { args: ["x"], returns: 0 },
  ],
});

/** The registered hue closest to an angle, whatever its curves. Ties go to the first name. */
export const nearestHue = defineUtil({
  name: "nearestHue",
  fn: (hue: number, registry: Readonly<Record<string, HueSpec>>): string => {
    let best = "";
    let distance = Number.POSITIVE_INFINITY;
    for (const [name, spec] of Object.entries(registry)) {
      const away = hueDistance(hue, spec.hue);
      if (away < distance) {
        best = name;
        distance = away;
      }
    }
    return best;
  },
  examples: [
    {
      args: [352, { crimson: { hue: 0, maxChroma: 0.21 }, fuchsia: { hue: 345, maxChroma: 0.21 } }],
      returns: "fuchsia",
    },
    { args: [356, { crimson: { hue: 0, maxChroma: 0.21 } }], returns: "crimson" },
  ],
});

/** Why the token build would refuse this draft, or null when it would take it. */
export const refusal = defineUtil({
  name: "refusal",
  fn: (draft: HueDraft): string | null => {
    if (!HUE_NAME.test(draft.name)) return "A hue name uses lowercase letters, digits and hyphens.";
    if (draft.spec.maxChroma <= 0) return "Maximum chroma must be above 0.";
    return null;
  },
  examples: [
    { args: [{ name: "coral", spec: { hue: 22.5, maxChroma: 0.2 } }], returns: null },
    {
      args: [{ name: "Coral Red", spec: { hue: 22.5, maxChroma: 0.2 } }],
      returns: "A hue name uses lowercase letters, digits and hyphens.",
    },
    {
      args: [{ name: "coral", spec: { hue: 22.5, maxChroma: 0 } }],
      returns: "Maximum chroma must be above 0.",
    },
  ],
});

/** The entry that would go into `$chromaScale.hues`: the curves only when not the defaults. */
export const proposedEntry = defineUtil({
  name: "proposedEntry",
  fn: (draft: HueDraft): string => {
    const { hue, maxChroma, lightness, chroma } = draft.spec;
    const entry = {
      hue,
      maxChroma,
      ...(lightness && lightness !== "brand" ? { lightness } : {}),
      ...(chroma && chroma !== "linear-to-500" ? { chroma } : {}),
    };
    return `${JSON.stringify(draft.name)}: ${JSON.stringify(entry)
      .replace(/([{,:])/g, "$1 ")
      .replace(/}$/, " }")}`;
  },
  examples: [
    {
      args: [{ name: "coral", spec: { hue: 22.5, maxChroma: 0.2 } }],
      returns: '"coral": { "hue": 22.5, "maxChroma": 0.2 }',
    },
    {
      args: [
        {
          name: "ink",
          spec: { hue: 250, maxChroma: 0.02, lightness: "neutral", chroma: "flat" },
        },
      ],
      returns: '"ink": { "hue": 250, "maxChroma": 0.02, "lightness": "neutral", "chroma": "flat" }',
    },
    {
      args: [
        {
          name: "plain",
          spec: { hue: 10, maxChroma: 0.1, lightness: "brand", chroma: "linear-to-500" },
        },
      ],
      returns: '"plain": { "hue": 10, "maxChroma": 0.1 }',
    },
  ],
});
