import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
});

/** Say in one sentence what a avatar is for. Its look is in tokens/recipes/avatar.json. */
export const avatarUi = defineUi({
  name: "Avatar",
  props: Props,
  render: ({ children }) => <Box look={renderForge({ kind: "avatar" })}>{children}</Box>,
  examples: [{ children: "A avatar" }],
});
export const Avatar = avatarUi.Component;
