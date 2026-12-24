// Press, hover and focus for one control, joined. ColdLight's own behaviour, written to the
// WAI-ARIA Authoring Practices with no library behind it.
import { useFocus } from "../focus";
import { useHover } from "../hover";
import { mergeProps, stateAttrs } from "../interaction-state";
import { type PressOptions, usePress } from "../press";

/**
 * The props to spread on the element and the data attributes for its states. The common case
 * for a button, a switch or a tab.
 */
export function useControl(options: PressOptions) {
  const { pressProps, isPressed } = usePress(options);
  const { hoverProps, isHovered } = useHover({ isDisabled: options.isDisabled });
  const { focusProps, isFocused, isFocusVisible } = useFocus({ isDisabled: options.isDisabled });
  const disabled = options.isDisabled === true;
  return {
    props: mergeProps(pressProps, hoverProps, focusProps),
    state: { isPressed, isHovered, isFocused, isFocusVisible },
    attrs: stateAttrs({
      pressed: isPressed,
      hovered: isHovered,
      focused: isFocused,
      focusVisible: isFocusVisible,
      disabled,
    }),
  };
}
