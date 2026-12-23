import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Badge, Heading, Link, List, Text } from "@/lib/coldlight/components";
import { dayOf, EntryKind, EntrySummary } from "../../content";
import { CONTENT_WORDS } from "../schema";

const Props = type({ kind: EntryKind, items: EntrySummary.array() });

/** Every post, or every page, newest change first, with a link to write a new one. */
export const EntryList = defineUi({
  name: "EntryList",
  props: Props,
  render: ({ kind, items }: typeof Props.infer) => {
    const words = CONTENT_WORDS[kind];
    const base = `/admin/content/${words.segment}`;
    return (
      <>
        <Heading level="display">{words.many}</Heading>
        <Link href={`${base}/new`}>{`Write a new ${words.one}`}</Link>
        {items.length === 0 ? <Text tone="muted">{`No ${words.segment} yet.`}</Text> : null}
        <List
          label={words.many}
          items={items.map((item) => ({
            id: item.id,
            label: item.title,
            body: (
              <div className="flex flex-col gap-2">
                <Link href={`${base}/${item.id}`}>{item.title}</Link>
                <Badge tone={item.status === "published" ? "positive" : "neutral"}>
                  {item.status === "published" ? "Published" : "Draft"}
                </Badge>
                <Text level="caption" tone="muted">
                  {[`Changed ${dayOf.fn(item.updated)}`, item.author].filter(Boolean).join(" · ")}
                </Text>
              </div>
            ),
          }))}
        />
      </>
    );
  },
  examples: [
    {
      kind: "post",
      items: [
        {
          id: "1",
          title: "A post",
          slug: "a-post",
          status: "draft",
          updated: "2026-12-20T12:00:00.000Z",
          author: "A Writer",
        },
      ],
    },
    { kind: "page", items: [] },
  ],
});
