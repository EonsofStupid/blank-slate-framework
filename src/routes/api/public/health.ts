import { createFileRoute } from "@tanstack/react-router";

import { readHealth } from "@/lib/health.server";

// For a monitor or a reverse proxy: the stage, the version and whether the database answers.
// It is public and holds nothing private. 200 when everything answers, 503 when it does not.
export const Route = createFileRoute("/api/public/health")({
  server: {
    handlers: {
      GET: async () => {
        const health = await readHealth();
        return Response.json(health, {
          status: health.status === "ok" ? 200 : 503,
          headers: { "cache-control": "no-store" },
        });
      },
    },
  },
});
