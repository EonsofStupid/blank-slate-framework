import { defineUtil } from "@/core/contracts";
import type { RouteRow } from "./schema";

/** One row per route, sorted, each marked as a developer screen (under /dev) or a public page. */
export const routeRows = defineUtil({
  name: "routeRows",
  fn: (paths: readonly string[]): RouteRow[] =>
    [...new Set(paths.map((path) => (path.length > 1 ? path.replace(/\/$/, "") : path)))]
      .sort((a, b) => a.localeCompare(b))
      .map((path) => ({
        id: path,
        cells: {
          path,
          audience:
            path === "/dev" || path.startsWith("/dev/")
              ? "developers (not in production)"
              : "everyone",
        },
      })),
  examples: [
    {
      args: [["/dev/", "/", "/dev/kinds", "/dev"]],
      returns: [
        { id: "/", cells: { path: "/", audience: "everyone" } },
        { id: "/dev", cells: { path: "/dev", audience: "developers (not in production)" } },
        {
          id: "/dev/kinds",
          cells: { path: "/dev/kinds", audience: "developers (not in production)" },
        },
      ],
    },
  ],
});
