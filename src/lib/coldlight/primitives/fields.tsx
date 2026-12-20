// Fields a person types into: a single line and several lines. Native elements carry the
// typing; ColdLight wires the label and the description and reports focus, focus-visible and
// hover to the stylesheet.
import type { ReactNode } from "react";
import type { Resolved } from "../resolver";
import { mergeProps, stateAttrs, useFieldIds, useFocus, useHover } from "./interactions";
import { clStyle } from "./style";

const paint = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});

/** Focus, focus-visible and hover on a native field, as props and data attributes. */
function useFieldState(isDisabled: boolean) {
  const { focusProps, isFocused, isFocusVisible } = useFocus({ isDisabled });
  const { hoverProps, isHovered } = useHover({ isDisabled });
  return {
    props: mergeProps(focusProps, hoverProps),
    attrs: stateAttrs({
      focused: isFocused,
      focusVisible: isFocusVisible,
      hovered: isHovered,
      disabled: isDisabled,
    }),
  };
}

export function TextFieldPrimitive({
  look,
  labelLook,
  controlLook,
  layout,
  label,
  value,
  onChange,
  type,
  inputMode,
  min,
  max,
  step,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  layout: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number" | undefined;
  inputMode?: "text" | "decimal" | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}) {
  const ids = useFieldIds({ prefix: "text-field" });
  const field = useFieldState(false);
  return (
    <div {...paint(look)} className={layout}>
      <label {...labelLook.dataAttrs} id={ids.labelId} htmlFor={ids.fieldId}>
        {label}
      </label>
      <input
        {...field.props}
        {...controlLook.dataAttrs}
        {...field.attrs}
        {...ids.fieldProps}
        className="w-full"
        type={type ?? "text"}
        inputMode={inputMode ?? "text"}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        {...(min !== undefined ? { min } : {})}
        {...(max !== undefined ? { max } : {})}
        {...(step !== undefined ? { step } : {})}
      />
    </div>
  );
}

export function TextareaPrimitive({
  look,
  labelLook,
  controlLook,
  descriptionLook,
  layout,
  label,
  description,
  value,
  onChange,
  rows,
  isDisabled,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  descriptionLook: Resolved;
  layout: string;
  label: string;
  description?: ReactNode;
  value?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  rows: number;
  isDisabled?: boolean | undefined;
}) {
  const disabled = isDisabled ?? false;
  const ids = useFieldIds({ prefix: "textarea", hasDescription: description !== undefined });
  const field = useFieldState(disabled);
  return (
    <div {...paint(look)} {...stateAttrs({ disabled })} className={layout}>
      <label {...labelLook.dataAttrs} id={ids.labelId} htmlFor={ids.fieldId}>
        {label}
      </label>
      <textarea
        {...field.props}
        {...controlLook.dataAttrs}
        {...field.attrs}
        {...ids.fieldProps}
        className="w-full"
        rows={rows}
        disabled={disabled}
        {...(value !== undefined ? { value } : {})}
        onChange={(event) => onChange?.(event.currentTarget.value)}
      />
      {ids.descriptionProps ? (
        <p {...descriptionLook.dataAttrs} {...ids.descriptionProps}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
