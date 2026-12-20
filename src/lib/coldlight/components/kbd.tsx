import { type } from "arktype";
import { Fragment } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The keys pressed together, in order: `["Ctrl", "Shift", "Q"]`. */
  keys: type("string > 0").array().atLeastLength(1),
});

/** Keys to press, each its own key inside one combination, as HTML nests them. */
export const kbdUi = defineUi({
  name: "Kbd",
  props: Props,
  render: ({ keys }) => (
    <Box as="kbd" look={renderForge({ kind: "kbd" })} layout="inline-flex items-center">
      {keys.map((key, index) => (
        <Fragment key={key}>
          {index > 0 ? "+" : null}
          <Box as="kbd" look={renderForge({ kind: "kbd", part: "key" })}>
            {key}
          </Box>
        </Fragment>
      ))}
    </Box>
  ),
  examples: [{ keys: ["Enter"] }, { keys: ["Ctrl", "Shift", "Q"] }],
});
export const Kbd = kbdUi.Component;
