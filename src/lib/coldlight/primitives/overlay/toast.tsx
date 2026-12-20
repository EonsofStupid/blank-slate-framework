// Toasts: short notices that arrive without taking focus. They are drawn in a region that is in
// the page from the start and is a polite live region, so a screen reader announces each notice
// as it arrives; an urgent notice is an alert and is announced at once. A queue holds the notices:
// a few are shown, the rest wait their turn. Each closes after a dwell time that pauses while the
// pointer or focus is on it, or when its close button is pressed. The region stays reachable
// while a modal dialog makes the rest of the page inert.
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Resolved } from "../../resolver";
import { LIVE_ATTRIBUTE } from "./layers";
import { paintLook } from "./look";
import { usePresence } from "./presence";
import { ActionButton } from "./trigger";

export type ToastTone = "neutral" | "urgent";

export interface Toast {
  readonly id: string;
  readonly message: string;
  readonly tone: ToastTone;
  /** True once it has been asked to close and is playing out. */
  readonly leaving: boolean;
}

export interface ToastQueue {
  /** Queues a notice and returns its id. */
  add(message: string, tone?: ToastTone): string;
  /** Asks a notice to close; it plays out, then leaves the queue. */
  close(id: string): void;
  /** Takes a notice out of the queue at once. */
  remove(id: string): void;
  subscribe(listener: () => void): () => void;
  /** The notices being shown, oldest first. */
  shown(): readonly Toast[];
  /** How many notices wait behind the ones shown. */
  waiting(): number;
}

/** A queue that shows at most `visible` notices at a time. */
export function createToastQueue(visible: number): ToastQueue {
  let all: Toast[] = [];
  let shown: readonly Toast[] = [];
  let count = 0;
  const listeners = new Set<() => void>();
  const changed = () => {
    shown = all.slice(0, Math.max(1, visible));
    for (const listener of listeners) listener();
  };
  return {
    add(message, tone = "neutral") {
      count += 1;
      const id = `toast-${count}`;
      all = [...all, { id, message, tone, leaving: false }];
      changed();
      return id;
    },
    close(id) {
      all = all.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast));
      changed();
    },
    remove(id) {
      all = all.filter((toast) => toast.id !== id);
      changed();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    shown: () => shown,
    waiting: () => Math.max(0, all.length - shown.length),
  };
}

function ToastView({
  toast,
  queue,
  look,
  messageLook,
  closeLook,
  closeLabel,
  dwell,
}: {
  toast: Toast;
  queue: ToastQueue;
  look: Resolved;
  messageLook: Resolved;
  closeLook: Resolved;
  closeLabel: string;
  dwell: number;
}) {
  const element = useRef<HTMLLIElement>(null);
  const presence = usePresence(!toast.leaving, element);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { id, leaving } = toast;

  const start = () => {
    clearTimeout(timer.current);
    if (!leaving && dwell > 0) timer.current = setTimeout(() => queue.close(id), dwell * 1000);
  };
  const pause = () => clearTimeout(timer.current);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the timer starts once per notice
  useEffect(() => {
    start();
    return pause;
  }, [id, leaving]);
  useEffect(() => {
    if (!presence.mounted) queue.remove(id);
  }, [presence.mounted, queue, id]);

  if (!presence.mounted) return null;
  return (
    <li
      ref={element}
      {...paintLook(look)}
      {...presence.attrs}
      onPointerEnter={pause}
      onPointerLeave={start}
      onFocus={pause}
      onBlur={start}
    >
      <p {...messageLook.dataAttrs} {...(toast.tone === "urgent" ? { role: "alert" } : {})}>
        {toast.message}
      </p>
      <ActionButton look={closeLook} onPress={() => queue.close(id)}>
        {closeLabel}
      </ActionButton>
    </li>
  );
}

export function ToastRegionPrimitive({
  look,
  listLook,
  itemLook,
  messageLook,
  closeLook,
  label,
  closeLabel,
  queue,
  dwell,
}: {
  look: Resolved;
  listLook: Resolved;
  itemLook: (tone: ToastTone) => Resolved;
  messageLook: Resolved;
  closeLook: Resolved;
  label: string;
  closeLabel: string;
  queue: ToastQueue;
  /** Seconds a notice stays before it closes by itself. */
  dwell: number;
}) {
  const toasts = useSyncExternalStore(queue.subscribe, queue.shown, queue.shown);
  return (
    <section
      aria-label={label}
      {...paintLook(look)}
      {...{ [LIVE_ATTRIBUTE]: "" }}
      className="fixed right-inline-none bottom-block-none"
    >
      {/* The live region is a plain element: a list may not take the status role. */}
      <div role="status" aria-live="polite">
        <ol {...listLook.dataAttrs}>
          {toasts.map((toast) => (
            <ToastView
              key={toast.id}
              toast={toast}
              queue={queue}
              look={itemLook(toast.tone)}
              messageLook={messageLook}
              closeLook={closeLook}
              closeLabel={closeLabel}
              dwell={dwell}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
