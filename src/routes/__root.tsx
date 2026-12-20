import { type QueryClient, QueryClientProvider, useSuspenseQuery } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import { content, site } from "@/domain/cms";
import { Button, Heading, Page, Link as ScreenLink, Text } from "@/lib/coldlight/components";
import { NavigationProvider } from "@/lib/coldlight/primitives";
import { reportLovableError } from "../lib/lovable-error-reporting";
import appCss from "../styles.css?url";

// Any address that is no page, and any page that is not there: the site's own not-found
// layout, with the answer already marked 404 by the router.
function NotFoundComponent() {
  const { data } = useSuspenseQuery(content.missingPage);
  const router = useRouter();
  return (
    <site.SitePage.Component
      page={data}
      onSearch={(q) => void router.navigate({ to: "/search", search: q ? { q } : {} })}
    />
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
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-3">
        <Heading level="display">This page didn't load</Heading>
        <Text>Something went wrong on our end. You can try again or head back home.</Text>
        <div className="flex flex-wrap items-center gap-5">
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
      { title: "Magazine" },
      {
        name: "description",
        content: "A magazine site: posts, categories and pages, built with ColdLight.",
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
      </NavigationProvider>
    </QueryClientProvider>
  );
}
