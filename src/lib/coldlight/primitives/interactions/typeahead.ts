// Typeahead: typing the first letters of an item moves to it. Letters typed close together
// build one search; typing the same letter again cycles through the items that start with it.
import { type KeyboardEvent, useRef } from "react";

export interface TypeaheadItem {
  id: string;
  label: string;
  disabled?: boolean | undefined;
}

/** How long a pause ends one search and starts the next. */
export const TYPEAHEAD_PAUSE_MS = 500;

/** The item a search finds, starting after `current`, or undefined. */
export function findTypeahead(
  items: readonly TypeaheadItem[],
  search: string,
  current: string | undefined,
): string | undefined {
  const needle = search.toLocaleLowerCase();
  // One letter repeated cycles through the items that start with it.
  const repeated = needle.length > 1 && [...needle].every((letter) => letter === needle[0]);
  const query = repeated ? needle.slice(0, 1) : needle;
  const from = items.findIndex((item) => item.id === current);
  // A longer search may still match the current item; a fresh letter moves past it.
  const offset = query.length > 1 && !repeated ? 0 : 1;
  const start = from === -1 ? 0 : from + offset;
  for (let step = 0; step < items.length; step++) {
    const item = items[(start + step) % items.length];
    if (item && !item.disabled && item.label.toLocaleLowerCase().startsWith(query)) return item.id;
  }
  return undefined;
}

export function useTypeahead({
  items,
  current,
  onMatch,
}: {
  items: readonly TypeaheadItem[];
  current: () => string | undefined;
  onMatch: (id: string) => void;
}) {
  const search = useRef({ text: "", at: 0 });
  return {
    onKeyDown: (event: KeyboardEvent<Element>) => {
      if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;
      // Space is a letter only in the middle of a search; alone it activates.
      if (event.key === " " && search.current.text === "") return;
      const now = event.timeStamp || Date.now();
      const state = search.current;
      state.text = now - state.at > TYPEAHEAD_PAUSE_MS ? event.key : state.text + event.key;
      state.at = now;
      const found = findTypeahead(items, state.text, current());
      if (found !== undefined) {
        event.preventDefault();
        onMatch(found);
      }
    },
  };
}
