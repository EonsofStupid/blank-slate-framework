import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect, useLocation, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { admin, content } from "@/domain/cms";

// The frame around every admin screen. Nobody gets past here without an account that may
// change the site; each thing an admin screen reads or saves is checked again on the server.
export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const account = await content.getAccount();
    if (!account?.canEdit) throw redirect({ to: "/sign-in" });
    return { account };
  },
  head: () => ({
    meta: [{ title: "Site admin" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { account } = Route.useRouteContext();
  const current = useLocation({ select: (location) => location.pathname });
  const router = useRouter();
  const queryClient = useQueryClient();
  const signOut = useServerFn(content.signOut);
  const leave = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    await router.navigate({ to: "/sign-in", replace: true });
  };
  return (
    <admin.AdminFrame.Component
      email={account.email}
      current={current.replace(/\/$/, "") || "/"}
      onSignOut={() => void leave()}
    >
      <Outlet />
    </admin.AdminFrame.Component>
  );
}
