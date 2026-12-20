// Dialog and alert dialog, per the WAI-ARIA Authoring Practices "Dialog (Modal)" and "Alert and
// Message Dialogs" patterns. A modal dialog makes the page behind it inert, keeps Tab inside,
// closes on Escape and returns focus to the button that opened it. A non-modal dialog moves focus
// in and closes on Escape, but leaves the page usable.
import { type ReactNode, useId, useRef } from "react";
import type { Resolved } from "../../resolver";
import { paintLook } from "./look";
import { useOpenState, useOverlay } from "./overlay";
import { Portal } from "./portal";
import { ActionButton, TriggerButton } from "./trigger";

export interface DialogLooks {
  look: Resolved;
  backdropLook: Resolved;
  titleLook: Resolved;
  descriptionLook: Resolved;
  actionsLook: Resolved;
  triggerLook: Resolved;
  closeLook: Resolved;
}

/** Centered in the viewport, as tall as its content and never taller than the viewport. */
const CENTERED = "fixed inset-block-none m-auto h-fit max-h-full overflow-auto";

export function DialogPrimitive({
  look,
  backdropLook,
  titleLook,
  descriptionLook,
  actionsLook,
  triggerLook,
  closeLook,
  trigger,
  title,
  description,
  closeLabel,
  modal,
  open: wanted,
  defaultOpen,
  onOpenChange,
  children,
}: DialogLooks & {
  trigger: string;
  title: string;
  description?: string | undefined;
  closeLabel: string;
  modal: boolean;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  children?: ReactNode;
}) {
  const [open, setOpen] = useOpenState(wanted, defaultOpen, onOpenChange);
  const panel = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const overlay = useOverlay(panel, {
    open,
    modal,
    onDismiss: () => setOpen(false),
    // A press outside closes a modal dialog through its backdrop; a non-modal one stays.
    outside: modal,
    inside: () => [triggerRef.current],
    returnFocus: () => triggerRef.current,
  });
  return (
    <>
      <TriggerButton
        look={triggerLook}
        buttonRef={triggerRef}
        layout="inline-flex items-center justify-center"
        popup="dialog"
        open={open}
        controls={overlay.mounted ? `${id}-dialog` : undefined}
        onPress={() => setOpen(!open)}
      >
        {trigger}
      </TriggerButton>
      {overlay.mounted ? (
        <Portal>
          {modal ? (
            <div
              {...paintLook(backdropLook)}
              {...overlay.attrs}
              className="fixed inset-block-none"
            />
          ) : null}
          <div
            ref={panel}
            id={`${id}-dialog`}
            role="dialog"
            aria-modal={modal || undefined}
            aria-labelledby={`${id}-title`}
            aria-describedby={description ? `${id}-description` : undefined}
            tabIndex={-1}
            {...paintLook(look)}
            {...overlay.attrs}
            className={CENTERED}
          >
            <h2 id={`${id}-title`} {...titleLook.dataAttrs}>
              {title}
            </h2>
            {description ? (
              <p id={`${id}-description`} {...descriptionLook.dataAttrs}>
                {description}
              </p>
            ) : null}
            {children}
            <div {...actionsLook.dataAttrs}>
              <ActionButton look={closeLook} onPress={() => setOpen(false)}>
                {closeLabel}
              </ActionButton>
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}

export interface AlertDialogLooks {
  look: Resolved;
  backdropLook: Resolved;
  titleLook: Resolved;
  descriptionLook: Resolved;
  actionsLook: Resolved;
  triggerLook: Resolved;
  cancelLook: Resolved;
  confirmLook: Resolved;
}

/**
 * An alert dialog asks for a decision. It is always modal, a press outside does not dismiss it,
 * focus starts on the least destructive action (Cancel), and Escape cancels.
 */
export function AlertDialogPrimitive({
  look,
  backdropLook,
  titleLook,
  descriptionLook,
  actionsLook,
  triggerLook,
  cancelLook,
  confirmLook,
  trigger,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onConfirm,
  onCancel,
  open: wanted,
  defaultOpen,
  onOpenChange,
}: AlertDialogLooks & {
  trigger: string;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel?: (() => void) | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}) {
  const [open, setOpen] = useOpenState(wanted, defaultOpen, onOpenChange);
  const panel = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const cancel = () => {
    setOpen(false);
    onCancel?.();
  };
  const overlay = useOverlay(panel, {
    open,
    modal: true,
    outside: false,
    onDismiss: cancel,
    initialFocus: () => cancelRef.current,
    returnFocus: () => triggerRef.current,
  });
  return (
    <>
      <TriggerButton
        look={triggerLook}
        buttonRef={triggerRef}
        layout="inline-flex items-center justify-center"
        popup="dialog"
        open={open}
        controls={overlay.mounted ? `${id}-dialog` : undefined}
        onPress={() => setOpen(true)}
      >
        {trigger}
      </TriggerButton>
      {overlay.mounted ? (
        <Portal>
          <div {...paintLook(backdropLook)} {...overlay.attrs} className="fixed inset-block-none" />
          <div
            ref={panel}
            id={`${id}-dialog`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-description`}
            tabIndex={-1}
            {...paintLook(look)}
            {...overlay.attrs}
            className={CENTERED}
          >
            <h2 id={`${id}-title`} {...titleLook.dataAttrs}>
              {title}
            </h2>
            <p id={`${id}-description`} {...descriptionLook.dataAttrs}>
              {description}
            </p>
            <div {...actionsLook.dataAttrs}>
              <ActionButton look={cancelLook} buttonRef={cancelRef} onPress={cancel}>
                {cancelLabel}
              </ActionButton>
              <ActionButton
                look={confirmLook}
                onPress={() => {
                  setOpen(false);
                  onConfirm();
                }}
              >
                {confirmLabel}
              </ActionButton>
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}
