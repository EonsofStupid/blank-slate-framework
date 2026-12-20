import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

// The front page, laid out from the home layout.
const home = content.pageQuery({ type: "home" });

export const Route = createFileRoute("/")({
  loader: ({ context }) => content.loadPage(context.queryClient, { type: "home" }),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "website") }),
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(home);
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
