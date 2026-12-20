import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

const request = (q: string | undefined) => content.pageQuery({ type: "search", query: q ?? "" });

// Search. What was searched for lives in the address, so a result page can be shared.
export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const { q } = search;
    return typeof q === "string" && q.trim() ? { q: q.trim().slice(0, 80) } : {};
  },
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ context, deps }) =>
    content.loadPage(context.queryClient, { type: "search", query: deps.q ?? "" }),
  head: ({ loaderData }) => ({
    meta: [...content.pageMeta.fn(loaderData, "website"), { name: "robots", content: "noindex" }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { data } = useSuspenseQuery(request(q));
  const navigate = Route.useNavigate();
  return (
    <site.SitePage.Component
      // A new search starts the form again with the words that were searched for.
      key={q ?? ""}
      page={data}
      onSearch={(next) => navigate({ to: ".", search: next ? { q: next } : {} })}
    />
  );
}
