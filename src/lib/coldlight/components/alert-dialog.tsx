import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { AlertDialogPrimitive, useSectionStyle } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  trigger: "string > 0",
  title: "string > 0",
  description: "string > 0",
  confirmLabel: "string > 0",
  "cancelLabel?": "string > 0",
  onConfirm: type("Function").as<() => void>(),
  "onCancel?": type("Function").as<() => void>(),
  "open?": "boolean",
  "defaultOpen?": "boolean",
  "onOpenChange?": type("Function").as<(open: boolean) => void>(),
});

function AlertDialogView({ cancelLabel = "Cancel", ...props }: typeof Props.infer) {
  const sectionStyle = useSectionStyle();
  const part = (name: string) => renderForge({ kind: "alert-dialog", part: name });
  return (
    <AlertDialogPrimitive
      look={renderForge({ kind: "alert-dialog", sectionStyle })}
      backdropLook={part("backdrop")}
      titleLook={part("title")}
      descriptionLook={part("description")}
      actionsLook={part("actions")}
      triggerLook={part("trigger")}
      cancelLook={part("cancel")}
      confirmLook={part("confirm")}
      cancelLabel={cancelLabel}
      {...props}
    />
  );
}

/** Asks for a decision before something that cannot be undone. Focus starts on Cancel. */
export const alertDialogUi = defineUi({
  name: "AlertDialog",
  props: Props,
  render: AlertDialogView,
  examples: [
    {
      trigger: "Delete page",
      title: "Delete this page?",
      description: "The page and its history are removed. This cannot be undone.",
      confirmLabel: "Delete",
      onConfirm: () => {},
    },
  ],
});
export const AlertDialog = alertDialogUi.Component;
