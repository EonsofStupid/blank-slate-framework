import { createRegistry } from "../shared";
import type { AiAdapter } from "./contract";
import { createMemoryAiAdapter } from "./providers/memory";

export type { AiAdapter, AiCompletion, AiCompletionRequest, AiMessage } from "./contract";
export { AiRequestError } from "./contract";

const registry = createRegistry<AiAdapter>("ai", {
  memory: createMemoryAiAdapter,
});

/** Ids accepted by createAiAdapter. */
export const aiProviderIds = registry.ids;

/** Builds the aiAdapter for the provider named by configuration. */
export function createAiAdapter(provider: string): AiAdapter {
  return registry.create(provider);
}
