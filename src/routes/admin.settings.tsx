import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useSuspenseQuery } from "@/adapters/query";

import { admin, content } from "@/domain/cms";

const current = queryOptions({
  queryKey: ["admin", "settings"],
  queryFn: () => content.getSettings(),
});

export const Route = createFileRoute("/admin/settings")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(current);
  },
  component: Screen,
});

function Screen() {
  const { data } = useSuspenseQuery(current);
  const save = useServerFn(content.saveSettings);
  const change = admin.useChange.use();
  return (
    <admin.SettingsForm.Component
      settings={data}
      message={change.message}
      busy={change.busy}
      onSave={(settings) => change.run(() => save({ data: { settings } }))}
    />
  );
}
