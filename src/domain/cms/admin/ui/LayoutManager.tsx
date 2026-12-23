import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Card, Heading, Notice, Select, Text, TextField } from "@/lib/coldlight/components";
import {
  type LayoutSection,
  LayoutsData,
  type LayoutView,
  SECTIONS_FOR,
  type SectionKind,
} from "../../content";
import {
  Callback,
  EXAMPLE_LAYOUTS,
  newSection,
  restyled,
  SECTION_WORDS,
  STYLE_CHOICES,
} from "../schema";

const Props = type({
  data: LayoutsData,
  message: "string",
  busy: "boolean",
  onSave: Callback.as<(pageType: string, sections: LayoutSection[]) => void>(),
});
type Props = typeof Props.infer;

const LISTS: readonly SectionKind[] = [
  "featured-grid",
  "latest-list",
  "category-block",
  "related-posts",
];
const UNTITLED: readonly SectionKind[] = ["post-header", "post-body", "archive-header"];

function LayoutForm({
  layout,
  categories,
  busy,
  onSave,
}: { layout: LayoutView; categories: Props["data"]["categories"] } & Pick<
  Props,
  "busy" | "onSave"
>) {
  const [sections, setSections] = useState<LayoutSection[]>(layout.sections);
  const allowed = SECTIONS_FOR[layout.pageType];
  const [adding, setAdding] = useState<SectionKind>(allowed[0] ?? "latest-list");
  const change = (id: string, patch: Partial<LayoutSection>) =>
    setSections(sections.map((one) => (one.id === id ? { ...one, ...patch } : one)));
  const move = (index: number, by: number) => {
    const moved = [...sections];
    const [section] = moved.splice(index, 1);
    if (section) moved.splice(index + by, 0, section);
    setSections(moved);
  };
  const add = () => {
    let number = sections.length + 1;
    while (sections.some((one) => one.id === `${adding}-${number}`)) number += 1;
    const first = categories[0]?.slug;
    setSections([
      ...sections,
      newSection(`${adding}-${number}`, adding, {
        ...(LISTS.includes(adding) ? { count: 3 } : {}),
        ...(adding === "category-block" && first ? { term: first } : {}),
      }),
    ]);
  };
  return (
    <>
      <ul className="flex w-full flex-col gap-3">
        {sections.map((section, index) => {
          const name = SECTION_WORDS[section.kind];
          const place = `Section ${index + 1}`;
          return (
            <li key={section.id}>
              <Card label={`${place}: ${name}`}>
                <Heading level="section">{`${place}: ${name}`}</Heading>
                <Select
                  label={`${place} style`}
                  options={STYLE_CHOICES}
                  selected={section.style}
                  onSelect={(chosen) => change(section.id, restyled(section, chosen))}
                />
                {UNTITLED.includes(section.kind) ? null : (
                  <TextField
                    label={`${place} heading`}
                    value={section.title ?? ""}
                    onChange={(title) => change(section.id, { title })}
                  />
                )}
                {section.kind === "category-block" && categories.length > 0 ? (
                  <Select
                    label={`${place} category`}
                    options={categories.map((one) => ({ id: one.slug, label: one.name }))}
                    selected={section.term ?? categories[0]?.slug ?? ""}
                    onSelect={(term) => change(section.id, { term })}
                  />
                ) : null}
                {LISTS.includes(section.kind) ? (
                  <Select
                    label={`${place} number of posts`}
                    options={[2, 3, 4, 6, 8, 12].map((count) => ({
                      id: String(count),
                      label: String(count),
                    }))}
                    selected={String(section.count ?? 3)}
                    onSelect={(count) => change(section.id, { count: Number(count) })}
                  />
                ) : null}
                <div className="flex flex-wrap gap-3">
                  <Button isDisabled={index === 0} onPress={() => move(index, -1)}>
                    {`Move ${place.toLowerCase()} up`}
                  </Button>
                  <Button isDisabled={index === sections.length - 1} onPress={() => move(index, 1)}>
                    {`Move ${place.toLowerCase()} down`}
                  </Button>
                  <Button
                    onPress={() => setSections(sections.filter((one) => one.id !== section.id))}
                  >
                    {`Remove ${place.toLowerCase()}`}
                  </Button>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label="Section to add"
          options={allowed.map((kind) => ({ id: kind, label: SECTION_WORDS[kind] }))}
          selected={adding}
          onSelect={(kind) => setAdding(kind as SectionKind)}
        />
        <Button onPress={add}>Add section</Button>
        <Button tone="accent" isDisabled={busy} onPress={() => onSave(layout.pageType, sections)}>
          Save this layout
        </Button>
      </div>
    </>
  );
}

function LayoutsView({ data, message, busy, onSave }: Props) {
  const [chosen, setChosen] = useState(data.layouts[0]?.pageType ?? "home");
  const layout = data.layouts.find((one) => one.pageType === chosen);
  return (
    <>
      <Heading level="display">Layouts</Heading>
      <Text>
        Each kind of page is a list of sections. Pick a style for each, and put them in order.
      </Text>
      {data.layouts.length > 0 ? (
        <Select
          label="Kind of page"
          options={data.layouts.map((one) => ({ id: one.pageType, label: one.name }))}
          selected={chosen}
          onSelect={(pageType) => setChosen(pageType as LayoutView["pageType"])}
        />
      ) : null}
      {layout ? (
        <LayoutForm
          key={layout.pageType}
          layout={layout}
          categories={data.categories}
          busy={busy}
          onSave={onSave}
        />
      ) : null}
      {message ? (
        <Notice title="Update" tone="info">
          {message}
        </Notice>
      ) : null}
    </>
  );
}

/** How each kind of page is laid out: its sections, their order and the style of each. */
export const LayoutManager = defineUi({
  name: "LayoutManager",
  props: Props,
  render: LayoutsView,
  examples: [
    {
      data: EXAMPLE_LAYOUTS,
      message: "",
      busy: false,
      onSave: () => {},
    },
  ],
});
