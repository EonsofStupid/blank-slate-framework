import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

// Every post by one author.
export const Route = createFileRoute("/author/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(content.pageQuery({ type: "author", slug: params.slug })),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "profile") }),
  component: PublicPage,
});

function PublicPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(content.pageQuery({ type: "author", slug }));
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
