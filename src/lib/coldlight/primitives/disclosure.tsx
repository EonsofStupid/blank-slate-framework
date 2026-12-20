// Content shown one part at a time: tabs and an accordion, each to its WAI-ARIA Authoring
// Practices pattern. Every panel is in the page from the start, hidden until it is shown, so
// each control's aria-controls always names an element that exists.
import { createElement, type ReactNode } from "react";
import type { Resolved } from "../resolver";
import {
  mergeProps,
  type RovingItemProps,
  stateAttrs,
  useControl,
  useControllable,
  useRovingFocus,
  useStableId,
} from "./interactions";
import { clStyle } from "./style";

const paint = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean | undefined;
}

function Tab({
  tab,
  selected,
  look,
  ids,
  roving,
  onSelect,
}: {
  tab: TabItem;
  selected: boolean;
  look: Resolved;
  ids: { tab: string; panel: string };
  roving: RovingItemProps;
  onSelect: () => void;
}) {
  const disabled = tab.disabled === true;
  const control = useControl({ onPress: onSelect, isDisabled: disabled });
  const { ref, ...keys } = roving;
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      {...mergeProps(control.props, keys)}
      {...paint(look)}
      {...control.attrs}
      {...stateAttrs({ selected })}
      id={ids.tab}
      aria-selected={selected}
      aria-controls={ids.panel}
      disabled={disabled}
    >
      {tab.label}
    </button>
  );
}

/**
 * Tabs. The selected tab is the one Tab stop in the list; Left and Right move between tabs,
 * wrapping, and Home and End go to the ends. With automatic activation moving selects; with
 * manual activation Enter or Space does.
 */
