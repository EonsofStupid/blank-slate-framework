import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { content, site } from "@/domain/cms";

const missing = content.pageQuery({ type: "not-found" });

// Every address nothing else answers: the not-found layout, with a 404.
export const Route = createFileRoute("/$")({
  loader: ({ context }) => context.queryClient.ensureQueryData(missing),
  head: ({ loaderData }) => ({ meta: content.pageMeta.fn(loaderData, "website") }),
  component: Missing,
});

function Missing() {
  const { data } = useSuspenseQuery(missing);
  const navigate = useNavigate();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => navigate({ to: "/search", search: q ? { q } : {} })}
    />
  );
}
