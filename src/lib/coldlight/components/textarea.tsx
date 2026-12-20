import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { TextareaPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  label: "string > 0",
  /** A line under the field, read out after the label. */
  "description?": "string > 0",
  /** The text, held by the caller. Left out, the field keeps its own. */
  "value?": "string",
  "onChange?": type("Function").as<(value: string) => void>(),
  /** How many lines are shown before it scrolls. */
  "rows?": "1 <= number.integer <= 40",
  "isDisabled?": "boolean",
});

/** A labelled field for several lines of text. */
export const textareaUi = defineUi({
  name: "Textarea",
  props: Props,
  render: ({ label, description, value, onChange, rows = 4, isDisabled }) => (
    <TextareaPrimitive
      look={renderForge({ kind: "textarea" })}
      labelLook={renderForge({ kind: "textarea", part: "label" })}
      controlLook={renderForge({ kind: "textarea", part: "control" })}
      descriptionLook={renderForge({ kind: "textarea", part: "description" })}
      layout="flex flex-col gap-block-tight"
      label={label}
      description={description}
      value={value}
      onChange={onChange}
      rows={rows}
      isDisabled={isDisabled}
    />
  ),
  examples: [
    { label: "Message" },
    { label: "Notes", description: "Only you can see these.", rows: 6 },
    { label: "Archived", value: "Read only now.", isDisabled: true },
  ],
});
export const Textarea = textareaUi.Component;
