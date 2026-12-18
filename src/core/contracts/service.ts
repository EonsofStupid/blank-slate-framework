// The service contract: named operations whose input and output are both validated.
import type { Type } from "arktype";
import { type } from "arktype";
import { ContractError, declare, KebabName, seal, type Unit } from "./shared";

/** A validated operation. It takes untrusted input and resolves to checked output. */
export type Operation<TOutput> = (input: unknown) => Promise<TOutput>;

export interface OperationSpec<TInput, TOutput> {
  input: Type<TInput>;
  output: Type<TOutput>;
  run: (input: TInput) => TOutput | Promise<TOutput>;
}

const built = new WeakSet<object>();
const summary = (errors: { summary: string }) => errors.summary.replace(/\n/g, "; ");

/** Wraps one operation so nothing unvalidated goes in or comes out. */
export function operation<TInput, TOutput>(
  spec: OperationSpec<TInput, TOutput>,
): Operation<TOutput> {
  const call: Operation<TOutput> = async (input) => {
    const checked = spec.input(input);
    if (checked instanceof type.errors)
      throw new ContractError("service", "operation", `input rejected: ${summary(checked)}`);
    const result = spec.output(await spec.run(checked as TInput));
    if (result instanceof type.errors)
      throw new ContractError("service", "operation", `output rejected: ${summary(result)}`);
    return result as TOutput;
  };
  built.add(call);
  return call;
}

const ServiceDeclaration = type({ name: KebabName, operations: "object" });

export interface Service<TOperations extends Record<string, Operation<unknown>>>
  extends Unit<"service"> {
  readonly operations: Readonly<TOperations>;
}

export function defineService<
  const TOperations extends Record<string, Operation<unknown>>,
>(declaration: { name: string; operations: TOperations }): Readonly<Service<TOperations>> {
  const { name } = declare("service", ServiceDeclaration, declaration);
  const entries = Object.entries(declaration.operations);
  if (entries.length === 0) throw new ContractError("service", name, "declares no operations");
  for (const [key, call] of entries) {
    if (typeof call !== "function" || !built.has(call))
      throw new ContractError("service", name, `operation "${key}" was not built with operation()`);
  }
  return seal({ kind: "service", name, operations: Object.freeze({ ...declaration.operations }) });
}
