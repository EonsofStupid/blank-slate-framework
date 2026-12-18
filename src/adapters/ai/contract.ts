/**
 * aiAdapter contract: model calls.
 * Provisional and deliberately small until the architecture pass defines real needs.
 */
export interface AiMessage {
  readonly role: "system" | "user" | "assistant";
  readonly content: string;
}

export interface AiCompletionRequest {
  /** Conversation so far. Must contain at least one user message. */
  readonly messages: readonly AiMessage[];
  readonly maxOutputTokens?: number;
}

export interface AiCompletion {
  readonly text: string;
  readonly usage: { readonly inputTokens: number; readonly outputTokens: number };
}

/** Thrown when a request is invalid before or after reaching the model. */
export class AiRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiRequestError";
  }
}

export interface AiAdapter {
  readonly provider: string;
  /** Resolves the model's reply. Rejects with AiRequestError when there is no user message. */
  complete(request: AiCompletionRequest): Promise<AiCompletion>;
}
