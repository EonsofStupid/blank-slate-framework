import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Heading, List, Notice, Region, Text, TextField } from "@/lib/coldlight/components";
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
    <div className="flex flex-col gap-3">
      <TextField label="Name" value={name} onChange={setName} />
      <TextField label="Description" value={description} onChange={setDescription} />
      <Text level="caption" tone="muted">
        {`Address: /${kind}/${topic.slug} · ${topic.posts} ${topic.posts === 1 ? "post" : "posts"}`}
      </Text>
      <div className="flex flex-wrap gap-3">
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
    </div>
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
      {message ? (
        <Notice title="Update" tone="info">
          {message}
        </Notice>
      ) : null}
      <List
        label={words.many}
        items={topics.map((topic) => ({
          id: topic.id,
          label: topic.name,
          body: (
            <TopicCard topic={topic} kind={kind} busy={busy} onSave={onSave} onRemove={onRemove} />
          ),
        }))}
      />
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
