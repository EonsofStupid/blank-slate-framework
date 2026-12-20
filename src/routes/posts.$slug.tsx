import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

// One post, laid out from the post layout.
export const Route = createFileRoute("/posts/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(content.pageQuery({ type: "post", slug: params.slug })),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "article") }),
  component: PublicPage,
});

function PublicPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(content.pageQuery({ type: "post", slug }));
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
