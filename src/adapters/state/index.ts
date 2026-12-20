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

/** Global state: one store shared by every component that reads it. */
export function createGlobalState<T extends object>(initial: T): GlobalState<T> {
  const useStore = create<T>(() => initial);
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
