import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { ICON_BOX, ICONS } from "../generated/icons";
import { AccordionPrimitive, IconPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  items: type({
    id: "string > 0",
    title: "string > 0",
    content: type("unknown").as<ReactNode>(),
    "disabled?": "boolean",
  })
    .array()
    .atLeastLength(1),
  /** The open panels' ids, held by the caller. Left out, the accordion keeps its own. */
  "expanded?": "string[]",
  "defaultExpanded?": "string[]",
  "onChange?": type("Function").as<(expanded: readonly string[]) => void>(),
  /** More than one panel open at once. */
  "multiple?": "boolean",
  /** Whether the last open panel may be closed. True unless set. */
  "collapsible?": "boolean",
  /** The heading level each header sits at, to fit the page's outline. */
  "level?": "2 | 3 | 4 | 5 | 6",
});

const indicatorLook = renderForge({ kind: "icon", preset: "small" });

/** Headers that show and hide their panels: WAI-ARIA accordion pattern. */
export const accordionUi = defineUi({
  name: "Accordion",
  props: Props,
  render: ({
    items,
    expanded,
    defaultExpanded,
    onChange,
    multiple = false,
    collapsible = true,
    level = 3,
  }) => (
    <AccordionPrimitive
      look={renderForge({ kind: "accordion" })}
      itemLook={renderForge({ kind: "accordion", part: "item" })}
      headingLook={renderForge({ kind: "accordion", part: "heading" })}
      triggerLook={renderForge({ kind: "accordion", part: "trigger" })}
      panelLook={renderForge({ kind: "accordion", part: "panel" })}
      layout="flex flex-col"
      items={items}
      expanded={expanded}
      defaultExpanded={defaultExpanded}
      onChange={onChange}
      multiple={multiple}
      collapsible={collapsible}
      level={level}
      indicator={(open) => (
        <IconPrimitive
          look={indicatorLook}
          box={ICON_BOX}
          shapes={ICONS[open ? "arrow-up" : "arrow-down"]}
        />
      )}
    />
  ),
  examples: [
    {
      defaultExpanded: ["shipping"],
      items: [
        { id: "shipping", title: "Shipping", content: "Orders leave within two days." },
        { id: "returns", title: "Returns", content: "Thirty days, no questions." },
        { id: "warranty", title: "Warranty", content: "Two years on every part." },
      ],
    },
    {
      multiple: true,
      collapsible: true,
      level: 4,
      items: [
        { id: "one", title: "First", content: "One." },
        { id: "two", title: "Second", content: "Two." },
      ],
    },
  ],
});
export const Accordion = accordionUi.Component;
