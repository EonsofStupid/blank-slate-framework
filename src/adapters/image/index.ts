import { createRegistry } from "../shared";
import type { ImageAdapter } from "./contract";
import { createMemoryImageAdapter } from "./providers/memory";
import { createStaticImageAdapter } from "./providers/static";

export type { ImageAdapter, ImageFallback, ImageSource, ImageSources } from "./contract";

const registry = createRegistry<ImageAdapter>("image", {
  memory: createMemoryImageAdapter,
  static: createStaticImageAdapter,
});

/** Ids accepted by createImageAdapter. */
export const imageProviderIds = registry.ids;

/** Builds the imageAdapter for the provider named by configuration. */
export function createImageAdapter(provider: string): ImageAdapter {
  return registry.create(provider);
}
