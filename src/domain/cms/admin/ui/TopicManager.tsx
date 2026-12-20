import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Card, Heading, Region, Text, TextField } from "@/lib/coldlight/components";
import { Topic, type TopicDraft, TopicKind } from "../../content";
import { Callback, TOPIC_WORDS } from "../schema";

const Props = type({
  kind: TopicKind,
  topics: Topic.array(),
  message: "string",
  busy: "boolean",
  onSave: Callback.as<(draft: TopicDraft) => void>(),
  onRemove: Callback.as<(id: string) => void>(),
});
type Props = typeof Props.infer;

function TopicCard({
  topic,
  kind,
  busy,
  onSave,
  onRemove,
}: { topic: Topic } & Omit<Props, "topics" | "message">) {
  const [name, setName] = useState(topic.name);
  const [description, setDescription] = useState(topic.description);
  const [sure, setSure] = useState(false);
  return (
    <Card label={topic.name}>
      <TextField label="Name" value={name} onChange={setName} />
      <TextField label="Description" value={description} onChange={setDescription} />
      <Text level="caption" tone="muted">
        {`Address: /${kind}/${topic.slug} · ${topic.posts} ${topic.posts === 1 ? "post" : "posts"}`}
      </Text>
      <div className="flex flex-wrap gap-inline-base">
        <Button
          isDisabled={busy}
          onPress={() => onSave({ id: topic.id, kind, name, slug: topic.slug, description })}
        >
          {`Save ${topic.name}`}
        </Button>
        <Button isDisabled={busy} onPress={() => (sure ? onRemove(topic.id) : setSure(true))}>
          {sure ? `Yes, delete ${topic.name}` : `Delete ${topic.name}`}
        </Button>
      </div>
    </Card>
  );
}

function TopicsView({ kind, topics, message, busy, onSave, onRemove }: Props) {
  const words = TOPIC_WORDS[kind];
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  return (
    <>
      <Heading level="display">{words.many}</Heading>
      <Region label={`Add a ${words.one}`}>
        <Heading level="section">{`Add a ${words.one}`}</Heading>
        <TextField label="Name" value={name} onChange={setName} />
        <TextField label="Description" value={description} onChange={setDescription} />
        <Button
          tone="accent"
          isDisabled={busy}
          onPress={() => {
            onSave({ kind, name, slug: "", description });
            setName("");
            setDescription("");
          }}
        >
          {`Add ${words.one}`}
        </Button>
      </Region>
      <Text level="label" tone="warning" live>
        {message}
      </Text>
      <ul className="flex w-full flex-col gap-block-base">
        {topics.map((topic) => (
          <li key={topic.id}>
            <TopicCard topic={topic} kind={kind} busy={busy} onSave={onSave} onRemove={onRemove} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** Categories, or tags: add one, rename one, delete one. */
export const TopicManager = defineUi({
  name: "TopicManager",
  props: Props,
  render: TopicsView,
  examples: [
    {
      kind: "category",
      topics: [{ id: "1", name: "News", slug: "news", description: "What happened.", posts: 3 }],
      message: "",
      busy: false,
      onSave: () => {},
      onRemove: () => {},
    },
  ],
});
