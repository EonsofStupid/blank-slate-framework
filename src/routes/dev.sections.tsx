import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { developerScreens } from "@/lib/stage";

const title = "Section styles";
const description = "Developer screen: the same components inside each section style.";

// On in development and staging. In production the screen's code is never loaded and the path
// answers not-found (.ai/decisions/0023-stages.md).
const Screen = developerScreens
  ? lazy(() =>
      import("@/domain/devfactory").then((domain) => ({
        default: domain.sectionLab.SectionLab.Component,
      })),
    )
  : null;

export const Route = createFileRoute("/dev/sections")({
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
  component: ScreenRoute,
});

function ScreenRoute() {
  return Screen ? (
    <Suspense fallback={null}>
      <Screen />
    </Suspense>
  ) : null;
}
