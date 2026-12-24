// Press: one activation from a pointer, a mouse, a touch, the keyboard, or assistive
// technology, never two. A pointer press counts only when it is released over the element: it
// stops looking pressed while the pointer is away and starts again if it comes back. Enter and
// Space press on key up, as a native button does; a held key does not repeat.
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { isEmulatedMouse } from "../hover";

export type PressSource = "mouse" | "pen" | "touch" | "keyboard" | "virtual";

export interface PressEvent {
  source: PressSource;
}

export interface PressOptions {
  onPress?: ((event: PressEvent) => void) | undefined;
  onPressStart?: ((event: PressEvent) => void) | undefined;
  onPressEnd?: ((event: PressEvent) => void) | undefined;
  isDisabled?: boolean | undefined;
  /** Keys that press. Enter and Space for a button; Space only for a toggle such as a checkbox. */
  keys?: readonly string[] | undefined;
  /**
   * The element activates itself on a key, as a link does on Enter: the key only shows the
   * pressed look, and the click the browser sends is the press.
   */
  nativeKeyboard?: boolean | undefined;
}

export interface PressProps {
  onPointerDown?: (event: PointerEvent<Element>) => void;
  onPointerEnter?: (event: PointerEvent<Element>) => void;
  onPointerLeave?: (event: PointerEvent<Element>) => void;
  onMouseDown?: (event: MouseEvent<Element>) => void;
  onMouseEnter?: (event: MouseEvent<Element>) => void;
  onMouseLeave?: (event: MouseEvent<Element>) => void;
  onTouchStart?: (event: TouchEvent<Element>) => void;
  onTouchEnd?: (event: TouchEvent<Element>) => void;
  onKeyDown: (event: KeyboardEvent<Element>) => void;
  onKeyUp: (event: KeyboardEvent<Element>) => void;
  onBlur: () => void;
  onClick: (event: MouseEvent<Element>) => void;
}

interface Tracking {
  /** The pointer, or the key, holding the press. */
  by: { pointer: number; source: PressSource } | { key: string } | null;
  over: boolean;
  target: Element | null;
  /** The click that follows a press already counted is not counted again. */
  ignoreClick: boolean;
  release: (() => void) | null;
}

const SPACE_AND_ENTER = ["Enter", " "] as const;

