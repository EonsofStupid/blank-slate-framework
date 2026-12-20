// The media tool's config shape and its shared types. The config is project data and is kept
// outside this folder, at the project root.
import { type } from "arktype";

const Quality = "1 <= number.integer <= 100";

export const Config = type({
  /** First line of every generated text file, inside that file type's comment marks. */
  header: "string > 0",
  icons: {
    /** Folder of authored icons, one `.svg` per icon, named after it. */
    source: "string > 0",
    /** The generated registry: names, and what each icon draws. */
    output: "string > 0",
    /** Side of the square every icon is drawn on, in user units. */
    box: "number.integer > 0",
  },
  images: {
    /** Folder of authored images, one file per image, named after it. */
    source: "string > 0",
    /** Folder the encoded files are written to. It is served as `base`. */
    output: "string > 0",
    /** The address `output` is served at. */
    base: "string > 0",
    /** The generated manifest the app reads: sources by image name. */
    manifest: "string > 0",
    /** What the last build read and wrote, by content hash. The freshness check reads it. */
    lock: "string > 0",
    /** Widths written for every image, in pixels. A raster source is never enlarged. */
    widths: "(number.integer > 0)[] >= 1",
    quality: { avif: Quality, webp: Quality, jpeg: Quality },
  },
});
export type Config = typeof Config.infer;

export class MediaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaError";
  }
}

/** Every rule id this tool can report. The registry must hold an entry for each. */
export const RULE_IDS = [
  "media/icon-source",
  "media/image-source",
  "media/generated-fresh",
] as const;
export type RuleId = (typeof RULE_IDS)[number];

export interface Finding {
  ruleId: RuleId;
  file: string;
  line: number;
  message: string;
}

/** A name is one or more lowercase words joined by hyphens. No digits: a name is never a number. */
export const NAME = /^[a-z]+(-[a-z]+)*$/;

/** The formats a browser is offered first, best first; then the fallback every browser reads. */
export const MODERN = ["avif", "webp"] as const;
export type Format = (typeof MODERN)[number] | "jpeg" | "png";

export const MIME: Record<Format, string> = {
  avif: "image/avif",
  webp: "image/webp",
  jpeg: "image/jpeg",
  png: "image/png",
};
export const EXTENSION: Record<Format, string> = {
  avif: "avif",
  webp: "webp",
  jpeg: "jpg",
  png: "png",
};
