// The feature contract: the manifest every feature folder declares in feature.ts.
import { type } from "arktype";
import { declare, KebabName, seal, type Unit } from "./shared";

export const FeatureDeclaration = type({
  /** The domain folder this feature lives in. */
  domain: KebabName,
  /** The feature's own folder name. */
  name: KebabName,
  /** One sentence saying what the feature is for. Shown in generated indexes. */
  summary: "string >= 10",
}).onUndeclaredKey("reject");
export type FeatureDeclaration = typeof FeatureDeclaration.infer;

export type Feature = Unit<"feature"> & FeatureDeclaration;

export function defineFeature(declaration: FeatureDeclaration): Readonly<Feature> {
  const checked = declare("feature", FeatureDeclaration, declaration);
  return seal({ kind: "feature", ...checked });
}