export function usePress(options: PressOptions): { pressProps: PressProps; isPressed: boolean } {
  const [isPressed, setPressed] = useState(false);
  const latest = useRef(options);
  latest.current = options;
  const track = useRef<Tracking>({
    by: null,
    over: false,
    target: null,
    ignoreClick: false,
    release: null,
  });

  const start = (source: PressSource) => {
    setPressed(true);
    latest.current.onPressStart?.({ source });
  };
  const end = (source: PressSource, pressed: boolean) => {
    const state = track.current;
    state.release?.();
    state.release = null;
    state.by = null;
    state.target = null;
    setPressed(false);
    latest.current.onPressEnd?.({ source });
    if (pressed) {
      state.ignoreClick = true;
      latest.current.onPress?.({ source });
      // A click that never comes must not swallow the next one.
      setTimeout(() => {
        state.ignoreClick = false;
      }, 0);
    }
  };

  // A press under way when the element is disabled or unmounted is dropped without firing.
  useEffect(() => {
    if (options.isDisabled && track.current.by) {
      track.current.release?.();
      track.current = { ...track.current, by: null, release: null };
      setPressed(false);
    }
  }, [options.isDisabled]);
  useEffect(() => () => track.current.release?.(), []);

  const disabled = () => latest.current.isDisabled === true;
  const keys = () => latest.current.keys ?? SPACE_AND_ENTER;

  /** Listens on the document for the end of a pointer press that began on `target`. */
  const follow = (target: Element, endEvents: readonly string[], idOf: (e: Event) => number) => {
    const onEnd = (event: Event) => {
      const state = track.current;
      if (!state.by || !("pointer" in state.by) || idOf(event) !== state.by.pointer) return;
      const inside =
        event.type !== "pointercancel" && state.over && target.contains(event.target as Node);
      end(state.by.source, inside);
    };
    for (const name of endEvents) document.addEventListener(name, onEnd);
    track.current.release = () => {
      for (const name of endEvents) document.removeEventListener(name, onEnd);
    };
  };

  const begin = (target: Element, pointer: number, source: PressSource) => {
    track.current.ignoreClick = false;
    track.current.by = { pointer, source };
    track.current.over = true;
    track.current.target = target;
    start(source);
  };
  const enter = (pointer: number) => {
    const state = track.current;
    if (state.by && "pointer" in state.by && state.by.pointer === pointer) {
      state.over = true;
      setPressed(true);
    }
  };
  const leave = (pointer: number) => {
    const state = track.current;
    if (state.by && "pointer" in state.by && state.by.pointer === pointer) {
      state.over = false;
      setPressed(false);
    }
  };

  const keyboard = {
    onKeyDown: (event: KeyboardEvent<Element>) => {
      if (disabled() || !keys().includes(event.key)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const native = latest.current.nativeKeyboard === true;
      // Stops the browser's own activation, and Space scrolling the page.
      if (!native) event.preventDefault();
      if (event.repeat || track.current.by) return;
      track.current.by = { key: event.key };
      start("keyboard");
    },
    onKeyUp: (event: KeyboardEvent<Element>) => {
      const state = track.current;
      if (!state.by || !("key" in state.by) || state.by.key !== event.key) return;
      const native = latest.current.nativeKeyboard === true;
      if (!native) event.preventDefault();
      if (native) {
        state.by = null;
        setPressed(false);
        latest.current.onPressEnd?.({ source: "keyboard" });
      } else end("keyboard", true);
    },
    onBlur: () => {
      const state = track.current;
      if (state.by && "key" in state.by) {
        state.by = null;
        setPressed(false);
      }
    },
    onClick: (event: MouseEvent<Element>) => {
      if (disabled()) {
        event.preventDefault();
        return;
      }
      const state = track.current;
      if (state.ignoreClick) {
        state.ignoreClick = false;
        return;
      }
      // A click with no press before it: assistive technology, a script, or a native key.
      if (!state.by || "key" in state.by) latest.current.onPress?.({ source: "virtual" });
    },
  };

  if (typeof PointerEvent !== "undefined")
    return {
      isPressed,
      pressProps: {
        ...keyboard,
        onPointerDown: (event) => {
          if (disabled() || event.button !== 0 || track.current.by) return;
          const target = event.currentTarget;
          // A touch captures the pointer to the element it began on; without this release,
          // leaving the element would never be seen.
          if (target.hasPointerCapture?.(event.pointerId))
            target.releasePointerCapture(event.pointerId);
          begin(target, event.pointerId, event.pointerType as PressSource);
          follow(
            target,
            ["pointerup", "pointercancel"],
            (e) => (e as globalThis.PointerEvent).pointerId,
          );
        },
        onPointerEnter: (event) => enter(event.pointerId),
        onPointerLeave: (event) => leave(event.pointerId),
      },
    };

  // No pointer events: a mouse, and a touch screen's own events.
  const MOUSE = -1;
  const TOUCH = -2;
  return {
    isPressed,
    pressProps: {
      ...keyboard,
      onMouseDown: (event) => {
        if (disabled() || event.button !== 0 || track.current.by || isEmulatedMouse()) return;
        begin(event.currentTarget, MOUSE, "mouse");
        follow(event.currentTarget, ["mouseup"], () => MOUSE);
      },
      onMouseEnter: () => enter(MOUSE),
      onMouseLeave: () => leave(MOUSE),
      onTouchStart: (event) => {
        if (disabled() || track.current.by) return;
        begin(event.currentTarget, TOUCH, "touch");
      },
      onTouchEnd: (event) => {
        const state = track.current;
        if (!state.by || !("pointer" in state.by) || state.by.pointer !== TOUCH) return;
        const touch = event.changedTouches[0];
        const under = touch ? document.elementFromPoint(touch.clientX, touch.clientY) : null;
        end("touch", under !== null && event.currentTarget.contains(under));
      },
    },
  };
}
