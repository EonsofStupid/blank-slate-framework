// Primitives: behavior and accessibility, no styling. Each takes the data attributes and CSS
// variables the resolver returned and a class name for layout, and paints nothing itself.
import type { ReactNode } from "react";
import {
  AriaButton,
  AriaColorWheel,
  AriaInput,
  type AriaKey,
  AriaLabel,
  AriaListBox,
  AriaListBoxItem,
  AriaPopover,
  AriaSelect,
  AriaSelectValue,
  AriaTextField,
  AriaWheelThumb,
  AriaWheelTrack,
  wheelAngle,
  wheelValue,
} from "@/adapters/aria";
import type { ClVars, Resolved } from "../resolver";
import { clStyle } from "./style";

export { SectionStyleScope, useSectionStyle } from "./section-scope";
export { clStyle };

/** What the resolver returned, spread onto an element. */
export const paint = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});

type Tag = "div" | "section" | "main" | "p" | "span" | "h1" | "h2" | "h3" | "pre" | "ul" | "li";

/** A plain element with a resolved look. */
export function Box({
  as: Element = "div",
  look,
  vars,
  layout,
  label,
  title,
  children,
}: {
  as?: Tag;
  look: Resolved;
  /** Values computed at run time, as ColdLight variables. */
  vars?: ClVars | undefined;
  layout?: string | undefined;
  label?: string | undefined;
  title?: string | undefined;
  children?: ReactNode;
}) {
  return (
    <Element
      {...look.dataAttrs}
      style={clStyle(look.cssVars, vars)}
      className={layout}
      aria-label={label}
      title={title}
    >
      {children}
    </Element>
  );
}

export function ButtonPrimitive({
  look,
  layout,
  onPress,
  isDisabled,
  children,
}: {
  look: Resolved;
  layout: string;
  onPress?: (() => void) | undefined;
  isDisabled?: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <AriaButton
      {...paint(look)}
      className={layout}
      isDisabled={isDisabled ?? false}
      {...(onPress ? { onPress } : {})}
    >
      {children}
    </AriaButton>
  );
}

/** A wheel that reports an angle, 0 to 360. The angle is read as an OKLCH hue. */
export function ColorWheelPrimitive({
  look,
  track,
  thumb,
  label,
  angle,
  valueText,
  outerRadius,
  innerRadius,
  onAngleChange,
}: {
  look: Resolved;
  track: Resolved;
  thumb: Resolved;
  label: string;
  angle: number;
  valueText: string;
  outerRadius: number;
  innerRadius: number;
  onAngleChange: (angle: number) => void;
}) {
  return (
    <AriaColorWheel
      {...paint(look)}
      aria-label={label}
      outerRadius={outerRadius}
      innerRadius={innerRadius}
      value={wheelValue(angle)}
      onChange={(value) => onAngleChange(wheelAngle(value))}
    >
      <AriaWheelTrack {...track.dataAttrs} />
      <AriaWheelThumb {...thumb.dataAttrs} valueText={valueText} />
    </AriaColorWheel>
  );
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
  return (
    <AriaTextField {...paint(look)} className={layout} value={value} onChange={onChange}>
      <AriaLabel {...labelLook.dataAttrs}>{label}</AriaLabel>
      <AriaInput
        {...controlLook.dataAttrs}
        className="w-full"
        type={type ?? "text"}
        inputMode={inputMode ?? "text"}
        min={min}
        max={max}
        step={step}
      />
    </AriaTextField>
  );
}

export interface Option {
  id: string;
  label: string;
}

export function SelectPrimitive({
  look,
  labelLook,
  controlLook,
  popoverLook,
  itemLook,
  layout,
  label,
  options,
  selected,
  onSelect,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  popoverLook: Resolved;
  itemLook: Resolved;
  layout: string;
  label: string;
  options: readonly Option[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <AriaSelect
      {...paint(look)}
      className={layout}
      selectedKey={selected}
      onSelectionChange={(key: AriaKey | null) => {
        if (key !== null) onSelect(String(key));
      }}
    >
      <AriaLabel {...labelLook.dataAttrs}>{label}</AriaLabel>
      <AriaButton {...controlLook.dataAttrs} className="flex w-full items-center justify-between">
        <AriaSelectValue />
        <span aria-hidden="true">▾</span>
      </AriaButton>
      <AriaPopover {...paint(popoverLook)} className="min-w-(--trigger-width) overflow-auto">
        <AriaListBox className="flex flex-col outline-hidden">
          {options.map((option) => (
            <AriaListBoxItem key={option.id} id={option.id} {...paint(itemLook)}>
              {option.label}
            </AriaListBoxItem>
          ))}
        </AriaListBox>
      </AriaPopover>
    </AriaSelect>
  );
}
