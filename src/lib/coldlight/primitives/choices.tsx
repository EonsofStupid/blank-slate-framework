// Choices: a checkbox, a group of radios, a switch and a slider, each to its WAI-ARIA
// Authoring Practices pattern. The checkbox and the radios are native inputs, hidden, so forms
// and assistive technology get the real element; their keys are handled here so the keyboard
// map is ColdLight's and the same in every browser. Every look is the stylesheet's.
import {
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ClVars, Resolved } from "../resolver";
import {
  arrowKeys,
  isRightToLeft,
  mergeProps,
  onKeys,
  stateAttrs,
  useControl,
  useControllable,
  useFieldIds,
  useFocus,
  useHover,
  usePress,
  useRovingFocus,
  useStableId,
} from "./interactions";
import { clStyle } from "./style";

const paint = (resolved: Resolved, vars?: ClVars) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars, vars),
});

/**
 * Space on a hidden native input: the browser's own toggle is stopped on key down and the
 * change is made on key up, as the pattern asks. A held key does not repeat.
 */
function useSpaceKey(onSpace: () => void, isDisabled: boolean) {
  const [held, setHeld] = useState(false);
  return {
    held,
    keyProps: {
      onKeyDown: (event: KeyboardEvent<Element>) => {
        if (event.key !== " " || isDisabled) return;
        event.preventDefault();
        if (!event.repeat) setHeld(true);
      },
      onKeyUp: (event: KeyboardEvent<Element>) => {
        if (event.key !== " ") return;
        event.preventDefault();
        if (held && !isDisabled) onSpace();
        setHeld(false);
      },
      onBlur: () => setHeld(false),
    },
  };
}

export interface CheckboxLooks {
  look: Resolved;
  boxLook: Resolved;
  labelLook: Resolved;
  descriptionLook: Resolved;
}

