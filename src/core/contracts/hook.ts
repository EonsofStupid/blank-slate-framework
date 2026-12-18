// The hook contract: a React hook with a name React and the linter both recognise.
import { type } from "arktype";
import { declare, seal, type Unit } from "./shared";

const HookDeclaration = type({ name: /^use[A-Z][A-Za-z0-9]*$/, use: "Function" });

export interface Hook<TArgs extends readonly unknown[], TResult> extends Unit<"hook"> {
  readonly use: (...args: TArgs) => TResult;
}

export function defineHook<TArgs extends readonly unknown[], TResult>(declaration: {
  name: string;
  use: (...args: TArgs) => TResult;
}): Readonly<Hook<TArgs, TResult>> {
  const { name } = declare("hook", HookDeclaration, declaration);
  return seal({ kind: "hook", name, use: declaration.use });
}
