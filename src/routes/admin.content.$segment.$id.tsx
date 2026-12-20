import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { admin, content } from "@/domain/cms";

const kindOf = (segment: string) => {
  if (segment === "posts") return "post" as const;
  if (segment === "pages") return "page" as const;
  throw notFound();
};
const editor = (kind: "post" | "page", id: string) =>
  queryOptions({
    queryKey: ["admin", "editor", kind, id],
    queryFn: async () => {
      const data = await content.getEditor({ data: id === "new" ? { kind } : { kind, id } });
      if (!data) throw notFound();
      return data;
    },
  });

// One post or page in the editor. The id "new" is a blank one.
export const Route = createFileRoute("/admin/content/$segment/$id")({
  loader: ({ context, params }) => {
    context.queryClient.ensureQueryData(editor(kindOf(params.segment), params.id));
  },
  component: Editor,
});

function Editor() {
  const { segment, id } = Route.useParams();
  const kind = kindOf(segment);
  const { data } = useSuspenseQuery(editor(kind, id));
  const navigate = useNavigate();
  const saveEntry = useServerFn(content.saveEntry);
  const removeEntry = useServerFn(content.removeEntry);
  const save = admin.useChange.use((saved) => {
    if (id === "new")
      void navigate({ to: "/admin/content/$segment/$id", params: { segment, id: saved.id } });
  });
  const remove = admin.useChange.use(
    () => void navigate({ to: "/admin/content/$segment", params: { segment } }),
  );
  return (
    <admin.EntryEditor.Component
      // A different post starts the form again.
      key={id}
      data={data}
      message={remove.message || save.message}
      busy={save.busy || remove.busy}
      onSave={(draft) => save.run(() => saveEntry({ data: { draft } }))}
      {...(data.draft.id
        ? { onRemove: () => remove.run(() => removeEntry({ data: { id } })) }
        : {})}
    />
  );
}
