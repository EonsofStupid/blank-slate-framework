import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { lazy, type ReactNode, Suspense, useEffect, useState } from "react";
import { Button, Heading, Page, Link as ScreenLink, Text } from "@/lib/coldlight/components";
import { NavigationProvider } from "@/lib/coldlight/primitives";
import { developerScreens, stage, stageSetting } from "@/lib/stage";
import { reportLovableError } from "../lib/lovable-error-reporting";
import appCss from "../styles.css?url";

// The devtools overlay (Ctrl+Shift+Q). On in development and staging; in production this is
// null, so the bundler drops the import and the overlay's code is never loaded
// (.ai/decisions/0023-stages.md). Who may open it is decided inside, by role.
const Devtools = developerScreens
  ? lazy(() =>
      import("@/domain/devfactory").then(({ devtoolsOverlay }) => ({
        default: function DevtoolsMount() {
          const role = devtoolsOverlay.useViewerRole.use(stage);
          const router = useRouter();
          const Overlay = devtoolsOverlay.DevtoolsOverlay.Component;
          return (
            <Overlay
              stage={stage}
              viewerRole={role}
              setting={stageSetting}
              routes={Object.keys(router.routesByPath)}
            />
          );
        },
      })),
    )
  : null;

/** Loads the overlay in the browser only, after the page has hydrated. */
function DevtoolsSlot() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return Devtools && hydrated ? (
    <Suspense fallback={null}>
      <Devtools />
    </Suspense>
  ) : null;
}

function NotFoundComponent() {
  return (
    <Page>
      <div className="mx-auto flex max-w-wide flex-col items-start gap-block-base">
        <Heading level="display">Page not found</Heading>
        <Text>The page you're looking for doesn't exist or has been moved.</Text>
        <ScreenLink href="/">Go home</ScreenLink>
      </div>
    </Page>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <Page>
      <div className="mx-auto flex max-w-wide flex-col items-start gap-block-base">
        <Heading level="display">This page didn't load</Heading>
        <Text>Something went wrong on our end. You can try again or head back home.</Text>
        <div className="flex flex-wrap items-center gap-inline-roomy">
          <Button
            onPress={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
          <ScreenLink href="/">Go home</ScreenLink>
        </div>
      </div>
    </Page>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Site-wide defaults only. Each content route sets its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit it.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ColdLight" },
      {
        name: "description",
        content: "ColdLight: a design system built from tokens, shown in three section styles.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  return (
    <QueryClientProvider client={queryClient}>
      {/* A ColdLight link changes screen through the router instead of reloading the page. */}
      <NavigationProvider navigate={(href) => router.history.push(href)}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <DevtoolsSlot />
      </NavigationProvider>
    </QueryClientProvider>
  );
}
