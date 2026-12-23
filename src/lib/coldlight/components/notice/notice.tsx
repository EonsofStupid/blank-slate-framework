import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { RECIPES } from "../../generated/recipes";
import { Box } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./notice.examples";

const Tone = type.enumerated(...RECIPES.notice.axes.tone);
const Props = type({ title: "string > 0", children: "string", "tone?": Tone });
export type NoticeProps = typeof Props.infer;
export const noticeUi = defineUi({
  name: "Notice",
  props: Props,
  render: (props) => (
    <div role="status">
      <Box
        look={renderForge({ kind: "notice", preset: props.tone ?? "info" })}
        layout="flex flex-col gap-1"
      >
        <Box as="span" look={renderForge({ kind: "notice", part: "title" })}>
          {props.title}
        </Box>
        <Box as="span" look={renderForge({ kind: "notice", part: "body" })}>
          {props.children}
        </Box>
      </Box>
    </div>
  ),
  examples,
});
export const Notice = noticeUi.Component;
