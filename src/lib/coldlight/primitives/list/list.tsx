import type { ReactNode } from "react";
import { AriaListBox, AriaListBoxItem } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";
export function ListPrimitive({
  looks,
  label,
  items,
  selected,
  onSelect,
}: {
  looks: Record<"root" | "item" | "lead" | "body" | "trail", Resolved>;
  label: string;
  items: readonly {
    id: string;
    label: string;
    lead?: string | undefined;
    trail?: string | undefined;
    body?: ReactNode;
  }[];
  selected?: string | undefined;
  onSelect?: ((id: string) => void) | undefined;
}) {
  if (!onSelect)
    return (
      <ul {...paint(looks.root)} aria-label={label} className="flex w-full flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} {...looks.item.dataAttrs} className="flex items-center gap-3">
            <span {...looks.lead.dataAttrs}>{item.lead}</span>
            <div {...looks.body.dataAttrs} className="min-w-0 grow">
              {item.body ?? item.label}
            </div>
            <span {...looks.trail.dataAttrs}>{item.trail}</span>
          </li>
        ))}
      </ul>
    );
  return (
    <AriaListBox
      {...paint(looks.root)}
      aria-label={label}
      selectionMode="single"
      selectedKeys={selected ? [selected] : []}
      onSelectionChange={(keys) => {
        if (keys !== "all") {
          const first = keys.values().next().value;
          if (first !== undefined) onSelect?.(String(first));
        }
      }}
      className="flex w-full flex-col gap-2"
    >
      {items.map((item) => (
        <AriaListBoxItem
          {...looks.item.dataAttrs}
          id={item.id}
          key={item.id}
          textValue={item.label}
          data-current={selected === item.id || undefined}
          className="flex items-center gap-3"
        >
          <span {...looks.lead.dataAttrs}>{item.lead}</span>
          <span {...looks.body.dataAttrs} className="min-w-0 grow">
            {item.label}
          </span>
          <span {...looks.trail.dataAttrs}>{item.trail}</span>
        </AriaListBoxItem>
      ))}
    </AriaListBox>
  );
}
