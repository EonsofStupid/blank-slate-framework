// The stack of open overlays. The newest layer is on top: it alone answers Escape and a press
// outside, so nested overlays close one at a time, innermost first. While any modal layer is
// open, everything outside the top modal layer (and the layers above it) is made inert, and the
// page stops scrolling.

export type DismissReason = "escape" | "outside" | "blur";

export interface Layer {
  /** The overlay's own element. A press inside it is not outside. */
  readonly element: () => HTMLElement | null;
  /** Elements that count as inside as well, such as the trigger that toggles the overlay. */
  readonly inside: () => readonly (HTMLElement | null)[];
  /** A modal layer makes the rest of the page inert and locks scrolling. */
  readonly modal: boolean;
  readonly escape: boolean;
  readonly outside: boolean;
  readonly dismiss: (reason: DismissReason) => void;
}

const stack: Layer[] = [];

/** Elements that stay reachable while a modal layer is open: live regions announce from here. */
export const LIVE_ATTRIBUTE = "data-cl-live";

const top = () => stack[stack.length - 1];

const contains = (layer: Layer, target: Node | null) =>
  target !== null &&
  [layer.element(), ...layer.inside()].some((element) => element?.contains(target) ?? false);

function onKeyDown(event: KeyboardEvent) {
  const layer = top();
  if (event.key !== "Escape" || !layer?.escape || event.defaultPrevented) return;
  event.preventDefault();
  event.stopPropagation();
  layer.dismiss("escape");
}

function onPointerDown(event: Event) {
  const layer = top();
  if (!layer?.outside) return;
  const target = event.target instanceof Node ? event.target : null;
  // A press on a layer above would have been handled by that layer; a press on any element of
  // this layer, or one it counts as its own, is inside.
  if (contains(layer, target)) return;
  layer.dismiss("outside");
}

// Inert ---------------------------------------------------------------------------------------

/** Elements this module made inert, so only those are released. */
const madeInert = new Set<Element>();

/**
 * Makes every element that holds none of `keep` inert, walking down only into elements that
 * hold one: the overlay's ancestors stay live, their other children do not.
 */
function inertOthers(keep: readonly Element[]) {
  const wanted = new Set<Element>();
  const walk = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (keep.includes(child)) continue;
      if (keep.some((element) => child.contains(element))) walk(child);
      else if (!["SCRIPT", "STYLE", "LINK", "TEMPLATE"].includes(child.tagName)) wanted.add(child);
    }
  };
  walk(document.body);
  for (const element of Array.from(madeInert))
    if (!wanted.has(element)) {
      element.removeAttribute("inert");
      madeInert.delete(element);
    }
  for (const element of wanted)
    if (!element.hasAttribute("inert")) {
      element.setAttribute("inert", "");
      madeInert.add(element);
    }
}

// Scroll lock ---------------------------------------------------------------------------------

let locked: { overflow: string; paddingRight: string } | undefined;

function lockScroll(on: boolean) {
  const root = document.documentElement;
  if (on && !locked) {
    // The scroll bar's width is kept as padding so the page does not jump sideways. Both are
    // geometry the page had before, put back exactly on release; neither is a design value.
    const gutter = window.innerWidth - root.clientWidth;
    locked = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingRight = `${gutter}px`;
  } else if (!on && locked) {
    root.style.overflow = locked.overflow;
    root.style.paddingRight = locked.paddingRight;
    locked = undefined;
  }
}

let observer: MutationObserver | undefined;

/** Re-applies inert and the scroll lock after the stack or the page changes. */
function settle() {
  let modalAt = -1;
  for (let index = stack.length - 1; index >= 0; index -= 1)
    if (stack[index]?.modal) {
      modalAt = index;
      break;
    }
  if (modalAt === -1) {
    for (const element of Array.from(madeInert)) element.removeAttribute("inert");
    madeInert.clear();
    lockScroll(false);
    observer?.disconnect();
    observer = undefined;
    return;
  }
  const keep = [
    ...stack.slice(modalAt).flatMap((layer) => {
      const element = layer.element();
      return element ? [element] : [];
    }),
    ...Array.from(document.querySelectorAll(`[${LIVE_ATTRIBUTE}]`)),
  ];
  inertOthers(keep);
  lockScroll(true);
  if (!observer && typeof MutationObserver !== "undefined") {
    observer = new MutationObserver(() => settleSoon());
    observer.observe(document.body, { childList: true });
  }
}

let pending = false;
function settleSoon() {
  if (pending) return;
  pending = true;
  queueMicrotask(() => {
    pending = false;
    settle();
  });
}

/** Puts a layer on top of the stack. Returns the function that takes it off. */
export function pushLayer(layer: Layer): () => void {
  if (stack.length === 0) {
    // Escape is heard as it bubbles, so a field inside the overlay can claim it first.
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
  }
  stack.push(layer);
  settle();
  return () => {
    const index = stack.indexOf(layer);
    if (index !== -1) stack.splice(index, 1);
    if (stack.length === 0) {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
    }
    settle();
  };
}

/** Whether a layer is the top one: only the top layer traps focus and answers dismissal. */
export const isTopLayer = (layer: Layer) => top() === layer;

/** How many layers are open; for tests and the devtools. */
export const openLayers = () => stack.length;
