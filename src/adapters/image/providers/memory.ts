import type { ImageAdapter, ImageSources } from "../contract";

/** One picture in two widths, so the provider is never empty. */
const SAMPLE: readonly ImageSources[] = [
  {
    name: "sample",
    width: 640,
    height: 480,
    sources: [
      { type: "image/avif", srcSet: "/memory/sample-320.avif 320w, /memory/sample-640.avif 640w" },
      { type: "image/webp", srcSet: "/memory/sample-320.webp 320w, /memory/sample-640.webp 640w" },
    ],
    fallback: {
      type: "image/jpeg",
      src: "/memory/sample-640.jpg",
      srcSet: "/memory/sample-320.jpg 320w, /memory/sample-640.jpg 640w",
    },
  },
];

/** In-process reference provider. Used by tests and local work. */
export function createMemoryImageAdapter(seed: readonly ImageSources[] = SAMPLE): ImageAdapter {
  const images = new Map(seed.map((image) => [image.name, structuredClone(image)]));
  return {
    provider: "memory",
    async resolve(name) {
      const image = images.get(name);
      return image ? structuredClone(image) : undefined;
    },
    async list() {
      return [...images.keys()].sort();
    },
  };
}
