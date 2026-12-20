import { IMAGES } from "@/lib/coldlight/generated/images";
import type { ImageAdapter, ImageSources } from "../contract";

/** Serves the images the media build wrote into the public folder, from its manifest. */
export function createStaticImageAdapter(): ImageAdapter {
  const table: Readonly<Record<string, Omit<ImageSources, "name">>> = IMAGES;
  return {
    provider: "static",
    async resolve(name) {
      const image = Object.hasOwn(table, name) ? table[name] : undefined;
      return image ? structuredClone({ name, ...image }) : undefined;
    },
    async list() {
      return Object.keys(table).sort();
    },
  };
}
