import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The entries, in order. */
  items: type("unknown").as<ReactNode>().array().atLeastLength(1),
  /** `number` is an ordered list; `none` keeps the list but draws no marker. */
  "marker?": "'bullet' | 'number' | 'none'",
});

/** A list of entries. Numbered when the order matters. */
export const listUi = defineUi({
  name: "List",
  props: Props,
  render: ({ items, marker = "bullet" }) => (
    <Box
      as={marker === "number" ? "ol" : "ul"}
      look={renderForge({ kind: "list", variants: { marker } })}
      layout="flex flex-col"
      // Some browsers drop list semantics when the marker is hidden; the role puts them back.
      role={marker === "none" ? "list" : undefined}
    >
      {items.map((item, index) => (
        // Entries are given as a fixed list, so their place is their identity.
        // biome-ignore lint/suspicious/noArrayIndexKey: entries carry no id of their own
        <Box as="li" key={index} look={renderForge({ kind: "list", part: "item" })}>
          {item}
        </Box>
      ))}
    </Box>
  ),
  examples: [
    { items: ["Tokens", "Recipes", "Components"] },
    { items: ["Write the JSON", "Build the tokens", "Draw the kind"], marker: "number" },
    { items: ["No marker", "Still a list"], marker: "none" },
  ],
});
export const List = listUi.Component;
