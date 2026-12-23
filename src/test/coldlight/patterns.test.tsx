// The magazine's three patterns, whole chain each: plain data goes in, the section a reader
// sees comes out, and a link that is pressed asks the app to move. The same patterns drawn on
// the real pages are proven in src/test/cms/ and in the browser.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LeadStory, StoryList, TopicRail, UNITS } from "@/lib/coldlight/patterns";
import { NavigationProvider } from "@/lib/coldlight/primitives";

const kind = (element: Element | null) => element?.getAttribute("data-cl-component");
const stories = [
  {
    title: "The ferry returns",
    href: "/posts/ferry",
    excerpt: "The crossing runs again.",
    topics: [{ label: "News", href: "/category/news" }],
    note: "Ada · 12 March 2026",
  },
  {
    title: "A market under the old roof",
    href: "/posts/market",
    excerpt: "",
    topics: [],
    note: "10 March 2026",
  },
];

describe("patterns: the library holds the three the magazine uses", () => {
  it("exports each one as a unit, so the contract suite and the screens draw it", () => {
    expect(Object.keys(UNITS)).toEqual(
      expect.arrayContaining(["leadStoryUi", "storyListUi", "topicRailUi"]),
    );
  });
});

describe("pattern: topic rail", () => {
  it("draws a label, one link per topic in order, then the note", () => {
    const { container } = render(
      <TopicRail
        label="Tags"
        topics={[
          { label: "ferry", href: "/tag/ferry" },
          { label: "harbour", href: "/tag/harbour" },
        ]}
        note="Two tags"
      />,
    );
    const row = container.firstElementChild as HTMLElement;
    expect(Array.from(row.children).map((child) => child.textContent)).toEqual([
      "Tags",
      "ferry",
      "harbour",
      "Two tags",
    ]);
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/tag/ferry",
      "/tag/harbour",
    ]);
    expect(screen.getByText("Two tags")).toHaveAttribute("data-tone", "muted");
  });

  it("draws the links alone when given no label and no note", () => {
    const { container } = render(
      <TopicRail topics={[{ label: "News", href: "/category/news" }]} />,
    );
    expect(container.firstElementChild?.children).toHaveLength(1);
    expect(kind(container.firstElementChild?.firstElementChild ?? null)).toBe("link");
  });

  it("refuses a topic that goes nowhere", () => {
    expect(() => render(<TopicRail topics={[{ label: "News", href: "" }]} />)).toThrow(
      /props rejected/,
    );
  });
});

describe("pattern: lead story", () => {
  it("draws the page's one top heading, the line under it and where the story belongs", () => {
    render(
      <LeadStory
        title="The ferry returns"
        subtitle="After two winters"
        topics={[
          { label: "News", href: "/category/news" },
          { label: "By Ada", href: "/author/ada" },
        ]}
        note="12 March 2026"
      />,
    );
    const title = screen.getByRole("heading", { level: 1, name: "The ferry returns" });
    expect(title).toHaveAttribute("data-level", "display");
    expect(
      screen.getByRole("heading", { level: 2, name: "After two winters" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "By Ada" })).toHaveAttribute("href", "/author/ada");
    expect(screen.getByText("12 March 2026")).toBeInTheDocument();
  });

  it("draws the headline alone for a page that has no topics and no date", () => {
    const { container } = render(<LeadStory title="About this paper" />);
    expect(container.children).toHaveLength(1);
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("pattern: story list", () => {
  it("draws one card per story, each headline a link that moves through the app", () => {
    const navigate = vi.fn();
    render(
      <NavigationProvider navigate={navigate}>
        <StoryList
          title="Latest"
          stories={stories}
          columns="three"
          more={{ label: "More in Latest", href: "/category/news" }}
        />
      </NavigationProvider>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Latest" })).toBeInTheDocument();
    const cards = screen.getAllByRole("article");
    expect(cards.map((card) => card.getAttribute("aria-label"))).toEqual([
      "The ferry returns",
      "A market under the old roof",
    ]);
    expect(cards[0]?.parentElement?.className).toContain("md:grid-cols-3");
    const first = within(cards[0] as HTMLElement);
    expect(first.getByText("The crossing runs again.")).toBeInTheDocument();
    expect(first.getByRole("link", { name: "News" })).toHaveAttribute("href", "/category/news");
    expect(first.getByText("Ada · 12 March 2026")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "More in Latest" })).toHaveAttribute(
      "href",
      "/category/news",
    );

    fireEvent.click(first.getByRole("link", { name: "The ferry returns" }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0]?.[0]).toBe("/posts/ferry");
  });

  it("says the empty text in place of the cards, and only when it was given one", () => {
    const said = render(<StoryList stories={[]} columns="two" empty="Nothing matched." />);
    expect(screen.getByText("Nothing matched.")).toBeInTheDocument();
    expect(screen.queryByRole("article")).toBeNull();
    expect(document.querySelector('[data-cl-component="grid"]')).toBeNull();
    said.unmount();

    render(<StoryList stories={stories} columns="two" empty="Nothing matched." />);
    expect(screen.queryByText("Nothing matched.")).toBeNull();
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("refuses a column count it does not lay out", () => {
    expect(() => render(<StoryList stories={stories} columns={"five" as "two"} />)).toThrow(
      /props rejected/,
    );
  });
});
