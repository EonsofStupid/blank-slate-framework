import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import {
  Button,
  CheckboxGroup,
  Heading,
  Link,
  Notice,
  Region,
  Select,
  Switch,
  Text,
  TextArea,
  TextField,
} from "@/lib/coldlight/components";
import { EditorData, type EntryDraft, type FieldDef } from "../../content";
import { Callback, CONTENT_WORDS } from "../schema";

const Props = type({
  data: EditorData,
  /** What the last save answered. */
  message: "string",
  busy: "boolean",
  onSave: Callback.as<(draft: EntryDraft) => void>(),
  "onRemove?": Callback.as<() => void>(),
});

type Value = EntryDraft["fields"][string];

function CustomField({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: Value | undefined;
  onChange: (value: Value) => void;
}) {
  const label = field.required ? `${field.label} (needed)` : field.label;
  const shown = value === undefined || value === null ? "" : String(value);
  switch (field.type) {
    case "yes_no":
      return <Switch label={label} isSelected={value === true} onChange={onChange} />;
    case "choice":
      return (
        <Select
          label={label}
          options={[
            { id: "-", label: "Not chosen" },
            ...field.options.map((option) => ({ id: option, label: option })),
          ]}
          selected={shown || "-"}
          onSelect={(id) => onChange(id === "-" ? null : id)}
        />
      );
    case "number":
      return (
        <TextField
          label={label}
          value={shown}
          numeric
          onChange={(next) =>
            onChange(next === "" || Number.isNaN(Number(next)) ? null : Number(next))
          }
        />
      );
    case "long_text":
      return <TextArea label={label} value={shown} onChange={onChange} />;
    default:
      return <TextField label={label} value={shown} onChange={onChange} />;
  }
}

function Picker({
  label,
  choices,
  chosen,
  onToggle,
}: {
  label: string;
  choices: EditorData["categories"];
  chosen: readonly string[];
  onToggle: (id: string) => void;
}) {
  if (choices.length === 0) return null;
  return (
    <CheckboxGroup
      label={label}
      options={choices.map((choice) => ({ id: choice.id, label: choice.name }))}
      value={[...chosen]}
      onChange={(next) => {
        for (const id of new Set([...chosen, ...next])) {
          if (chosen.includes(id) !== next.includes(id)) onToggle(id);
        }
      }}
    />
  );
}

function EditorView({ data, message, busy, onSave, onRemove }: typeof Props.infer) {
  const [draft, setDraft] = useState(data.draft);
  const [sure, setSure] = useState(false);
  const words = CONTENT_WORDS[draft.kind];
  const set = (patch: Partial<EntryDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const toggle = (id: string) =>
    set({
      termIds: draft.termIds.includes(id)
        ? draft.termIds.filter((one) => one !== id)
        : [...draft.termIds, id],
    });
  const groups = [...new Set(data.fields.map((field) => field.group))];
  return (
    <>
      <Heading level="display">{draft.id ? `Edit ${words.one}` : `New ${words.one}`}</Heading>
      <Link href={`/admin/content/${words.segment}`}>{`Back to ${words.segment}`}</Link>
      <Region label="What it says">
        <TextField label="Title" value={draft.title} onChange={(title) => set({ title })} />
        <TextField
          label="Address (leave empty to make one from the title)"
          value={draft.slug}
          onChange={(slug) => set({ slug })}
        />
        <TextArea
          label="Summary, shown in lists"
          value={draft.excerpt}
          onChange={(excerpt) => set({ excerpt })}
          size="short"
        />
        <TextArea
          label="Text. Leave an empty line between paragraphs; start a line with ## for a heading"
          value={draft.body}
          onChange={(body) => set({ body })}
          size="tall"
        />
      </Region>
      <Region label="Where it shows">
        <Select
          label="Who can see it"
          options={[
            { id: "draft", label: "Draft: only editors" },
            { id: "published", label: "Published: everyone" },
          ]}
          selected={draft.status}
          onSelect={(status) => set({ status: status === "published" ? "published" : "draft" })}
        />
        {draft.kind === "post" ? (
          <>
            <Select
              label="Author"
              options={[
                { id: "-", label: "No author" },
                ...data.authors.map((author) => ({ id: author.id, label: author.name })),
              ]}
              selected={draft.authorId || "-"}
              onSelect={(id) => set({ authorId: id === "-" ? "" : id })}
            />
            <Switch
              label="Show in top stories"
              isSelected={draft.featured}
              onChange={(featured) => set({ featured })}
            />
            <Picker
              label="Categories"
              choices={data.categories}
              chosen={draft.termIds}
              onToggle={toggle}
            />
            <Picker label="Tags" choices={data.tags} chosen={draft.termIds} onToggle={toggle} />
          </>
        ) : null}
      </Region>
      {groups.map((group) => (
        <Region key={group} label={group}>
          <Heading level="section">{group}</Heading>
          {data.fields
            .filter((field) => field.group === group)
            .map((field) => (
              <div key={field.key} className="flex w-full flex-col gap-1">
                <CustomField
                  field={field}
                  value={draft.fields[field.key]}
                  onChange={(value) => set({ fields: { ...draft.fields, [field.key]: value } })}
                />
                {field.help ? (
                  <Text level="caption" tone="muted">
                    {field.help}
                  </Text>
                ) : null}
              </div>
            ))}
        </Region>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button tone="accent" isDisabled={busy} onPress={() => onSave(draft)}>
          Save
        </Button>
        {onRemove ? (
          <Button isDisabled={busy} onPress={() => (sure ? onRemove() : setSure(true))}>
            {sure ? `Yes, delete this ${words.one}` : "Delete"}
          </Button>
        ) : null}
        {message ? (
          <Notice title="Update" tone="info">
            {message}
          </Notice>
        ) : null}
      </div>
    </>
  );
}

/** The form for one post or page: its words, where it shows, its topics and its custom fields. */
export const EntryEditor = defineUi({
  name: "EntryEditor",
  props: Props,
  render: EditorView,
  examples: [
    {
      data: {
        draft: {
          id: "1",
          kind: "post",
          title: "A post",
          slug: "a-post",
          excerpt: "",
          body: "",
          status: "draft",
          authorId: "",
          featured: false,
          fields: { kind: "News" },
          termIds: ["c1"],
        },
        authors: [{ id: "a1", name: "A Writer" }],
        categories: [{ id: "c1", name: "News" }],
        tags: [{ id: "t1", name: "Weekend" }],
        fields: [
          {
            key: "kind",
            label: "Kind of story",
            type: "choice",
            required: true,
            options: ["News"],
            help: "",
            group: "Story details",
          },
          {
            key: "minutes",
            label: "Minutes to read",
            type: "number",
            required: false,
            options: [],
            help: "A whole number.",
            group: "Story details",
          },
          {
            key: "paid",
            label: "Paid for",
            type: "yes_no",
            required: false,
            options: [],
            help: "",
            group: "Story details",
          },
          {
            key: "note",
            label: "Note",
            type: "long_text",
            required: false,
            options: [],
            help: "",
            group: "Story details",
          },
        ],
      },
      message: "",
      busy: false,
      onSave: () => {},
      onRemove: () => {},
    },
  ],
});
