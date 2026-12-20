import { type } from "arktype";
import { type KeyboardEvent, useRef } from "react";
import { defineUi } from "@/core/contracts";
import { Text } from "@/lib/coldlight/components";
import { TAB_TITLES, TabId } from "../schema";
import { stepTab } from "../utils";

const Props = type({
  /** What the strip is called, read by screen readers. */
  label: "string > 0",
  tabs: TabId.array(),
  selected: TabId,
  onSelect: type("Function").as<(tab: TabId) => void>(),
  /** Prefix for the tab and panel ids: tab `<idBase>-tab-<id>`, panel `<idBase>-panel-<id>`. */
  idBase: "string > 0",
});

/**
 * The overlay's tab strip, after the WAI-ARIA tabs pattern: one tab in the Tab order, arrows
 * (wrapping), Home and End move focus and select (automatic activation).
 * TO SWAP: replace with the ColdLight Tabs kind once it lands; until then a tab is a plain
 * button holding ColdLight text, so it paints nothing of its own.
 */
export const DevtoolsTabs = defineUi({
  name: "DevtoolsTabs",
  props: Props,
  render: function DevtoolsTabsView({ label, tabs, selected, onSelect, idBase }) {
    const refs = useRef(new Map<TabId, HTMLButtonElement>());
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const next = stepTab.fn(tabs, selected, event.key);
      if (next === undefined) return;
      event.preventDefault();
      onSelect(next);
      refs.current.get(next)?.focus();
    };
    return (
      <div
        role="tablist"
        aria-label={label}
        className="flex flex-wrap gap-inline-base"
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab) => {
          const isSelected = tab === selected;
          return (
            <button
              key={tab}
              ref={(element) => {
                if (element) refs.current.set(tab, element);
                else refs.current.delete(tab);
              }}
              type="button"
              role="tab"
              id={`${idBase}-tab-${tab}`}
              aria-selected={isSelected}
              aria-controls={`${idBase}-panel-${tab}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(tab)}
            >
              <Text level="label" {...(isSelected ? {} : { tone: "muted" as const })}>
                {TAB_TITLES[tab]}
              </Text>
            </button>
          );
        })}
      </div>
    );
  },
  examples: [
    {
      label: "Devtools tabs",
      tabs: ["tokens", "kinds", "sections"],
      selected: "kinds",
      onSelect: () => {},
      idBase: "example",
    },
  ],
});