export function TabsPrimitive({
  look,
  listLook,
  tabLook,
  panelLook,
  layout,
  label,
  tabs,
  selected,
  defaultSelected,
  onChange,
  activation,
}: {
  look: Resolved;
  listLook: Resolved;
  tabLook: Resolved;
  panelLook: Resolved;
  layout: string;
  label: string;
  tabs: readonly TabItem[];
  selected?: string | undefined;
  defaultSelected?: string | undefined;
  onChange?: ((id: string) => void) | undefined;
  activation: "automatic" | "manual";
}) {
  const first = tabs.find((tab) => !tab.disabled)?.id;
  const [current, select] = useControllable<string | undefined>(
    selected,
    defaultSelected ?? first,
    (id) => {
      if (id !== undefined) onChange?.(id);
    },
  );
  const base = useStableId("tabs");
  const idsOf = (id: string) => ({ tab: `${base}-tab-${id}`, panel: `${base}-panel-${id}` });
  const roving = useRovingFocus({
    items: tabs.map((tab) => ({ id: tab.id, disabled: tab.disabled })),
    active: current,
    orientation: "horizontal",
    loop: true,
    onMove: activation === "automatic" ? select : undefined,
  });
  return (
    <div {...paint(look)} className={layout}>
      <div
        {...listLook.dataAttrs}
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        className="flex"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            tab={tab}
            selected={tab.id === current}
            look={tabLook}
            ids={idsOf(tab.id)}
            roving={roving.itemProps(tab.id)}
            onSelect={() => select(tab.id)}
          />
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          {...panelLook.dataAttrs}
          role="tabpanel"
          id={idsOf(tab.id).panel}
          aria-labelledby={idsOf(tab.id).tab}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: WAI-ARIA APG tabs: a panel takes tabindex 0 so Tab reaches its content even when nothing in it is focusable.
          tabIndex={0}
          hidden={tab.id !== current}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean | undefined;
}

/** The pattern advises against a region landmark per panel once there are more than six. */
const MOST_REGIONS = 6;

function AccordionHeader({
  item,
  expanded,
  locked,
  level,
  looks,
  ids,
  roving,
  indicator,
  onToggle,
}: {
  item: AccordionItem;
  expanded: boolean;
  /** Open, and not allowed to close: the header says it is disabled. */
  locked: boolean;
  level: 2 | 3 | 4 | 5 | 6;
  looks: { heading: Resolved; trigger: Resolved };
  ids: { trigger: string; panel: string };
  roving: RovingItemProps;
  indicator: ReactNode;
  onToggle: () => void;
}) {
  const disabled = item.disabled === true;
  const control = useControl({ onPress: locked ? undefined : onToggle, isDisabled: disabled });
  const { ref, ...keys } = roving;
  const state = { ...control.attrs, ...stateAttrs({ expanded }) };
  return createElement(
    `h${level}`,
    { ...looks.heading.dataAttrs, ...state },
    <button
      ref={ref}
      type="button"
      {...mergeProps(control.props, keys)}
      {...paint(looks.trigger)}
      {...state}
      className="flex w-full items-center justify-between gap-inline-snug"
      id={ids.trigger}
      aria-expanded={expanded}
      aria-controls={ids.panel}
      disabled={disabled}
      {...(locked ? { "aria-disabled": true } : {})}
    >
      <span>{item.title}</span>
      {indicator}
    </button>,
  );
}

/**
 * An accordion. Each header is a button inside a heading; Enter or Space opens or closes its
 * panel, Up and Down move between headers, Home and End go to the first and last.
 */
export function AccordionPrimitive({
  look,
  itemLook,
  headingLook,
  triggerLook,
  panelLook,
  layout,
  items,
  expanded,
  defaultExpanded,
  onChange,
  multiple,
  collapsible,
  level,
  indicator,
}: {
  look: Resolved;
  itemLook: Resolved;
  headingLook: Resolved;
  triggerLook: Resolved;
  panelLook: Resolved;
  layout: string;
  items: readonly AccordionItem[];
  expanded?: readonly string[] | undefined;
  defaultExpanded?: readonly string[] | undefined;
  onChange?: ((expanded: readonly string[]) => void) | undefined;
  /** More than one panel may be open at once. */
  multiple: boolean;
  /** The last open panel may be closed. */
  collapsible: boolean;
  level: 2 | 3 | 4 | 5 | 6;
  indicator: (expanded: boolean) => ReactNode;
}) {
  const [open, setOpen] = useControllable<readonly string[]>(
    expanded,
    defaultExpanded ?? [],
    onChange,
  );
  const base = useStableId("accordion");
  const idsOf = (id: string) => ({
    trigger: `${base}-trigger-${id}`,
    panel: `${base}-panel-${id}`,
  });
  const roving = useRovingFocus({
    items: items.map((item) => ({ id: item.id, disabled: item.disabled })),
    orientation: "vertical",
    loop: true,
    keepTabOrder: true,
  });
  const toggle = (id: string) => {
    if (open.includes(id)) setOpen(open.filter((other) => other !== id));
    else setOpen(multiple ? [...open, id] : [id]);
  };
  const landmarks = items.length <= MOST_REGIONS;
  return (
    <div {...paint(look)} className={layout}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const ids = idsOf(item.id);
        const panel = {
          ...panelLook.dataAttrs,
          ...stateAttrs({ expanded: isOpen }),
          id: ids.panel,
          "aria-labelledby": ids.trigger,
          hidden: !isOpen,
        };
        return (
          <div key={item.id} {...itemLook.dataAttrs} {...stateAttrs({ expanded: isOpen })}>
            <AccordionHeader
              item={item}
              expanded={isOpen}
              locked={isOpen && !collapsible && open.length === 1}
              level={level}
              looks={{ heading: headingLook, trigger: triggerLook }}
              ids={ids}
              roving={roving.itemProps(item.id)}
              indicator={indicator(isOpen)}
              onToggle={() => toggle(item.id)}
            />
            {landmarks ? (
              <section {...panel}>{item.content}</section>
            ) : (
              <div {...panel}>{item.content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
