import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { DURATIONS, NUMBERS } from "../generated/numbers";
import { createToastQueue, type ToastQueue, ToastRegionPrimitive } from "../primitives";
import { renderForge } from "../resolver";

/** The app's notices. `toasts.add("Saved")` shows one in every Toaster that reads this queue. */
export const toasts: ToastQueue = createToastQueue(NUMBERS["cl-toast-visible"]);

const Props = type({
  /** The name of the region, read by screen readers. */
  label: "string > 0",
  "closeLabel?": "string > 0",
  /** The queue to show. Left out: `toasts`. */
  "queue?": type("object").as<ToastQueue>(),
});

const itemLook = (tone: "neutral" | "urgent") =>
  renderForge({ kind: "toast", part: "item", variants: { tone } });

function ToasterView({ label, closeLabel = "Dismiss", queue = toasts }: typeof Props.infer) {
  return (
    <ToastRegionPrimitive
      look={renderForge({ kind: "toast" })}
      listLook={renderForge({ kind: "toast", part: "list" })}
      itemLook={itemLook}
      messageLook={renderForge({ kind: "toast", part: "message" })}
      closeLook={renderForge({ kind: "toast", part: "close" })}
      label={label}
      closeLabel={closeLabel}
      queue={queue}
      dwell={DURATIONS["cl-toast-dwell"]}
    />
  );
}

/** Where notices appear. Put one in the frame; add notices with `toasts.add`. */
export const toasterUi = defineUi({
  name: "Toaster",
  props: Props,
  render: ToasterView,
  examples: [{ label: "Notifications" }],
});
export const Toaster = toasterUi.Component;
