// The util contract: a pure function that ships with examples proving what it returns.
import { type } from "arktype";
import { ContractError, declare, seal, type Unit } from "./shared";

const UtilDeclaration = type({
  name: /^[a-z][A-Za-z0-9]*$/,
  fn: "Function",
  examples: "object[] >= 1",
});

export interface UtilExample<TArgs extends readonly unknown[], TResult> {
  args: TArgs;
  returns: TResult;
}

export interface Util<TArgs extends readonly unknown[], TResult> extends Unit<"util"> {
  readonly fn: (...args: TArgs) => TResult;
  readonly examples: readonly UtilExample<TArgs, TResult>[];
}

export function defineUtil<TArgs extends readonly unknown[], TResult>(declaration: {
  name: string;
  fn: (...args: TArgs) => TResult;
  examples: readonly UtilExample<TArgs, TResult>[];
}): Readonly<Util<TArgs, TResult>> {
  const { name } = declare("util", UtilDeclaration, declaration);
  for (const example of declaration.examples) {
    if (!Array.isArray(example.args) || !("returns" in example))
      throw new ContractError("util", name, "every example needs args and returns");
  }
  return seal({
    kind: "util",
    name,
    fn: declaration.fn,
    examples: Object.freeze([...declaration.examples]),
  });
}
