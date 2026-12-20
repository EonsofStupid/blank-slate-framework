import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { IMAGE_NAMES, IMAGES, type ImageName } from "../generated/images";
import { PicturePrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Source = type({ type: "string > 0", srcSet: "string > 0" });

const Props = type({
  /** What the picture shows. An empty string marks it as decoration. Never left out. */
  alt: "string",
  /** The picture's width and height, so the page keeps its space before the file arrives. */
  width: "number.integer > 0",
  height: "number.integer > 0",
  /** A picture the media build wrote, by name. Its sources come from the generated manifest. */
  "name?": type.enumerated(...IMAGE_NAMES),
  /** Or the sources themselves, as an image adapter resolves them: the fallback file first. */
  "src?": "string > 0",
  "srcSet?": "string > 0",
  /** Modern encodings, best first. They are offered before the fallback. */
  "sources?": Source.array(),
  /** How wide the picture is drawn, for the browser to pick a file: `(min-width: 40rem) 50vw, 100vw`. */
  "sizes?": "string > 0",
  /** Loads at once instead of when it nears the screen. For the first picture a person sees. */
  "eager?": "boolean",
  /** Crops to a token's ratio; `natural` keeps the file's own. */
  "ratio?": "'natural' | 'wide' | 'landscape' | 'square' | 'portrait'",
  "corner?": "'square' | 'soft' | 'round'",
}).narrow((props, context) =>
  props.name !== undefined || props.src !== undefined
    ? true
    : context.reject({ expected: "a name or a src", actual: "neither" }),
);

/** A picture: AVIF, then WebP, then a fallback every browser reads. Lazy unless told otherwise. */
export const imageUi = defineUi({
  name: "Image",
  props: Props,
  render: ({ name, src, srcSet, sources, ratio = "natural", corner = "soft", ...rest }) => {
    const built = name === undefined ? undefined : IMAGES[name as ImageName];
    return (
      <PicturePrimitive
        look={renderForge({ kind: "image", variants: { ratio, corner } })}
        layout="block h-auto max-w-full"
        sources={sources ?? built?.sources ?? []}
        src={src ?? built?.fallback.src ?? ""}
        srcSet={srcSet ?? built?.fallback.srcSet}
        {...rest}
      />
    );
  },
  examples: [
    {
      name: "dawn" as ImageName,
      alt: "Mountains at dawn under a pink sky",
      width: 960,
      height: 600,
      sizes: "(min-width: 64rem) 40rem, 100vw",
      eager: true,
    },
    { name: "tiles" as ImageName, alt: "", width: 480, height: 480, ratio: "square" as const },
    {
      name: "ripple" as ImageName,
      alt: "Coloured ripples",
      width: 960,
      height: 640,
      ratio: "wide" as const,
      corner: "round" as const,
    },
  ],
});
export const Image = imageUi.Component;
