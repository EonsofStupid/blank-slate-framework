import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const title = "Hue lab";
const description = "Developer screen: preview the ramp and accent a hue would produce.";

// Development only. Outside development the screen's code is never loaded and the path
// answers not-found (.ai/decisions/0019-development-only-screens.md).
const Screen = import.meta.env.DEV
  ? lazy(() =>
      import("@/domain/devfactory").then((domain) => ({
        default: domain.hueLab.HueLab.Component,
      })),
    )
  : null;

export const Route = createFileRoute("/dev/hues")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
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
  component: HueLabRoute,
});

function HueLabRoute() {
  return Screen ? (
    <Suspense fallback={null}>
      <Screen />
    </Suspense>
  ) : null;
}
