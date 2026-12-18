import { type AiAdapter, AiRequestError } from "../contract";

const tokens = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Deterministic reference provider: replies by echoing the last user message. No model call. */
export function createMemoryAiAdapter(): AiAdapter {
  return {
    provider: "memory",
    async complete({ messages }) {
      const lastUser = messages.filter((message) => message.role === "user").at(-1);
      if (!lastUser) throw new AiRequestError("A completion needs at least one user message.");
      const text = `echo: ${lastUser.content}`;
      return {
        text,
        usage: {
          inputTokens: messages.reduce((sum, message) => sum + tokens(message.content), 0),
          outputTokens: tokens(text),
        },
      };
    },
  };
}
