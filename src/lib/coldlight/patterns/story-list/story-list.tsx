import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Card, Grid, Heading, Link, Text } from "../../components";
import { Topic, TopicRail } from "../topic-rail";
import { examples } from "./story-list.examples";

const Story = type({
  title: "string > 0",
  /** Where the whole story is. */
  href: "string > 0",
  excerpt: "string",
  topics: Topic.array(),
  /** Quiet text after the topics, such as a writer and a date. */
  note: "string > 0",
});

const Props = type({
  /** The list's heading. Left out, the cards stand alone. */
  "title?": "string > 0",
  stories: Story.array(),
  /** How many cards sit side by side on a wide screen. */
  columns: "'two' | 'three'",
  /** A link under the cards to the rest of the list. */
  "more?": Topic,
  /** Said in place of the cards when there are none. Left out, an empty list draws no cards. */
  "empty?": "string > 0",
});
export type StoryListProps = typeof Props.infer;

/** The story list: a heading, then one card per story with its headline, excerpt and topics. */
export const storyListUi = defineUi({
  name: "StoryList",
  props: Props,
  render: ({ title, stories, columns, more, empty }) => (
    <>
      {title ? <Heading>{title}</Heading> : null}
      {stories.length === 0 && empty ? (
        <Text tone="muted">{empty}</Text>
      ) : (
        <Grid columns={columns}>
          {stories.map((story) => (
            <Card key={story.href} label={story.title}>
              <Heading level="section">
                <Link href={story.href}>{story.title}</Link>
              </Heading>
              <Text>{story.excerpt}</Text>
              <TopicRail topics={story.topics} note={story.note} />
            </Card>
          ))}
        </Grid>
      )}
      {more ? <Link href={more.href}>{more.label}</Link> : null}
    </>
  ),
  examples,
});
export const StoryList = storyListUi.Component;
