// @vitest-environment node
import { describe, expect, it } from "vitest";

import { aiProviderIds, createAiAdapter } from "@/adapters/ai";
import { createMemoryAiAdapter } from "@/adapters/ai/providers/memory";
import { createDbAdapter, dbProviderIds } from "@/adapters/db";
import { createKpiAdapter, kpiProviderIds } from "@/adapters/kpi";
import { createRegistry, UnknownProviderError } from "@/adapters/shared";

import { describeAiContract } from "./ai.contract";
import { describeDbContract } from "./db.contract";
import { describeKpiContract } from "./kpi.contract";

// Registering a provider is enough to put it under its adapter's contract suite.
for (const id of dbProviderIds) describeDbContract(id, () => createDbAdapter(id));
for (const id of kpiProviderIds) describeKpiContract(id, () => createKpiAdapter(id));
for (const id of aiProviderIds) describeAiContract(id, () => createAiAdapter(id));

describe("adapter registries", () => {
  it("each adapter ships the in-memory reference provider", () => {
    expect(dbProviderIds).toContain("memory");
    expect(kpiProviderIds).toContain("memory");
    expect(aiProviderIds).toContain("memory");
  });

  it("refuses a provider id that is not registered and names the known ones", () => {
    for (const create of [createDbAdapter, createKpiAdapter, createAiAdapter]) {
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
