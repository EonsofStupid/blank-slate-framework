import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Card, Heading, Link, Text } from "@/lib/coldlight/components";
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
        <ul className="flex w-full flex-col gap-block-base">
          {items.map((item) => (
            <li key={item.id}>
              <Card label={item.title}>
                <Link href={`${base}/${item.id}`}>{item.title}</Link>
                <Text level="caption" tone="muted">
                  {[
                    item.status === "published" ? "Published" : "Draft",
                    `Changed ${dayOf.fn(item.updated)}`,
                    item.author,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </Card>
            </li>
          ))}
        </ul>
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
