import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

// Every post with one tag.
export const Route = createFileRoute("/tag/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(content.pageQuery({ type: "tag", slug: params.slug })),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "website") }),
  component: PublicPage,
});

function PublicPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(content.pageQuery({ type: "tag", slug }));
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
