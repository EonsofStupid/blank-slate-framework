// The UI contract: a component whose props are a schema, with example props that must render.
import type { Type } from "arktype";
import { type } from "arktype";
import type { ReactNode } from "react";
import { ContractError, declare, seal, type Unit } from "./shared";

const UiDeclaration = type({
  name: /^[A-Z][A-Za-z0-9]*$/,
  render: "Function",
  examples: "object[] >= 1",
});

export interface Ui<TProps> extends Unit<"ui"> {
  readonly props: Type<TProps>;
  /** Example props. Each must pass the schema and render; they also feed previews. */
  readonly examples: readonly TProps[];
  /** The component to render. It checks its props before it draws anything. */
  readonly Component: (props: TProps) => ReactNode;
}

export function defineUi<TProps>(declaration: {
  name: string;
  props: Type<TProps>;
  render: (props: TProps) => ReactNode;
  examples: readonly TProps[];
}): Readonly<Ui<TProps>> {
  const { name } = declare("ui", UiDeclaration, declaration);
  // An ArkType schema is callable but is not an ordinary function, so it is checked by hand.
  if (typeof declaration.props !== "function")
    throw new ContractError("ui", name, "props must be an ArkType schema");
  const check = (props: unknown): TProps => {
    const result = declaration.props(props);
    if (result instanceof type.errors)
      throw new ContractError("ui", name, `props rejected: ${result.summary.replace(/\n/g, "; ")}`);
    return result as TProps;
  };
  for (const example of declaration.examples) check(example);
  // defineUi runs once at module scope, so this function is created once per unit, not per render.
  const component = (props: TProps) => declaration.render(check(props));
  component.displayName = name;
  return seal({
    kind: "ui",
    name,
    props: declaration.props,
    examples: Object.freeze([...declaration.examples]),
    Component: component,
  });
}
