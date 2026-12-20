import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** A short heading for the message. */
  "title?": "string > 0",
  /** What kind of news it is. */
  "tone?": "'info' | 'success' | 'warning' | 'danger'",
});

const look = (part: string) => renderForge({ kind: "alert", part });

/**
 * A callout that stays on the page. It is a `status` region, so a message put in it is read out
 * politely; it never takes focus and is not a dialog or a toast.
 */
export const alertUi = defineUi({
  name: "Alert",
  props: Props,
  render: ({ children, title, tone = "info" }) => (
    <Box
      look={renderForge({ kind: "alert", variants: { tone } })}
      layout="flex flex-col"
      role="status"
    >
      {title ? (
        <Box as="p" look={look("title")}>
          {title}
        </Box>
      ) : null}
      <Box look={look("body")}>{children}</Box>
    </Box>
  ),
  examples: [
    { children: "The import runs every night at two." },
    { children: "Every check passed.", title: "Saved", tone: "success" },
    { children: "Two tokens have no contrast pair.", title: "Check the palette", tone: "warning" },
    { children: "The build stopped at RF300.", title: "Build failed", tone: "danger" },
  ],
});
export const Alert = alertUi.Component;
