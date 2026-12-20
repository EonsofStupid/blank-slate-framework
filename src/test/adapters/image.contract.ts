import { describe, expect, it } from "vitest";

import type { ImageAdapter } from "@/adapters/image";

const WIDTH = /^(\S+) (\d+)w$/;
const entries = (srcSet: string) =>
  srcSet.split(", ").map((entry) => {
    const match = WIDTH.exec(entry);
    return { file: match?.[1] ?? "", width: Number(match?.[2] ?? Number.NaN) };
  });

/** Every imageAdapter provider must pass this suite. */
export function describeImageContract(provider: string, create: () => ImageAdapter) {
  describe(`imageAdapter contract: ${provider}`, () => {
    it("reports its provider id", () => {
      expect(create().provider).toBe(provider);
    });

    it("lists at least one image, sorted, with no name twice", async () => {
      const names = await create().list();
      expect(names.length).toBeGreaterThan(0);
      expect(names).toEqual([...new Set(names)].sort());
    });

    it("resolves every listed name to AVIF, then WebP, then a fallback, with a pixel size", async () => {
      const images = create();
      for (const name of await images.list()) {
        const image = await images.resolve(name);
        expect(image?.name, name).toBe(name);
        if (!image) continue;
        expect(image.sources.map((source) => source.type)).toEqual(["image/avif", "image/webp"]);
        expect(["image/jpeg", "image/png"]).toContain(image.fallback.type);
        expect(Number.isInteger(image.width) && image.width > 0).toBe(true);
        expect(Number.isInteger(image.height) && image.height > 0).toBe(true);
        for (const set of [...image.sources, image.fallback]) {
          const widths = entries(set.srcSet).map((entry) => entry.width);
          expect(
            widths.every((width) => width > 0),
            set.srcSet,
          ).toBe(true);
          expect(widths).toEqual([...widths].sort((a, b) => a - b));
          expect(Math.max(...widths)).toBe(image.width);
        }
        expect(entries(image.fallback.srcSet).map((entry) => entry.file)).toContain(
          image.fallback.src,
        );
      }
    });

    it("resolves a name it does not hold, or an inherited key, to undefined", async () => {
      const images = create();
      expect(await images.resolve("no-such-image")).toBeUndefined();
      expect(await images.resolve("constructor")).toBeUndefined();
      expect(await images.resolve("toString")).toBeUndefined();
    });

    it("hands out copies: changing one result changes nothing the provider holds", async () => {
      const images = create();
      const [name = ""] = await images.list();
      const first = await images.resolve(name);
      if (first) (first.sources as unknown as { type: string }[])[0] = { type: "changed" };
      const second = await images.resolve(name);
      expect(second?.sources[0]?.type).toBe("image/avif");
    });
  });
}
