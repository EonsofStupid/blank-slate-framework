import { describe, expect, it } from "vitest";

import { type AiAdapter, AiRequestError } from "@/adapters/ai";

/** Every aiAdapter provider must pass this suite. It asserts shape, not wording. */
export function describeAiContract(provider: string, create: () => AiAdapter) {
  describe(`aiAdapter contract: ${provider}`, () => {
    it("reports its provider id", () => {
      expect(create().provider).toBe(provider);
    });

    it("replies with text and whole, positive token counts", async () => {
      const reply = await create().complete({
        messages: [
          { role: "system", content: "Be brief." },
          { role: "user", content: "Say hello" },
        ],
      });
      expect(reply.text.trim().length).toBeGreaterThan(0);
      expect(Number.isInteger(reply.usage.inputTokens)).toBe(true);
      expect(Number.isInteger(reply.usage.outputTokens)).toBe(true);
      expect(reply.usage.inputTokens).toBeGreaterThan(0);
      expect(reply.usage.outputTokens).toBeGreaterThan(0);
    });

    it("rejects a request with no user message", async () => {
      const ai = create();
      await expect(ai.complete({ messages: [] })).rejects.toBeInstanceOf(AiRequestError);
      await expect(
        ai.complete({ messages: [{ role: "system", content: "Be brief." }] }),
      ).rejects.toBeInstanceOf(AiRequestError);
    });
  });
}
