import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@/adapters/query";

import { admin, content } from "@/domain/cms";

const overview = queryOptions({
  queryKey: ["admin", "overview"],
  queryFn: () => content.getOverview(),
});

export const Route = createFileRoute("/admin/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(overview);
  },
  component: Overview,
});

function Overview() {
  const { data } = useSuspenseQuery(overview);
  return <admin.OverviewPanel.Component overview={data} />;
}
