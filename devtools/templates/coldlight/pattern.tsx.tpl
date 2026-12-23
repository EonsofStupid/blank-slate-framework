import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Heading, Region, Text } from "../../components";
import { examples } from "./{{name}}.examples";

const Props = type({
  /** The section's name: its heading, and what screen readers call it. */
  title: "string > 0",
  "lead?": "string > 0",
});
export type {{Name}}Props = typeof Props.infer;

/** The {{name}} pattern: a section-sized composition of components. Say here what it is for. */
export const {{camel}}Ui = defineUi({
  name: "{{Name}}",
  props: Props,
  render: ({ title, lead }) => (
    <Region label={title}>
      <Heading>{title}</Heading>
      {lead ? <Text>{lead}</Text> : null}
    </Region>
  ),
  examples,
});
export const {{Name}} = {{camel}}Ui.Component;
