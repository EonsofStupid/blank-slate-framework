import { describe, expect, it } from "vitest";

import type { KpiAdapter } from "@/adapters/kpi";

/** Every kpiAdapter provider must pass this suite. */
export function describeKpiContract(provider: string, create: () => KpiAdapter) {
  describe(`kpiAdapter contract: ${provider}`, () => {
    it("reports its provider id", () => {
      expect(create().provider).toBe(provider);
    });

    it("counts nothing before any event is tracked", async () => {
      expect(await create().count({ name: "signup", from: 0, to: 1_000 })).toBe(0);
    });

    it("counts only events with the requested name", async () => {
      const kpi = create();
      await kpi.track({ name: "signup", at: 100 });
      await kpi.track({ name: "signup", at: 200, properties: { plan: "pro" } });
      await kpi.track({ name: "login", at: 150 });
      expect(await kpi.count({ name: "signup", from: 0, to: 1_000 })).toBe(2);
      expect(await kpi.count({ name: "login", from: 0, to: 1_000 })).toBe(1);
    });

    it("includes the lower bound and excludes the upper bound", async () => {
      const kpi = create();
      await kpi.track({ name: "signup", at: 100 });
      await kpi.track({ name: "signup", at: 200 });
      await kpi.track({ name: "signup", at: 300 });
      expect(await kpi.count({ name: "signup", from: 100, to: 300 })).toBe(2);
      expect(await kpi.count({ name: "signup", from: 101, to: 301 })).toBe(2);
      expect(await kpi.count({ name: "signup", from: 301, to: 400 })).toBe(0);
    });
  });
}
