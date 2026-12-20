import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { MenuPrimitive, useSectionStyle } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The words on the menu button. */
  trigger: "string > 0",
  items: type({ id: "string > 0", label: "string > 0", "disabled?": "boolean" })
    .array()
    .atLeastLength(1),
  /** Called with the id of the item chosen. */
  onAction: type("Function").as<(id: string) => void>(),
  "open?": "boolean",
  "onOpenChange?": type("Function").as<(open: boolean) => void>(),
});

function MenuView(props: typeof Props.infer) {
  const sectionStyle = useSectionStyle();
  return (
    <MenuPrimitive
      look={renderForge({ kind: "menu", sectionStyle })}
      itemLook={renderForge({ kind: "menu", part: "item" })}
      triggerLook={renderForge({ kind: "menu", part: "trigger" })}
      {...props}
    />
  );
}

/** A button that opens a list of actions. */
export const menuUi = defineUi({
  name: "Menu",
  props: Props,
  render: MenuView,
  examples: [
    {
      trigger: "Actions",
      items: [
        { id: "copy", label: "Copy" },
        { id: "rename", label: "Rename" },
        { id: "archive", label: "Archive", disabled: true },
        { id: "delete", label: "Delete" },
      ],
      onAction: () => {},
    },
  ],
});
export const Menu = menuUi.Component;
