import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { admin, content } from "@/domain/cms";

const current = queryOptions({
  queryKey: ["admin", "layouts"],
  queryFn: () => content.getLayouts(),
});

export const Route = createFileRoute("/admin/layouts")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(current);
  },
  component: Screen,
});

function Screen() {
  const { data } = useSuspenseQuery(current);
  const save = useServerFn(content.saveLayout);
  const change = admin.useChange.use();
  return (
    <admin.LayoutManager.Component
      data={data}
      message={change.message}
      busy={change.busy}
      onSave={(pageType, sections) => change.run(() => save({ data: { pageType, sections } }))}
    />
  );
}
