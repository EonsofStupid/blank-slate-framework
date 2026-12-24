// A button. Behaviour is ColdLight's own (press, hover, focus); the look comes from the resolver
// and the generated stylesheet.
import type { ReactNode } from "react";
import type { Resolved } from "../../resolver";
import { useControl } from "../control";
import { paint } from "../style";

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
  const disabled = isDisabled ?? false;
  const control = useControl({
    onPress: onPress ? () => onPress() : undefined,
    isDisabled: disabled,
  });
  return (
    <button
      type="button"
      {...control.props}
      {...paint(look)}
      {...control.attrs}
      className={layout}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
