// Library adapter for zustand and jotai: the one file that imports them. Zustand holds global
// state, one store for the whole app; Jotai holds component state, one copy per scope.
import { atom, type PrimitiveAtom, Provider, useAtom } from "jotai";
import { create } from "zustand";

export interface GlobalState<T> {
  /** Reads a part of the state and redraws when that part changes. */
  use<S>(select: (state: T) => S): S;
  /** Merges a patch into the state. */
  set(patch: Partial<T>): void;
  /** The state right now, outside React. */
  get(): T;
}

export interface Stored<T> {
  /** The name the state is kept under in this browser. */
  key: string;
  /** Checks what was kept. Anything it returns undefined for is ignored. */
  read: (kept: unknown) => T | undefined;
}

/**
 * Global state: one store shared by every component that reads it. With `stored`, the state is
 * kept in this browser and comes back on the next visit. The server and the first draw in the
 * browser always use `initial`, so what the server sent and what the browser draws first agree;
 * the kept value is applied straight after.
 */
export function createGlobalState<T extends object>(
  initial: T,
  stored?: Stored<T>,
): GlobalState<T> {
  const useStore = create<T>(() => initial);
  if (stored && typeof window !== "undefined") {
    try {
      const kept = window.localStorage.getItem(stored.key);
      const value = kept === null ? undefined : stored.read(JSON.parse(kept));
      if (value !== undefined) useStore.setState(value);
    } catch {
      // Storage that is blocked or holds something unreadable leaves the starting state.
    }
    useStore.subscribe((state) => {
      try {
        window.localStorage.setItem(stored.key, JSON.stringify(state));
      } catch {
        // A choice that cannot be kept still holds for this visit.
      }
    });
  }
  return {
    use: (select) => useStore(select),
    set: (patch) => useStore.setState(patch),
    get: () => useStore.getState(),
  };
}

/** A piece of component state. Each scope it is read in holds its own value. */
export type ComponentState<T> = PrimitiveAtom<T>;

/** Declares a piece of component state and its starting value. */
export function componentState<T>(initial: T): ComponentState<T> {
  return atom(initial);
}

/** Reads and sets a piece of component state in the nearest scope. */
export function useComponentState<T>(state: ComponentState<T>): [T, (next: T) => void] {
  const [value, set] = useAtom(state);
  return [value, (next) => set(next)];
}

/** Gives everything inside its own copy of every piece of component state. */
export const ComponentStateScope = Provider;
