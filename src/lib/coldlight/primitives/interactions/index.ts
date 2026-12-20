// ColdLight's own interaction and accessibility core: press, hover, focus and focus-visible,
// keyboard maps, roving tabindex, typeahead, ids and the live announcer. Written to the
// WAI-ARIA Authoring Practices; no library. Every state it reports reaches the stylesheet as the
// data attribute a recipe selects on (`state.ts`).
import { useFocus } from "./focus";
import { useHover } from "./hover";
import { type PressOptions, usePress } from "./press";
import { mergeProps, stateAttrs } from "./state";

export { ANNOUNCEMENT_MS, announce, clearAnnouncer, type Politeness } from "./announcer";
export { useControllable } from "./controllable";
export { type FocusProps, useFocus, useFocusWithin } from "./focus";
export { type HoverProps, isEmulatedMouse, useHover } from "./hover";
export { type FieldIds, useFieldIds, useStableId } from "./ids";
export { arrowKeys, isRightToLeft, type KeyMap, type Orientation, onKeys } from "./keyboard";
export { getModality, isFocusVisible, type Modality, setModality, useModality } from "./modality";
export {
  type PressEvent,
  type PressOptions,
  type PressProps,
  type PressSource,
  usePress,
} from "./press";
export {
  type RovingItem,
  type RovingItemProps,
  type RovingOptions,
  stepIndex,
  useRovingFocus,
} from "./roving";
export { type InteractionState, mergeProps, STATE_ATTRIBUTES, stateAttrs } from "./state";
export {
  findTypeahead,
  TYPEAHEAD_PAUSE_MS,
  type TypeaheadItem,
  useTypeahead,
} from "./typeahead";

/**
 * Press, hover and focus for one control, joined: the props to spread on the element and the
 * data attributes for its states. The common case for a button, a switch or a tab.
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
