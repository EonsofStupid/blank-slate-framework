import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Card, Grid, Heading, Link, Text } from "@/lib/coldlight/components";
import { Overview } from "../../content";

const Props = type({ overview: Overview });

/** The first admin screen: how much is on the site, and where to go to change it. */
export const OverviewPanel = defineUi({
  name: "OverviewPanel",
  props: Props,
  render: ({ overview }) => {
    const cards = [
      {
        label: "Posts",
        count: overview.posts,
        note: `${overview.drafts} not published yet`,
        href: "/admin/content/posts",
      },
      {
        label: "Pages",
        count: overview.pages,
        note: "Such as About and Contact",
        href: "/admin/content/pages",
      },
      {
        label: "Categories",
        count: overview.categories,
        note: "The sections of the magazine",
        href: "/admin/topics/categories",
      },
      {
        label: "Tags",
        count: overview.tags,
        note: "Loose labels across categories",
        href: "/admin/topics/tags",
      },
    ];
    return (
      <>
        <Heading level="display">Overview</Heading>
        <Link href="/admin/content/posts/new">Write a new post</Link>
        <Grid columns="two">
          {cards.map((card) => (
            <Card key={card.label} label={card.label}>
              <Heading level="section">{`${card.count} ${card.label.toLowerCase()}`}</Heading>
              <Text tone="muted">{card.note}</Text>
              <Link href={card.href}>{`Manage ${card.label.toLowerCase()}`}</Link>
            </Card>
          ))}
        </Grid>
      </>
    );
  },
  examples: [{ overview: { posts: 12, drafts: 2, pages: 2, categories: 5, tags: 6 } }],
});
