import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Box, LinkPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The page being shown, from 1. */
  page: "number.integer >= 1",
  /** How many pages there are. */
  pages: "number.integer >= 1",
  /** The address of a page, with `{page}` where its number goes: `/posts?page={page}`. */
  href: /\{page\}/,
  /** The navigation's name. */
  "label?": "string > 0",
  "previousLabel?": "string > 0",
  "nextLabel?": "string > 0",
});

/** The pages to show: the first, the last, and the current one with a neighbour each side. */
export function pageWindow(page: number, pages: number): (number | "gap")[] {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((item) => item >= 1 && item <= pages)
    .sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  for (const item of shown) {
    const before = out[out.length - 1];
    if (typeof before === "number" && item - before > 1) out.push("gap");
    out.push(item);
  }
  return out;
}

const look = (part: string) => renderForge({ kind: "pagination", part });

/**
 * Links to the pages of a long list. Each page is a real link, so it works without script and
 * opens in a new tab; the page being shown is marked as current.
 */
export const paginationUi = defineUi({
  name: "Pagination",
  props: Props,
  render: ({ page, pages, href, label = "Pagination", previousLabel, nextLabel }) => {
    const current = Math.min(page, pages);
    const to = (number: number) => href.replaceAll("{page}", String(number));
    const link = (number: number, text: string, key: string) => (
      <Box as="li" key={key} look={look("item")}>
        <LinkPrimitive
          look={look("link")}
          layout="inline-flex"
          href={to(number)}
          current={key === `page-${current}`}
        >
          {text}
        </LinkPrimitive>
      </Box>
    );
    return (
      <Box as="nav" look={renderForge({ kind: "pagination" })} label={label}>
        <Box as="ul" look={look("list")} layout="flex flex-wrap items-center">
          {current > 1 ? link(current - 1, previousLabel ?? "Previous", "previous") : null}
          {pageWindow(current, pages).map((item, index) =>
            item === "gap" ? (
              // Gaps are fixed by the pages around them, so their place is their identity.
              // biome-ignore lint/suspicious/noArrayIndexKey: a gap has no number of its own
              <Box as="li" key={`gap-${index}`} look={look("gap")}>
                …
              </Box>
            ) : (
              link(item, String(item), `page-${item}`)
            ),
          )}
          {current < pages ? link(current + 1, nextLabel ?? "Next", "next") : null}
        </Box>
      </Box>
    );
  },
  examples: [
    { page: 1, pages: 3, href: "/posts?page={page}" },
    { page: 6, pages: 12, href: "/posts?page={page}" },
    { page: 12, pages: 12, href: "/posts/{page}", label: "Older posts" },
  ],
});
export const Pagination = paginationUi.Component;
