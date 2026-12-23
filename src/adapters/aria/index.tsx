// Library adapter for react-aria-components: the one file that imports it. It hands the
// behavior to ColdLight's primitives and removes the two colors React Aria paints inline, so
// every color on screen comes from a token.
import { type ReactNode, type Ref, useLayoutEffect, useRef } from "react";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  ColorThumb,
  type ColorThumbProps,
  ColorWheel,
  ColorWheelTrack,
  type ColorWheelTrackProps,
  Input,
  Label,
  Link,
  ListBox,
  ListBoxItem,
  Popover,
  parseColor,
  RouterProvider,
  Select,
  SelectValue,
  Switch,
  Text,
  TextArea,
  TextField,
} from "react-aria-components";

export type {
  ButtonProps as AriaButtonProps,
  ColorWheelProps as AriaColorWheelProps,
  InputProps as AriaInputProps,
  Key as AriaKey,
  LabelProps as AriaLabelProps,
  LinkProps as AriaLinkProps,
  ListBoxItemProps as AriaListBoxItemProps,
  ListBoxProps as AriaListBoxProps,
  PopoverProps as AriaPopoverProps,
  SelectProps as AriaSelectProps,
  TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";

export {
  Button as AriaButton,
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  ColorWheel as AriaColorWheel,
  Input as AriaInput,
  Label as AriaLabel,
  Link as AriaLink,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Popover as AriaPopover,
  RouterProvider as AriaRouterProvider,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  Switch as AriaSwitch,
  Text as AriaText,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
};

/** The value React Aria's wheel needs for an angle. Only the angle is ever read back. */
export const wheelValue = (angle: number) => parseColor(`hsl(${angle}, 100%, 50%)`);

/** The angle of a value the wheel reports. */
export const wheelAngle = (value: { getChannelValue(channel: "hue"): number }) =>
  value.getChannelValue("hue");

// React Aria paints the track with an HSL gradient and the thumb with an HSL color. Both are
// removed so the generated stylesheet paints them.
const NO_BACKGROUND = { background: undefined };
const NO_FILL = { backgroundColor: undefined };

export function AriaWheelTrack(props: Omit<ColorWheelTrackProps, "style">) {
  return <ColorWheelTrack {...props} style={NO_BACKGROUND} />;
}

export function AriaWheelThumb({
  valueText,
  children,
  ...props
}: Omit<ColorThumbProps, "style" | "children"> & { valueText: string; children?: ReactNode }) {
  const thumb = useRef<HTMLDivElement>(null);
  // React Aria names the color from its HSL wheel, which is the wrong name for an OKLCH
  // angle. The slider's spoken value is replaced after every render.
  useLayoutEffect(() => {
    thumb.current?.querySelector("input")?.setAttribute("aria-valuetext", valueText);
  });
  return (
    <ColorThumb {...props} ref={thumb as Ref<HTMLDivElement>} style={NO_FILL}>
      {children}
    </ColorThumb>
  );
}
