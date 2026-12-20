import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { TabsPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** What the set of tabs is about, read out on the tab list. */
  label: "string > 0",
  tabs: type({
    id: "string > 0",
    label: "string > 0",
    content: type("unknown").as<ReactNode>(),
    "disabled?": "boolean",
  })
    .array()
    .atLeastLength(1),
  /** The shown tab's id, held by the caller. Left out, the tabs keep their own. */
  "selected?": "string",
  "defaultSelected?": "string",
  "onChange?": type("Function").as<(id: string) => void>(),
  /** `automatic` shows a tab as focus reaches it; `manual` waits for Enter or Space. */
  "activation?": "'automatic' | 'manual'",
});

/** Tabs and their panels: WAI-ARIA tabs pattern. */
export const tabsUi = defineUi({
  name: "Tabs",
  props: Props,
  render: ({ label, tabs, selected, defaultSelected, onChange, activation = "automatic" }) => (
    <TabsPrimitive
      look={renderForge({ kind: "tabs" })}
      listLook={renderForge({ kind: "tabs", part: "list" })}
      tabLook={renderForge({ kind: "tabs", part: "tab" })}
      panelLook={renderForge({ kind: "tabs", part: "panel" })}
      layout="flex flex-col"
      label={label}
      tabs={tabs}
      selected={selected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      activation={activation}
    />
  ),
  examples: [
    {
      label: "Account",
      tabs: [
        { id: "profile", label: "Profile", content: "Your name and picture." },
        { id: "security", label: "Security", content: "Password and sign-in." },
        { id: "billing", label: "Billing", content: "Plan and invoices.", disabled: true },
      ],
    },
    {
      label: "Report",
      activation: "manual",
      defaultSelected: "week",
      tabs: [
        { id: "day", label: "Day", content: "Today." },
        { id: "week", label: "Week", content: "The last seven days." },
      ],
    },
  ],
});
export const Tabs = tabsUi.Component;
