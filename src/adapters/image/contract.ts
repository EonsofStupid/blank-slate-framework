/**
 * imageAdapter contract: turns an image's name into the files a browser can choose from.
 * The static provider reads what the media build wrote; an upload store or a CDN plugs in here.
 */
export interface ImageSource {
  /** A MIME type, for example "image/avif". */
  readonly type: string;
  /** Files and their pixel widths: "/media/a-320.avif 320w, /media/a-640.avif 640w". */
  readonly srcSet: string;
}

export interface ImageFallback extends ImageSource {
  /** The file a browser that reads none of the sources loads. */
  readonly src: string;
}

export interface ImageSources {
  readonly name: string;
  /** The largest file's size in pixels, for the width and height an image must declare. */
  readonly width: number;
  readonly height: number;
  /** Modern encodings, best first. */
  readonly sources: readonly ImageSource[];
  readonly fallback: ImageFallback;
}

export interface ImageAdapter {
  readonly provider: string;
  /** The sources for one image, or undefined when the provider has no image by that name. */
  resolve(name: string): Promise<ImageSources | undefined>;
  /** Every name the provider can resolve, sorted. */
  list(): Promise<string[]>;
}
