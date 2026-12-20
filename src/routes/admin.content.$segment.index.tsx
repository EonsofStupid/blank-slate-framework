import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { admin, content } from "@/domain/cms";

const kindOf = (segment: string) => {
  if (segment === "posts") return "post" as const;
  if (segment === "pages") return "page" as const;
  throw notFound();
};
const entries = (kind: "post" | "page") =>
  queryOptions({
    queryKey: ["admin", "entries", kind],
    queryFn: () => content.getEntries({ data: { kind } }),
  });

// Every post (/admin/content/posts) or every page (/admin/content/pages).
export const Route = createFileRoute("/admin/content/$segment/")({
  loader: ({ context, params }) => {
    context.queryClient.ensureQueryData(entries(kindOf(params.segment)));
  },
  component: Entries,
});

function Entries() {
  const kind = kindOf(Route.useParams().segment);
  const { data } = useSuspenseQuery(entries(kind));
  return <admin.EntryList.Component kind={kind} items={data} />;
}
