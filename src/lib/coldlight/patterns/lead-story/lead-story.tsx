import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Heading, Text } from "../../components";
import { Topic, TopicRail } from "../topic-rail";
import { examples } from "./lead-story.examples";

const Props = type({
  title: "string > 0",
  "subtitle?": "string > 0",
  /** Links under the headline: the story's topics, then its writer. */
  "topics?": Topic.array(),
  /** Quiet text after the links, such as the date. */
  "note?": "string > 0",
});
export type LeadStoryProps = typeof Props.infer;

/** The lead story: the page's biggest headline, a line under it, and where the story belongs. */
export const leadStoryUi = defineUi({
  name: "LeadStory",
  props: Props,
  render: ({ title, subtitle, topics = [], note }) => (
    <>
      <Heading level="display">{title}</Heading>
      {subtitle ? <Text level="heading">{subtitle}</Text> : null}
      {topics.length > 0 || note ? <TopicRail topics={topics} {...(note ? { note } : {})} /> : null}
    </>
  ),
  examples,
});
export const LeadStory = leadStoryUi.Component;
