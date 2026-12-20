import { createFileRoute, notFound, Outlet, useLocation } from "@tanstack/react-router";
import { lazy, type ReactNode, Suspense } from "react";

import { developerScreens, stage } from "@/lib/stage";

// The frame around every developer screen. Its navigation is read from the feature registry,
// so a new devfactory screen appears here without this file changing. On in development and
// staging; in production nothing is loaded and every path under /dev answers not-found.
const Shell = developerScreens
  ? lazy(() =>
      Promise.all([import("@/domain/devfactory"), import("@/domain/registry.gen")]).then(
        ([domain, { registry }]) => {
          const screens = domain.devFrame.screensOf.fn(registry);
          const Frame = domain.devFrame.DevFrame.Component;
          return {
            default: ({ current, children }: { current: string; children: ReactNode }) => (
              <Frame screens={screens} current={current} stage={stage}>
                {children}
              </Frame>
            ),
          };
        },
      ),
    )
  : null;

export const Route = createFileRoute("/dev")({
  beforeLoad: () => {
    if (!developerScreens) throw notFound();
  },
  component: DevLayout,
});

function DevLayout() {
  const current = useLocation({ select: (location) => location.pathname });
  return Shell ? (
    <Suspense fallback={null}>
      <Shell current={current.replace(/\/$/, "") || "/"}>
        <Outlet />
      </Shell>
    </Suspense>
  ) : null;
}
