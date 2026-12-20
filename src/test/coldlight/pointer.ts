// jsdom has no PointerEvent. This stands one in, so the pointer path of ColdLight's interaction
// core runs under test; without it the mouse fallback runs. Install it before rendering.
class TestPointerEvent extends MouseEvent {
  readonly pointerId: number;
  readonly pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.pointerType = init.pointerType ?? "mouse";
  }
}

export function installPointerEvents() {
  for (const scope of [window, globalThis])
    Object.defineProperty(scope, "PointerEvent", {
      configurable: true,
      writable: true,
      value: TestPointerEvent,
    });
}

export function removePointerEvents() {
  for (const scope of [window, globalThis]) Reflect.deleteProperty(scope, "PointerEvent");
}
