import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

// The developer screens exist in development only: outside it the path answers not-found
// before anything loads, and the screen's code is never imported.
describe("Developer screens", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const load = async (dev: boolean) => {
    vi.resetModules();
    vi.stubEnv("DEV", dev);
    const imported = vi.fn();
    vi.doMock("@/domain/devfactory", () => {
      imported();
      return { hueLab: { HueLab: { Component: () => null } } };
    });
    const { Route } = await import("@/routes/dev.hues");
    const beforeLoad = Route.options.beforeLoad as unknown as () => void;
    return { beforeLoad, imported };
  };

  it("matches /dev/hues", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/dev/hues").at(-1)?.routeId).toBe("/dev/hues");
  });

  it("matches /dev/sections, which answers not-found outside development", async () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/dev/sections").at(-1)?.routeId).toBe("/dev/sections");

    const guard = async (dev: boolean) => {
      vi.resetModules();
      vi.stubEnv("DEV", dev);
      const imported = vi.fn();
      vi.doMock("@/domain/devfactory", () => {
        imported();
        return { sectionLab: { SectionLab: { Component: () => null } } };
      });
      const { Route } = await import("@/routes/dev.sections");
      return { beforeLoad: Route.options.beforeLoad as unknown as () => void, imported };
    };
    const inDevelopment = await guard(true);
    expect(() => inDevelopment.beforeLoad()).not.toThrow();
    const { beforeLoad, imported } = await guard(false);
    let thrown: unknown;
    try {
      beforeLoad();
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toMatchObject({ isNotFound: true });
    expect(imported).not.toHaveBeenCalled();
  });

  it("lets the hue lab load in development", async () => {
    const { beforeLoad } = await load(true);
    expect(() => beforeLoad()).not.toThrow();
  });

  it("answers not-found outside development and never imports the screen", async () => {
    const { beforeLoad, imported } = await load(false);
    let thrown: unknown;
    try {
      beforeLoad();
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toMatchObject({ isNotFound: true });
    expect(imported).not.toHaveBeenCalled();
  });
});

// The magazine: every address a visitor or an editor can open has a page, and nobody reaches
// an admin page without an account that may change the site.
describe("Magazine addresses", () => {
  it.each([
    ["/", "/"],
    ["/posts/a-post", "/posts/$slug"],
    ["/category/news", "/category/$slug"],
    ["/tag/weekend", "/tag/$slug"],
    ["/author/someone", "/author/$slug"],
    ["/search", "/search"],
    ["/about", "/$slug"],
    ["/sign-in", "/sign-in"],
    ["/admin", "/admin/"],
    ["/admin/content/posts", "/admin/content/$segment/"],
    ["/admin/content/pages/new", "/admin/content/$segment/$id"],
    ["/admin/topics/tags", "/admin/topics/$segment"],
    ["/admin/menus", "/admin/menus"],
    ["/admin/layouts", "/admin/layouts"],
    ["/admin/settings", "/admin/settings"],
    ["/dev/showcase", "/dev/showcase"],
  ])("%s is answered by %s", (address, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(address).at(-1)?.routeId).toBe(routeId);
  });

  it("leaves an address that is no page to the not-found screen", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/no/such/address").at(-1)?.routeId).toBe(rootRouteId);
  });

  describe("the admin gate", () => {
    afterEach(() => {
      vi.doUnmock("@/domain/cms");
      vi.resetModules();
    });

    const gate = async (account: { email: string; canEdit: boolean; hasOwner: boolean } | null) => {
      vi.resetModules();
      vi.doMock("@/domain/cms", () => ({
        admin: {},
        content: { getAccount: async () => account },
      }));
      const { Route } = await import("@/routes/admin");
      const beforeLoad = Route.options.beforeLoad as unknown as () => Promise<unknown>;
      return beforeLoad().then(
        (context) => ({ context, sentTo: undefined }),
        (thrown: { options?: { to?: string } }) => ({
          context: undefined,
          sentTo: thrown.options?.to,
        }),
      );
    };

    it("sends a visitor, and an account with no role, to the sign-in page", async () => {
      expect((await gate(null)).sentTo).toBe("/sign-in");
      const reader = { email: "reader@example.com", canEdit: false, hasOwner: true };
      expect((await gate(reader)).sentTo).toBe("/sign-in");
    });

    it("lets an editor in and hands the pages who they are", async () => {
      const editor = { email: "ed@example.com", canEdit: true, hasOwner: true };
      expect(await gate(editor)).toEqual({ context: { account: editor }, sentTo: undefined });
    });
  });
});