/** A checkbox: on, off, or mixed. Space toggles it; so does a press on its label. */
export function CheckboxPrimitive({
  look,
  boxLook,
  labelLook,
  descriptionLook,
  layout,
  label,
  description,
  mark,
  checked,
  defaultChecked,
  indeterminate,
  onChange,
  isDisabled,
}: CheckboxLooks & {
  layout: string;
  label: ReactNode;
  description?: ReactNode;
  /** What is drawn in the box when it is on or mixed. */
  mark: (state: "on" | "mixed") => ReactNode;
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  indeterminate?: boolean | undefined;
  onChange?: ((checked: boolean) => void) | undefined;
  isDisabled?: boolean | undefined;
}) {
  const disabled = isDisabled ?? false;
  const [on, setOn] = useControllable(checked, defaultChecked ?? false, onChange);
  const mixed = indeterminate === true && !on;
  const input = useRef<HTMLInputElement>(null);
  // Mixed is a property of the element, not an attribute.
  useEffect(() => {
    if (input.current) input.current.indeterminate = mixed;
  }, [mixed]);
  const ids = useFieldIds({ prefix: "checkbox", hasDescription: description !== undefined });
  const { hoverProps, isHovered } = useHover({ isDisabled: disabled });
  const { pressProps, isPressed } = usePress({ isDisabled: disabled, keys: [] });
  const { focusProps, isFocused, isFocusVisible } = useFocus({ isDisabled: disabled });
  const space = useSpaceKey(() => setOn(!on), disabled);
  const state = stateAttrs({
    selected: on,
    indeterminate: mixed,
    hovered: isHovered,
    pressed: isPressed || space.held,
    focused: isFocused,
    focusVisible: isFocusVisible,
    disabled,
  });
  return (
    <div {...paint(look)} {...state} className={layout}>
      <label
        {...mergeProps(pressProps, hoverProps)}
        className="inline-flex items-center gap-inline-snug"
      >
        <input
          ref={input}
          {...mergeProps(focusProps, space.keyProps)}
          {...ids.fieldProps}
          type="checkbox"
          className="sr-only"
          checked={on}
          disabled={disabled}
          onChange={() => {
            if (!disabled) setOn(!on);
          }}
        />
        <span {...boxLook.dataAttrs} {...state} aria-hidden="true" className="inline-flex">
          {on ? mark("on") : mixed ? mark("mixed") : null}
        </span>
        <span {...labelLook.dataAttrs} {...state}>
          {label}
        </span>
      </label>
      {ids.descriptionProps ? (
        <p {...descriptionLook.dataAttrs} {...ids.descriptionProps}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

export interface RadioOption {
  id: string;
  label: string;
  disabled?: boolean | undefined;
}

interface RadioItemProps {
  option: RadioOption;
  name: string;
  checked: boolean;
  disabled: boolean;
  itemLook: Resolved;
  dotLook: Resolved;
  textLook: Resolved;
  roving: ReturnType<ReturnType<typeof useRovingFocus>["itemProps"]>;
  onSelect: () => void;
}

function RadioItem({
  option,
  name,
  checked,
  disabled,
  itemLook,
  dotLook,
  textLook,
  roving,
  onSelect,
}: RadioItemProps) {
  const { hoverProps, isHovered } = useHover({ isDisabled: disabled });
  const { pressProps, isPressed } = usePress({ isDisabled: disabled, keys: [] });
  const { focusProps, isFocused, isFocusVisible } = useFocus({ isDisabled: disabled });
  const state = stateAttrs({
    selected: checked,
    hovered: isHovered,
    pressed: isPressed,
    focused: isFocused,
    focusVisible: isFocusVisible,
    disabled,
  });
  const { ref, ...keys } = roving;
  return (
    <label
      {...mergeProps(pressProps, hoverProps)}
      {...paint(itemLook)}
      {...state}
      className="inline-flex items-center gap-inline-snug"
    >
      <input
        ref={ref}
        {...mergeProps(focusProps, keys)}
        type="radio"
        className="sr-only"
        name={name}
        value={option.id}
        checked={checked}
        disabled={disabled}
        onChange={() => {
          if (!disabled) onSelect();
        }}
      />
      <span {...dotLook.dataAttrs} {...state} aria-hidden="true" />
      <span {...textLook.dataAttrs} {...state}>
        {option.label}
      </span>
    </label>
  );
}

/**
 * A group of radios, one Tab stop. The arrows move to the next or previous radio and check it,
 * wrapping at the ends; Space checks the focused one; disabled radios are passed over.
 */
export function RadioGroupPrimitive({
  look,
  labelLook,
  itemLook,
  dotLook,
  textLook,
  layout,
  itemsLayout,
  label,
  options,
  value,
  defaultValue,
  onChange,
  orientation,
  isDisabled,
}: {
  look: Resolved;
  labelLook: Resolved;
  itemLook: Resolved;
  dotLook: Resolved;
  textLook: Resolved;
  layout: string;
  itemsLayout: string;
  label: string;
  options: readonly RadioOption[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: ((id: string) => void) | undefined;
  orientation: "horizontal" | "vertical";
  isDisabled?: boolean | undefined;
}) {
  const disabled = isDisabled ?? false;
  const [selected, select] = useControllable<string | undefined>(value, defaultValue, (id) => {
    if (id !== undefined) onChange?.(id);
  });
  const name = useStableId("radio-group");
  const labelId = `${name}-label`;
  const items = options.map((option) => ({ id: option.id, disabled: disabled || option.disabled }));
  const roving = useRovingFocus({
    items,
    active: selected,
    orientation: "both",
    loop: true,
    onMove: select,
    extraKeys: (id) => ({ " ": () => select(id) }),
  });
  return (
    // The pattern needs the radiogroup role; a fieldset would name the group the same way but
    // is not announced as a radio group.
    <div
      {...paint(look)}
      {...stateAttrs({ disabled })}
      role="radiogroup"
      aria-labelledby={labelId}
      aria-orientation={orientation}
      {...(disabled ? { "aria-disabled": true } : {})}
      className={layout}
    >
      <span {...labelLook.dataAttrs} id={labelId}>
        {label}
      </span>
      <div className={itemsLayout}>
        {options.map((option) => (
          <RadioItem
            key={option.id}
            option={option}
            name={name}
            checked={selected === option.id}
            disabled={disabled || option.disabled === true}
            itemLook={itemLook}
            dotLook={dotLook}
            textLook={textLook}
            roving={roving.itemProps(option.id)}
            onSelect={() => select(option.id)}
          />
        ))}
      </div>
    </div>
  );
}

/** A switch: on or off, pressed with Space, Enter or a pointer. */
export function SwitchPrimitive({
  look,
  trackLook,
  thumbLook,
  labelLook,
  layout,
  label,
  checked,
  defaultChecked,
  onChange,
  isDisabled,
}: {
  look: Resolved;
  trackLook: Resolved;
  thumbLook: Resolved;
  labelLook: Resolved;
  layout: string;
  label: ReactNode;
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  onChange?: ((checked: boolean) => void) | undefined;
  isDisabled?: boolean | undefined;
}) {
  const disabled = isDisabled ?? false;
  const [on, setOn] = useControllable(checked, defaultChecked ?? false, onChange);
  const control = useControl({ onPress: () => setOn(!on), isDisabled: disabled });
  const state = { ...control.attrs, ...stateAttrs({ selected: on }) };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      {...control.props}
      {...paint(look)}
      {...state}
      className={layout}
      disabled={disabled}
    >
      <span {...trackLook.dataAttrs} {...state} aria-hidden="true" className="inline-flex">
        <span {...thumbLook.dataAttrs} {...state} />
      </span>
      <span {...labelLook.dataAttrs} {...state}>
        {label}
      </span>
    </button>
  );
}

/** A value kept inside its range and on its steps, without floating-point dust. */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  const steps = Math.round((value - min) / step);
  const snapped = min + steps * step;
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(decimals))));
}

