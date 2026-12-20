import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { DialogPrimitive, useSectionStyle } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** The words on the button that opens the dialog. */
  trigger: "string > 0",
  title: "string > 0",
  "description?": "string",
  "children?": type("unknown").as<ReactNode>(),
  /** The words on the button that closes it. */
  "closeLabel?": "string > 0",
  /** A modal dialog makes the page behind it inert. Default true. */
  "modal?": "boolean",
  "open?": "boolean",
  "defaultOpen?": "boolean",
  "onOpenChange?": type("Function").as<(open: boolean) => void>(),
});

function DialogView({ modal = true, closeLabel = "Close", ...props }: typeof Props.infer) {
  // The dialog is drawn at the end of the page, so it carries the section style itself.
  const sectionStyle = useSectionStyle();
  const part = (name: string) => renderForge({ kind: "dialog", part: name });
  return (
    <DialogPrimitive
      look={renderForge({ kind: "dialog", sectionStyle })}
      backdropLook={part("backdrop")}
      titleLook={part("title")}
      descriptionLook={part("description")}
      actionsLook={part("actions")}
      triggerLook={part("trigger")}
      closeLook={part("close")}
      modal={modal}
      closeLabel={closeLabel}
      {...props}
    />
  );
}

/** A dialog opened by a button. Modal by default; `modal: false` leaves the page usable. */
export const dialogUi = defineUi({
  name: "Dialog",
  props: Props,
  render: DialogView,
  examples: [
    {
      trigger: "Edit profile",
      title: "Edit profile",
      description: "Changes are saved when you close the dialog.",
      children: "Name, picture and links go here.",
    },
    { trigger: "Show notes", title: "Notes", modal: false, children: "The page stays usable." },
  ],
});
export const Dialog = dialogUi.Component;
