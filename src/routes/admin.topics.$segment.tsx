import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { admin, content } from "@/domain/cms";

const kindOf = (segment: string) => {
  if (segment === "categories") return "category" as const;
  if (segment === "tags") return "tag" as const;
  throw notFound();
};
const topics = (kind: "category" | "tag") =>
  queryOptions({
    queryKey: ["admin", "topics", kind],
    queryFn: () => content.getTopics({ data: { kind } }),
  });

// Categories (/admin/topics/categories) or tags (/admin/topics/tags).
export const Route = createFileRoute("/admin/topics/$segment")({
  loader: ({ context, params }) => {
    context.queryClient.ensureQueryData(topics(kindOf(params.segment)));
  },
  component: Topics,
});

function Topics() {
  const kind = kindOf(Route.useParams().segment);
  const { data } = useSuspenseQuery(topics(kind));
  const saveTopic = useServerFn(content.saveTopic);
  const removeTopic = useServerFn(content.removeTopic);
  const change = admin.useChange.use();
  return (
    <admin.TopicManager.Component
      key={kind}
      kind={kind}
      topics={data}
      message={change.message}
      busy={change.busy}
      onSave={(draft) => change.run(() => saveTopic({ data: { draft } }))}
      onRemove={(id) => change.run(() => removeTopic({ data: { id } }))}
    />
  );
}
