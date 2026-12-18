// The plugin contract: one contribution to a named slot. Slots are dotted names owned by
// whoever renders them; the first host that reads a slot defines what a contribution holds.
import { type } from "arktype";
import { declare, KebabName, seal, type Unit } from "./shared";

const PluginDeclaration = type({
  name: KebabName,
  slot: /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/,
  "order?": "number.integer",
  contribute: "Function",
});

export interface Plugin<TContribution> extends Unit<"plugin"> {
  readonly slot: string;
  /** Lower numbers come first within a slot. */
  readonly order: number;
  readonly contribute: () => TContribution;
}

export function definePlugin<TContribution>(declaration: {
  name: string;
  slot: string;
  order?: number;
  contribute: () => TContribution;
}): Readonly<Plugin<TContribution>> {
  const checked = declare("plugin", PluginDeclaration, declaration);
  return seal({
    kind: "plugin",
    name: checked.name,
    slot: checked.slot,
    order: checked.order ?? 0,
    contribute: declaration.contribute,
  });
}