/**
 * A slider. The arrows step, Page Up and Page Down take large steps, Home and End go to the
 * ends; a pointer on the track sets the value where it lands and drags from there.
 */
export function SliderPrimitive({
  look,
  labelLook,
  outputLook,
  trackLook,
  fillLook,
  thumbLook,
  restLook,
  layout,
  label,
  value,
  defaultValue,
  onChange,
  min,
  max,
  step,
  pageStep,
  valueText,
  isDisabled,
}: {
  look: Resolved;
  labelLook: Resolved;
  outputLook: Resolved;
  trackLook: Resolved;
  fillLook: Resolved;
  thumbLook: Resolved;
  restLook: Resolved;
  layout: string;
  label: string;
  value?: number | undefined;
  defaultValue?: number | undefined;
  onChange?: ((value: number) => void) | undefined;
  min: number;
  max: number;
  step: number;
  pageStep: number;
  /** The value as words, when the number alone does not say it. */
  valueText?: ((value: number) => string) | undefined;
  isDisabled?: boolean | undefined;
}) {
  const disabled = isDisabled ?? false;
  const [current, setCurrent] = useControllable(value, defaultValue ?? min, onChange);
  const ids = useFieldIds({ prefix: "slider" });
  const thumb = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const { hoverProps, isHovered } = useHover({ isDisabled: disabled });
  const { focusProps, isFocused, isFocusVisible } = useFocus({ isDisabled: disabled });
  const set = (next: number) => setCurrent(snapToStep(next, min, max, step));
  const fraction = max > min ? (current - min) / (max - min) : 0;

  const rtl = isRightToLeft(thumb.current);
  // Up raises a slider's value, where in a list Down is the next item.
  const { forward, back } = arrowKeys("horizontal", rtl);
  forward.push("ArrowUp");
  back.push("ArrowDown");
  const keyMap: Record<string, () => void> = {
    PageUp: () => set(current + pageStep),
    PageDown: () => set(current - pageStep),
    Home: () => set(min),
    End: () => set(max),
  };
  for (const key of forward) keyMap[key] = () => set(current + step);
  for (const key of back) keyMap[key] = () => set(current - step);

  // Where a pointer lands on the track, as a value.
  const valueAt = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width === 0) return current;
    const along = (clientX - box.left) / box.width;
    return min + (rtl ? 1 - along : along) * (max - min);
  };
  const startDrag = (clientX: number, family: "pointer" | "mouse") => {
    set(valueAt(clientX));
    thumb.current?.focus();
    setDragging(true);
    const move = (event: Event) => set(valueAt((event as MouseEvent).clientX));
    const stop = () => {
      setDragging(false);
      document.removeEventListener(`${family}move`, move);
      document.removeEventListener(`${family}up`, stop);
      document.removeEventListener("pointercancel", stop);
    };
    document.addEventListener(`${family}move`, move);
    document.addEventListener(`${family}up`, stop);
    if (family === "pointer") document.addEventListener("pointercancel", stop);
  };
  const trackProps =
    typeof PointerEvent !== "undefined"
      ? {
          onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => {
            if (disabled || event.button !== 0) return;
            event.preventDefault();
            startDrag(event.clientX, "pointer");
          },
        }
      : {
          onMouseDown: (event: ReactMouseEvent<HTMLDivElement>) => {
            if (disabled || event.button !== 0) return;
            event.preventDefault();
            startDrag(event.clientX, "mouse");
          },
        };

  const state = stateAttrs({
    hovered: isHovered,
    focused: isFocused,
    focusVisible: isFocusVisible,
    dragging,
    disabled,
  });
  const text = valueText?.(current);
  const vars = {
    "--cl-slider-position": String(fraction),
    "--cl-slider-remainder": String(1 - fraction),
  } as ClVars;
  return (
    <div {...paint(look, vars)} {...state} className={layout}>
      <div className="flex items-baseline justify-between gap-inline-snug">
        <span {...labelLook.dataAttrs} id={ids.labelId}>
          {label}
        </span>
        <output {...outputLook.dataAttrs} htmlFor={ids.fieldId} aria-hidden="true">
          {text ?? current}
        </output>
      </div>
      <div ref={track} {...trackProps} {...hoverProps} {...trackLook.dataAttrs} {...state}>
        <span {...fillLook.dataAttrs} {...state} />
        <div
          ref={thumb}
          {...mergeProps(focusProps, {
            onKeyDown: disabled ? undefined : onKeys(keyMap),
          })}
          {...thumbLook.dataAttrs}
          {...state}
          id={ids.fieldId}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={ids.labelId}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-orientation="horizontal"
          {...(text ? { "aria-valuetext": text } : {})}
          {...(disabled ? { "aria-disabled": true } : {})}
        />
        <span {...restLook.dataAttrs} {...state} />
      </div>
    </div>
  );
}
