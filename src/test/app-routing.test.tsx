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
