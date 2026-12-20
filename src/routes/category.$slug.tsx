import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

// Every post in one category.
export const Route = createFileRoute("/category/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(content.pageQuery({ type: "category", slug: params.slug })),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "website") }),
  component: PublicPage,
});

function PublicPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(content.pageQuery({ type: "category", slug }));
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
