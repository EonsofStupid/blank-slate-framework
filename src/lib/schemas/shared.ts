import { type Type, type } from "arktype";

/** Thrown when untrusted input does not match its schema. The message lists every problem. */
export class InputValidationError extends Error {
  constructor(summary: string) {
    super(summary);
    this.name = "InputValidationError";
  }
}

/**
 * Turns a module-scope ArkType schema into a validator for an untrusted boundary:
 * `createServerFn().inputValidator(assertInput(schema))`.
 * Returns the schema's output or throws InputValidationError.
 */
export function assertInput<TOutput>(schema: Type<TOutput>): (input: unknown) => TOutput {
  return (input) => {
    const result = schema(input);
    if (result instanceof type.errors) throw new InputValidationError(result.summary);
    return result as TOutput;
  };
}

/**
 * Corrects a drifting numeric value instead of rejecting it: truncates to an integer and
 * clamps into [min, max]. Non-finite values fall back to min.
 */
export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  // Adding 0 turns the -0 that truncation can produce into 0.
  return Math.min(max, Math.max(min, Math.trunc(value))) + 0;
}
