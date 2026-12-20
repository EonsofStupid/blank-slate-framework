import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { admin, content } from "@/domain/cms";

const current = queryOptions({
  queryKey: ["admin", "menus"],
  queryFn: () => content.getMenus(),
});

export const Route = createFileRoute("/admin/menus")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(current);
  },
  component: Screen,
});

function Screen() {
  const { data } = useSuspenseQuery(current);
  const save = useServerFn(content.saveMenu);
  const change = admin.useChange.use();
  return (
    <admin.MenuManager.Component
      menus={data}
      message={change.message}
      busy={change.busy}
      onSave={(menu) => change.run(() => save({ data: { menu } }))}
    />
  );
}
