import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { developerScreens } from "@/lib/stage";

const title = "Developer screens";
const description = "Developer screens: the list of screens for the people building ColdLight.";

// On in development and staging; not-found in production (.ai/decisions/0023-stages.md).
const Screen = developerScreens
  ? lazy(() =>
      Promise.all([import("@/domain/devfactory"), import("@/domain/registry.gen")]).then(
        ([domain, { registry }]) => {
          const screens = domain.devFrame.screensOf.fn(registry);
          const Index = domain.devFrame.DevIndex.Component;
          return { default: () => <Index screens={screens} /> };
        },
      ),
    )
  : null;

export const Route = createFileRoute("/dev/")({
  beforeLoad: () => {
    if (!developerScreens) throw notFound();
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DevIndexRoute,
});

function DevIndexRoute() {
  return Screen ? (
    <Suspense fallback={null}>
      <Screen />
    </Suspense>
  ) : null;
}
