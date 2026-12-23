import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Link, Text } from "../../components";
import { examples } from "./topic-rail.examples";

export const Topic = type({ label: "string > 0", href: "string > 0" });

const Props = type({
  /** What the row lists, such as "Tags". Left out, the links stand alone. */
  "label?": "string > 0",
  topics: Topic.array(),
  /** Quiet text after the links, such as a writer and a date. */
  "note?": "string > 0",
});
export type TopicRailProps = typeof Props.infer;

/** The topic rail: one wrapping row of links to topics, with an optional label and note. */
export const topicRailUi = defineUi({
  name: "TopicRail",
  props: Props,
  render: ({ label, topics, note }) => (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {label ? <Text level="label">{label}</Text> : null}
      {topics.map((topic) => (
        <Link key={topic.href} href={topic.href}>
          {topic.label}
        </Link>
      ))}
      {note ? (
        <Text level="caption" tone="muted">
          {note}
        </Text>
      ) : null}
    </div>
  ),
  examples,
});
export const TopicRail = topicRailUi.Component;
