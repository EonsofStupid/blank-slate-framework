// @vitest-environment node
import { describe, expect, it } from "vitest";

import { aiProviderIds, createAiAdapter } from "@/adapters/ai";
import { createMemoryAiAdapter } from "@/adapters/ai/providers/memory";
import { authProviderIds, createAuthAdapter } from "@/adapters/auth";
import { createMemoryAuthAdapter } from "@/adapters/auth/providers/memory";
import { createSupabaseAuthAdapterOn } from "@/adapters/auth/providers/supabase";
import { createDbAdapter, dbProviderIds } from "@/adapters/db";
import { createKpiAdapter, kpiProviderIds } from "@/adapters/kpi";
import { createRegistry, UnknownProviderError } from "@/adapters/shared";
import { describeAiContract } from "./ai.contract";
import { describeAuthContract } from "./auth.contract";
import { describeDbContract } from "./db.contract";
import { describeKpiContract } from "./kpi.contract";
import { createPgliteDbAdapter, createStandInSupabaseDbAdapter } from "./postgres.harness";

// Registering a provider is enough to put it under its adapter's contract suite. A provider
// that needs a server gets a stand-in here so the suite still runs wherever the gate runs:
// the Postgres provider runs on an in-process Postgres built from the real migrations.
const standIns: Readonly<Record<string, () => ReturnType<typeof createDbAdapter>>> = {
  postgres: () => createPgliteDbAdapter(),
  supabase: createStandInSupabaseDbAdapter,
};

// Supabase Auth's stand-in answers the provider's requests from the in-memory provider, so the
// suite proves what the provider asks for and how it reads the answers, not Supabase itself.
function authApi(): typeof fetch {
  const memory = createMemoryAuthAdapter();
  const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
  const session = (s: { accessToken: string; refreshToken: string; user: unknown } | null) =>
    s
      ? answer(200, { access_token: s.accessToken, refresh_token: s.refreshToken, user: s.user })
      : answer(400, { error_code: "invalid_credentials" });
  return async (input, init) => {
    const address = new URL(String(input));
    const path = address.pathname.replace("/auth/v1/", "") + address.search;
    const {
      email = "",
      password = "",
      refresh_token: refreshToken = "",
    } = JSON.parse(typeof init?.body === "string" ? init.body : "{}") as Record<string, string>;
    const token = new Headers(init?.headers).get("authorization")?.replace("Bearer ", "") ?? "";
    if (path === "signup")
      try {
        const made = await memory.signUp(email, password);
        return session(made.status === "signed-in" ? made.session : null);
      } catch (error) {
        return answer(422, { msg: (error as Error).message });
      }
    if (path === "token?grant_type=password") return session(await memory.signIn(email, password));
    if (path === "token?grant_type=refresh_token")
      return session(await memory.refresh(refreshToken));
    if (path === "logout") {
      await memory.signOut(token);
      return answer(204, null);
    }
    const user = await memory.verify(token);
    return user ? answer(200, user) : answer(401, { msg: "invalid JWT" });
  };
}
const authStandIns: Readonly<Record<string, () => ReturnType<typeof createAuthAdapter>>> = {
  supabase: () =>
    createSupabaseAuthAdapterOn({
      url: "http://supabase.test",
      publishableKey: "sb_publishable_test",
      fetch: authApi(),
    }),
};
for (const id of authProviderIds)
  describeAuthContract(id, authStandIns[id] ?? (() => createAuthAdapter(id)));
for (const id of dbProviderIds) describeDbContract(id, standIns[id] ?? (() => createDbAdapter(id)));
for (const id of kpiProviderIds) describeKpiContract(id, () => createKpiAdapter(id));
for (const id of aiProviderIds) describeAiContract(id, () => createAiAdapter(id));

describe("adapter registries", () => {
  it("each adapter ships the in-memory reference provider", () => {
    expect(dbProviderIds).toContain("memory");
    expect(kpiProviderIds).toContain("memory");
    expect(aiProviderIds).toContain("memory");
    expect(authProviderIds).toContain("memory");
  });

  it("refuses a provider id that is not registered and names the known ones", () => {
    for (const create of [createDbAdapter, createKpiAdapter, createAiAdapter, createAuthAdapter]) {
      expect(() => create("does-not-exist")).toThrow(UnknownProviderError);
      expect(() => create("does-not-exist")).toThrow(/Registered: memory/);
    }
  });

  it("does not treat inherited object keys as providers", () => {
    const registry = createRegistry<{ ok: true }>("demo", { real: () => ({ ok: true }) });
    expect(registry.create("real")).toEqual({ ok: true });
    expect(() => registry.create("toString")).toThrow(UnknownProviderError);
    expect(() => registry.create("constructor")).toThrow(UnknownProviderError);
  });
});

describe("memory aiAdapter", () => {
  it("echoes the last user message", async () => {
    const reply = await createMemoryAiAdapter().complete({
      messages: [
        { role: "user", content: "first" },
        { role: "assistant", content: "ok" },
        { role: "user", content: "second question" },
      ],
    });
    expect(reply.text).toBe("echo: second question");
    expect(reply.usage).toEqual({ inputTokens: 4, outputTokens: 3 });
  });
});
