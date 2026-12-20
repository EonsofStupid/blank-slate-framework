// @vitest-environment node
// The health report: configuration in -> provider -> ping -> what a monitor reads.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { version } from "../../package.json";

describe("health", () => {
  // A database that cannot be reached is logged on the server; the log is not the subject here.
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const read = async (env: Record<string, string>) => {
    vi.resetModules();
    for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
    const { readHealth } = await import("@/lib/health.server");
    return readHealth();
  };

  it("reports the stage, the version and a reachable in-memory database by default", async () => {
    const nothing = { DB_PROVIDER: "", SUPABASE_URL: "", DATABASE_URL: "" };
    expect(await read({ ...nothing, VITE_APP_STAGE: "staging" })).toEqual({
      status: "ok",
      stage: "staging",
      version,
      database: { provider: "memory", reachable: true },
    });
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("picks the database the host offers when none is named: Supabase, then Postgres, then memory", async () => {
    const provider = async (env: Record<string, string>) => {
      vi.resetModules();
      for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
      return (await import("@/lib/db.server")).configuredDbProvider();
    };
    const both = {
      DB_PROVIDER: "",
      SUPABASE_URL: "https://x.supabase.co",
      DATABASE_URL: "postgres://u:password@h/d",
    };
    expect(await provider(both)).toBe("supabase");
    expect(await provider({ ...both, SUPABASE_URL: "" })).toBe("postgres");
    expect(await provider({ ...both, SUPABASE_URL: "", DATABASE_URL: "" })).toBe("memory");
    expect(await provider({ ...both, DB_PROVIDER: "memory" })).toBe("memory");
  });

  it("reports a Postgres that does not answer as degraded, without throwing", async () => {
    const health = await read({
      DB_PROVIDER: "postgres",
      DATABASE_URL: "postgres://nobody:nothing@127.0.0.1:1/none",
    });
    expect(health.status).toBe("degraded");
    expect(health.database).toEqual({ provider: "postgres", reachable: false });
  }, 20_000);

  it("reports a provider that is misconfigured or unknown as not reachable", async () => {
    const missing = await read({ DB_PROVIDER: "postgres", DATABASE_URL: "" });
    expect(missing.database).toEqual({ provider: "postgres", reachable: false });
    const unknown = await read({ DB_PROVIDER: "oracle" });
    expect(unknown).toMatchObject({ status: "degraded", database: { reachable: false } });
  });

  it("answers 200 when healthy and 503 when not, and is never cached", async () => {
    const call = async (env: Record<string, string>) => {
      vi.resetModules();
      for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
      const { Route } = await import("@/routes/api/public/health");
      const handlers = (
        Route.options as { server?: { handlers?: { GET?: () => Promise<Response> } } }
      ).server?.handlers;
      if (!handlers?.GET) throw new Error("the health route has no GET handler");
      return handlers.GET();
    };
    const healthy = await call({ DB_PROVIDER: "memory" });
    expect(healthy.status).toBe(200);
    expect(healthy.headers.get("cache-control")).toBe("no-store");
    expect(await healthy.json()).toMatchObject({ status: "ok", database: { reachable: true } });
    const broken = await call({ DB_PROVIDER: "postgres", DATABASE_URL: "" });
    expect(broken.status).toBe(503);
  });
});
