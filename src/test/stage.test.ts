// The stage setting: one value, three stages, and what follows from it for the developer
// screens. The chain is setting -> stage -> route guard -> whether the screen's code loads.
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { registry } from "@/domain/registry.gen";
import { resolveStage } from "@/lib/stage";
import { routeTree } from "@/routeTree.gen";

describe("stage: resolveStage", () => {
  it("is development on the dev server and production in a build when nothing is set", () => {
    expect(resolveStage(undefined, true)).toBe("development");
    expect(resolveStage(undefined, false)).toBe("production");
    expect(resolveStage("", false)).toBe("production");
  });

  it("takes the setting over the default, in a build and on the dev server", () => {
    expect(resolveStage("staging", false)).toBe("staging");
    expect(resolveStage("production", true)).toBe("production");
    expect(resolveStage("development", false)).toBe("development");
  });

  it("refuses a value that is not a stage and names the valid ones", () => {
    expect(() => resolveStage("prod", false)).toThrow(
      /VITE_APP_STAGE is "prod"\. Valid stages: development, staging, production\./,
    );
  });
});

const ROUTES = {
  "/dev": "@/routes/dev",
  "/dev/": "@/routes/dev.index",
  "/dev/hues": "@/routes/dev.hues",
  "/dev/sections": "@/routes/dev.sections",
  "/dev/kinds": "@/routes/dev.kinds",
  "/dev/patterns": "@/routes/dev.patterns",
} as const;

describe("stage: developer screens", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    vi.doUnmock("@/domain/devfactory");
  });

  /** Loads a route as a build for one stage would, and reports whether the domain was imported. */
  const load = async (module: string, setting: string | undefined, devServer: boolean) => {
    vi.resetModules();
    vi.stubEnv("DEV", devServer);
    vi.stubEnv("VITE_APP_STAGE", setting ?? "");
    const imported = vi.fn();
    vi.doMock("@/domain/devfactory", () => {
      imported();
      return {};
    });
    const { Route } = (await import(/* @vite-ignore */ module)) as {
      Route: { options: { beforeLoad?: () => void } };
    };
    const { developerScreens, stage } = await import("@/lib/stage");
    let thrown: unknown;
    try {
      Route.options.beforeLoad?.();
    } catch (error) {
      thrown = error;
    }
    return { thrown, imported, developerScreens, stage };
  };

  it.each(Object.entries(ROUTES))("%s is open in development and in staging", async (_, module) => {
    for (const [setting, devServer] of [
      [undefined, true],
      ["staging", false],
      ["development", false],
    ] as const) {
      const result = await load(module, setting, devServer);
      expect(result.developerScreens).toBe(true);
      expect(result.developerScreens).toBe(result.stage !== "production");
      expect(result.thrown).toBeUndefined();
    }
  });

  it.each(Object.entries(ROUTES))(
    "%s answers not-found in production and never imports the screens",
    async (_, module) => {
      for (const [setting, devServer] of [
        [undefined, false],
        ["production", false],
        ["production", true],
      ] as const) {
        const result = await load(module, setting, devServer);
        expect(result.stage).toBe("production");
        expect(result.developerScreens).toBe(false);
        expect(result.thrown).toMatchObject({ isNotFound: true });
        expect(result.imported).not.toHaveBeenCalled();
      }
    },
  );

  it("has a route for every screen the registry lists, so no navigation link is dead", async () => {
    const { devFrame } = await import("@/domain/devfactory");
    const screens = devFrame.screensOf.fn(registry);
    expect(screens.map((screen) => screen.path)).toEqual([
      "/dev",
      "/dev/hues",
      "/dev/kinds",
      "/dev/patterns",
      "/dev/sections",
    ]);
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const screen of screens) {
      const id = router.matchRoutes(screen.path).at(-1)?.routeId;
      expect(id).toBe(screen.path === "/dev" ? "/dev/" : screen.path);
    }
  });
});
