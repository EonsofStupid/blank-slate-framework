import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

// A page such as About. An address that is no page answers with the not-found layout.
export const Route = createFileRoute("/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(content.pageQuery({ type: "page", slug: params.slug })),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "website") }),
  component: PublicPage,
});

function PublicPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(content.pageQuery({ type: "page", slug }));
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
