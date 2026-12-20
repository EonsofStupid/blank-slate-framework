import { useState } from "react";
import { defineUi } from "@/core/contracts";
import {
  Button,
  Card,
  Grid,
  Heading,
  Link,
  Page,
  Region,
  Text,
  TextField,
} from "@/lib/coldlight/components";
import { dayOf, type PostCard, type SectionView } from "../../content";
import { EXAMPLE_PAGE, SECTION_NAMES, SitePageProps } from "../schema";

function Byline({ post }: { post: PostCard }) {
  const day = dayOf.fn(post.date);
  return (
    <div className="flex flex-wrap items-center gap-x-inline-base gap-y-block-tight">
      {post.categories.map((category) => (
        <Link key={category.slug} href={`/category/${category.slug}`}>
          {category.name}
        </Link>
      ))}
      <Text level="caption" tone="muted">
        {post.author ? `${post.author.name} · ${day}` : day}
      </Text>
    </div>
  );
}

function Posts({ posts, columns }: { posts: readonly PostCard[]; columns: "two" | "three" }) {
  return (
    <Grid columns={columns}>
      {posts.map((post) => (
        <Card key={post.slug} label={post.title}>
          <Heading level="section">
            <Link href={`/posts/${post.slug}`}>{post.title}</Link>
          </Heading>
          <Text>{post.excerpt}</Text>
          <Byline post={post} />
        </Card>
      ))}
    </Grid>
  );
}

/** A post's text: an empty line starts a new paragraph, and a line starting ## is a heading. */
function Body({ text }: { text: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  return (
    <div className="flex max-w-narrow flex-col gap-block-base">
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
    <div className="flex flex-wrap items-end gap-inline-base">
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
        <>
          {heading}
          <Posts posts={section.posts} columns="three" />
          {section.more ? <Link href={section.more}>{`More in ${section.title}`}</Link> : null}
        </>
      );
    case "latest-list":
      if (section.posts.length === 0) return null;
      return (
        <>
          {heading}
          <Posts posts={section.posts} columns="two" />
        </>
      );
    case "archive-list":
      return (
        <>
          {heading}
          {section.posts.length > 0 ? (
            <Posts posts={section.posts} columns="two" />
          ) : (
            <Text tone="muted">{section.query ? "Nothing matched." : "Nothing here yet."}</Text>
          )}
        </>
      );
    case "post-header":
      if (!entry) return null;
      return (
        <>
          <Heading level="display">{entry.title}</Heading>
          {entry.subtitle ? <Text level="heading">{entry.subtitle}</Text> : null}
          {entry.kind === "post" ? (
            <div className="flex flex-wrap items-center gap-x-inline-base gap-y-block-tight">
              {entry.categories.map((category) => (
                <Link key={category.slug} href={`/category/${category.slug}`}>
                  {category.name}
                </Link>
              ))}
              {entry.author ? (
                <Link href={`/author/${entry.author.slug}`}>{`By ${entry.author.name}`}</Link>
              ) : null}
              <Text level="caption" tone="muted">
                {dayOf.fn(entry.date)}
              </Text>
            </div>
          ) : null}
        </>
      );
    case "post-body":
      if (!entry) return null;
      return (
        <>
          <Body text={entry.body} />
          {entry.tags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-inline-base">
              <Text level="label">Tags</Text>
              {entry.tags.map((tag) => (
                <Link key={tag.slug} href={`/tag/${tag.slug}`}>
                  {tag.name}
                </Link>
              ))}
            </div>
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
              <div key={detail.label} className="flex flex-col gap-block-tight">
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
      <div className="mx-auto flex max-w-page flex-col gap-block-loose">
        <header className="flex flex-col items-start gap-block-base">
          <Link href="/">
            <Text level="heading">{page.siteName}</Text>
          </Link>
          {page.tagline ? <Text tone="muted">{page.tagline}</Text> : null}
          <nav aria-label="Main menu" className="flex flex-wrap gap-x-inline-roomy gap-y-block-snug">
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

        <footer className="flex flex-col gap-block-base">
          <nav aria-label="Footer menu" className="flex flex-wrap gap-x-inline-roomy gap-y-block-snug">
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
