// Stable ids, and the wiring that ties a field to its label and its description. Ids come from
// React, so the server and the browser agree on them and nothing changes on hydration.
import { useId } from "react";

/** An id that stays the same for the life of the component, readable in the DOM. */
export function useStableId(prefix = "cl"): string {
  return `${prefix}-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
}

export interface FieldIds {
  fieldId: string;
  labelId: string;
  descriptionId: string | undefined;
  /** For a `<label>`: names the field it labels. */
  labelProps: { id: string; htmlFor: string };
  /** For an element that is not a native field: the label is referenced, not `for`. */
  nameProps: { "aria-labelledby": string };
  /** For the field itself. */
  fieldProps: { id: string; "aria-describedby"?: string };
  /** For the description, when there is one. */
  descriptionProps: { id: string } | undefined;
}

/** Ids for a field, its label and its description, wired to one another. */
export function useFieldIds({
  prefix = "field",
  hasDescription = false,
}: {
  prefix?: string | undefined;
  hasDescription?: boolean | undefined;
} = {}): FieldIds {
  const base = useStableId(prefix);
  const fieldId = `${base}-field`;
  const labelId = `${base}-label`;
  const descriptionId = hasDescription ? `${base}-description` : undefined;
  return {
    fieldId,
    labelId,
    descriptionId,
    labelProps: { id: labelId, htmlFor: fieldId },
    nameProps: { "aria-labelledby": labelId },
    fieldProps: descriptionId
      ? { id: fieldId, "aria-describedby": descriptionId }
      : { id: fieldId },
    descriptionProps: descriptionId ? { id: descriptionId } : undefined,
  };
}
