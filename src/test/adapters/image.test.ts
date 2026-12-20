// @vitest-environment node
// Registering a provider puts it under the contract suite. The static provider is also proved
// against the files on disk: every file it names was written by the media build.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { createImageAdapter, imageProviderIds } from "@/adapters/image";
import { UnknownProviderError } from "@/adapters/shared";
import { IMAGE_NAMES } from "@/lib/coldlight/generated/images";

import { describeImageContract } from "./image.contract";

for (const id of imageProviderIds) describeImageContract(id, () => createImageAdapter(id));

describe("imageAdapter registry", () => {
  it("ships the memory reference provider and the static provider", () => {
    expect(imageProviderIds).toEqual(["memory", "static"]);
  });

  it("refuses a provider id that is not registered and names the known ones", () => {
    expect(() => createImageAdapter("cdn")).toThrow(UnknownProviderError);
    expect(() => createImageAdapter("cdn")).toThrow(/Registered: memory, static/);
  });
});

describe("imageAdapter static provider", () => {
  it("lists exactly the images the media build wrote", async () => {
    expect(await createImageAdapter("static").list()).toEqual([...IMAGE_NAMES].sort());
  });

  it("names only files that exist in the public folder", async () => {
    const images = createImageAdapter("static");
    for (const name of await images.list()) {
      const image = await images.resolve(name);
      const sets = [...(image?.sources ?? []), image?.fallback];
      const files = sets.flatMap((set) =>
        (set?.srcSet ?? "").split(", ").map((entry) => entry.split(" ")[0] ?? ""),
      );
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
    }
  });
});
