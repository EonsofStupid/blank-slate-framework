import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Box, PortraitPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** Whose picture it is. Read by screen readers, and the source of the initials. */
  name: "string > 0",
  /** The picture's address. Without one, the initials are drawn. */
  "src?": "string > 0",
  "size?": "'small' | 'medium' | 'large'",
});

/** The first letter of the first two words, as capitals. */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

/** A person or a thing shown as a small round picture, or its initials when there is none. */
export const avatarUi = defineUi({
  name: "Avatar",
  props: Props,
  render: ({ name, src, size = "medium" }) => (
    <Box
      as="span"
      look={renderForge({ kind: "avatar", variants: { size } })}
      layout="inline-flex shrink-0 items-center justify-center"
      role="img"
      label={name}
    >
      {src ? (
        <PortraitPrimitive look={renderForge({ kind: "avatar", part: "image" })} src={src} />
      ) : (
        <Box as="span" look={renderForge({ kind: "avatar", part: "initials" })} hidden>
          {initialsOf(name)}
        </Box>
      )}
    </Box>
  ),
  examples: [
    { name: "Ada Lovelace" },
    { name: "Grace Hopper", size: "small" },
    { name: "Alan Turing", size: "large" },
    { name: "Dawn", src: "/media/dawn-320.png" },
  ],
});
export const Avatar = avatarUi.Component;
