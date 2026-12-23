import { useState } from "react";
import { defineUi } from "@/core/contracts";
import {
  Button,
  Grid,
  Heading,
  Link,
  Page,
  Region,
  Text,
  TextField,
} from "@/lib/coldlight/components";
import { LeadStory, StoryList, TopicRail } from "@/lib/coldlight/patterns";
import { dayOf, type PostCard, type SectionView } from "../../content";
import { EXAMPLE_PAGE, SECTION_NAMES, SitePageProps } from "../schema";

const topicOf = (kind: "category" | "tag", topic: { name: string; slug: string }) => ({
  label: topic.name,
  href: `/${kind}/${topic.slug}`,
});

/** A post as the story list draws it: where it is, what it says, and its byline. */
function storyOf(post: PostCard) {
  const day = dayOf.fn(post.date);
  return {
    title: post.title,
    href: `/posts/${post.slug}`,
    excerpt: post.excerpt,
    topics: post.categories.map((category) => topicOf("category", category)),
    note: post.author ? `${post.author.name} · ${day}` : day,
  };
}

/** A post's text: an empty line starts a new paragraph, and a line starting ## is a heading. */
function Body({ text }: { text: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      {blocks.map((block, index) =>
        block.startsWith("## ") ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: the blocks of one text never reorder
          <Heading key={index} level="section">
            {block.slice(3)}
          </Heading>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: the blocks of one text never reorder
          <Text key={index}>{block}</Text>
        ),
      )}
    </div>
  );
}

function SearchForm({ query, onSearch }: { query: string; onSearch: (query: string) => void }) {
  const [text, setText] = useState(query);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <TextField label="Search for" value={text} onChange={setText} />
      <Button tone="accent" onPress={() => onSearch(text.trim())}>
        Search
      </Button>
    </div>
  );
}

function sectionBody(section: SectionView, onSearch: (query: string) => void) {
  const { entry } = section;
  const heading = section.title ? <Heading>{section.title}</Heading> : null;
  switch (section.kind) {
    case "featured-grid":
    case "category-block":
    case "related-posts":
      if (section.posts.length === 0) return null;
      return (
        <StoryList
          {...(section.title ? { title: section.title } : {})}
          stories={section.posts.map(storyOf)}
          columns="three"
          {...(section.more
            ? { more: { label: `More in ${section.title}`, href: section.more } }
            : {})}
        />
      );
    case "latest-list":
      if (section.posts.length === 0) return null;
      return (
        <StoryList
          {...(section.title ? { title: section.title } : {})}
          stories={section.posts.map(storyOf)}
          columns="two"
        />
      );
    case "archive-list":
      return (
        <StoryList
          {...(section.title ? { title: section.title } : {})}
          stories={section.posts.map(storyOf)}
          columns="two"
          empty={section.query ? "Nothing matched." : "Nothing here yet."}
        />
      );
    case "post-header":
      if (!entry) return null;
      return (
        <LeadStory
          title={entry.title}
          {...(entry.subtitle ? { subtitle: entry.subtitle } : {})}
          {...(entry.kind === "post"
            ? {
                topics: [
                  ...entry.categories.map((category) => topicOf("category", category)),
                  ...(entry.author
                    ? [{ label: `By ${entry.author.name}`, href: `/author/${entry.author.slug}` }]
                    : []),
                ],
                note: dayOf.fn(entry.date),
              }
            : {})}
        />
      );
    case "post-body":
      if (!entry) return null;
      return (
        <>
          <Body text={entry.body} />
          {entry.tags.length > 0 ? (
            <TopicRail label="Tags" topics={entry.tags.map((tag) => topicOf("tag", tag))} />
          ) : null}
        </>
      );
    case "post-details":
      if (section.details.length === 0) return null;
      return (
        <>
          {heading}
          <Grid columns="four" density="snug">
            {section.details.map((detail) => (
              <div key={detail.label} className="flex flex-col gap-1">
                <Text level="label">{detail.label}</Text>
                <Text>{detail.value}</Text>
              </div>
            ))}
          </Grid>
        </>
      );
    case "search-form":
      return (
        <>
          <Heading level="display">{section.title}</Heading>
          <SearchForm query={section.query} onSearch={onSearch} />
          <Text live>{section.lead}</Text>
        </>
      );
    default:
      return (
        <>
          <Heading level="display">{section.title}</Heading>
          {section.lead ? <Text>{section.lead}</Text> : null}
        </>
      );
  }
}

function Section({
  section,
  onSearch,
}: {
  section: SectionView;
  onSearch: (query: string) => void;
}) {
  const body = sectionBody(section, onSearch);
  if (body === null) return null;
  const label = section.title || SECTION_NAMES[section.kind];
  return section.style === "none" ? (
    <Region label={label}>{body}</Region>
  ) : (
    <Region label={label} sectionStyle={section.style}>
      {body}
    </Region>
  );
}

function SitePageView({ page, onSearch = () => {} }: SitePageProps) {
  return (
    <Page>
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="flex flex-col items-start gap-3">
          <Link href="/">
            <Text level="heading">{page.siteName}</Text>
          </Link>
          {page.tagline ? <Text tone="muted">{page.tagline}</Text> : null}
          <nav aria-label="Main menu" className="flex flex-wrap gap-x-5 gap-y-2">
            {page.mainMenu.map((item) => (
              <Link key={`${item.label}:${item.url}`} href={item.url}>
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        {page.sections.map((section) => (
          <Section key={section.id} section={section} onSearch={onSearch} />
        ))}

        <footer className="flex flex-col gap-3">
          <nav aria-label="Footer menu" className="flex flex-wrap gap-x-5 gap-y-2">
            {page.footerMenu.map((item) => (
              <Link key={`${item.label}:${item.url}`} href={item.url}>
                {item.label}
              </Link>
            ))}
            <Link href="/admin">Editor sign-in</Link>
          </nav>
          {page.footerText ? (
            <Text level="caption" tone="muted">
              {page.footerText}
            </Text>
          ) : null}
        </footer>
      </div>
    </Page>
  );
}

/** A whole public page: the masthead and menus, then each section in the style its layout gave it. */
export const SitePage = defineUi({
  name: "SitePage",
  props: SitePageProps,
  render: SitePageView,
  examples: [{ page: EXAMPLE_PAGE }],
});
