// The one file that needs the image library. Everything else in the tool works without it:
// the freshness check compares content hashes and never decodes or encodes a pixel.
import { type Format, MediaError } from "./schema.ts";

export interface Described {
  width: number;
  height: number;
  /** True when the source has transparency, so the fallback must keep it. */
  alpha: boolean;
}

export interface Encoded extends Described {
  data: Uint8Array;
}

export interface Encoder {
  /** Reads a source's pixel size. For a vector source it is the size the file declares. */
  describe(source: Uint8Array): Promise<Described>;
  /** Writes the source at one width in one format. `vector` sources are drawn at that width. */
  encode(
    source: Uint8Array,
    options: { width: number; format: Format; quality: number; vector: boolean },
  ): Promise<Encoded>;
}

/** Loads sharp and wraps it. Throws a MediaError naming the package when it cannot be loaded. */
export async function loadEncoder(): Promise<Encoder> {
  let sharp: typeof import("sharp").default;
  try {
    sharp = (await import("sharp")).default;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new MediaError(
      `The image library "sharp" could not be loaded, so no image can be encoded: ${reason}`,
    );
  }
  const describe: Encoder["describe"] = async (source) => {
    const meta = await sharp(source).metadata();
    if (!meta.width || !meta.height) throw new MediaError("The image has no pixel size.");
    return { width: meta.width, height: meta.height, alpha: meta.hasAlpha === true };
  };
  return {
    describe,
    async encode(source, { width, format, quality, vector }) {
      // A vector source is drawn at the width asked for, not drawn small and then enlarged.
      const declared = vector ? (await describe(source)).width : width;
      const density = vector ? Math.min(2400, Math.ceil((72 * width) / declared)) : undefined;
      const image = sharp(source, density ? { density } : {}).resize({
        width,
        withoutEnlargement: !vector,
      });
      const written =
        format === "avif"
          ? image.avif({ quality })
          : format === "webp"
            ? image.webp({ quality })
            : format === "png"
              ? image.png({ compressionLevel: 9 })
              : image.flatten({ background: "#ffffff" }).jpeg({ quality, mozjpeg: true });
      const { data, info } = await written.toBuffer({ resolveWithObject: true });
      return {
        data: new Uint8Array(data),
        width: info.width,
        height: info.height,
        alpha: info.channels === 4,
      };
    },
  };
}
